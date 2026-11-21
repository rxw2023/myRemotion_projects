"""
把生成图里"画进去的透明网格"抠成真正的透明通道。

为什么不直接 colorkey：网格是白 + 浅灰两种颜色，而角色的水手领、裙子也是白的，
按颜色全局抠会把衣服一起抠掉。所以从四边做洪泛：只删"和边界连通、且等于网格色"的像素，
被深色描边围住的白色一律保留。

只用标准库：自己解 PNG（zlib + 五种 filter），改完再写回 RGBA。
用法：python scripts/cpu-pipeline/transparent.py <in.png> <out.png>
"""
import os
import struct
import sys
import zlib


def read_png(path):
    data = open(path, "rb").read()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", "不是 PNG"
    pos = 8
    idat = b""
    w = h = depth = ctype = 0
    while pos < len(data):
        (ln,) = struct.unpack(">I", data[pos : pos + 4])
        typ = data[pos + 4 : pos + 8]
        body = data[pos + 8 : pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, depth, ctype = struct.unpack(">IIBB", body[:10])
        elif typ == b"IDAT":
            idat += body
        elif typ == b"IEND":
            break
    assert depth == 8 and ctype in (2, 6), f"只支持 8bit RGB/RGBA，当前 depth={depth} ctype={ctype}"

    raw = zlib.decompress(idat)
    ch = 4 if ctype == 6 else 3
    stride = w * ch
    out = bytearray(h * stride)
    prev = bytearray(stride)
    p = 0
    for y in range(h):
        ft = raw[p]
        p += 1
        line = bytearray(raw[p : p + stride])
        p += stride
        if ft == 1:
            for i in range(ch, stride):
                line[i] = (line[i] + line[i - ch]) & 0xFF
        elif ft == 2:
            for i in range(stride):
                line[i] = (line[i] + prev[i]) & 0xFF
        elif ft == 3:
            for i in range(stride):
                a = line[i - ch] if i >= ch else 0
                line[i] = (line[i] + ((a + prev[i]) >> 1)) & 0xFF
        elif ft == 4:
            for i in range(stride):
                a = line[i - ch] if i >= ch else 0
                b = prev[i]
                c = prev[i - ch] if i >= ch else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[i] = (line[i] + pr) & 0xFF
        out[y * stride : (y + 1) * stride] = line
        prev = line
    return w, h, ch, out


def write_rgba(path, w, h, px):
    raw = b"".join(b"\x00" + bytes(px[y * w * 4 : (y + 1) * w * 4]) for y in range(h))

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    open(path, "wb").write(png)


def main(src, dst):
    w, h, ch, buf = read_png(src)
    px = bytearray(w * h * 4)
    for i in range(w * h):
        px[i * 4 : i * 4 + 3] = buf[i * ch : i * ch + 3]
        px[i * 4 + 3] = 255 if ch == 3 else buf[i * ch + 3]

    # 取四角颜色作为网格色（白 + 浅灰）
    def at(x, y):
        i = (y * w + x) * 4
        return (px[i], px[i + 1], px[i + 2])

    bgs = [at(0, 0), at(0, h - 1), at(w - 1, 0), at(w - 1, h - 1)]
    uniq = []
    for c in bgs:
        if all(abs(c[0] - u[0]) + abs(c[1] - u[1]) + abs(c[2] - u[2]) > 12 for u in uniq):
            uniq.append(c)

    def is_bg(c):
        return any(abs(c[0] - u[0]) + abs(c[1] - u[1]) + abs(c[2] - u[2]) <= 18 for u in uniq)

    seen = bytearray(w * h)
    stack = []
    for x in range(w):
        stack.append((x, 0))
        stack.append((x, h - 1))
    for y in range(h):
        stack.append((0, y))
        stack.append((w - 1, y))

    removed = 0
    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= w or y >= h:
            continue
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        p = i * 4
        if not is_bg((px[p], px[p + 1], px[p + 2])):
            continue
        px[p + 3] = 0
        removed += 1
        stack.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))

    # 第二道：从已经透明的像素再泛洪一次，容差放大到 45，
    # 专吃网格格之间的抗锯齿过渡色（它们比纯网格色灰一点，第一道漏掉了）。
    # 只吃亮度 > 150 的，描边不会被啃掉；被深色描边围住的白领子也进不来。
    seen2 = bytearray(w * h)
    stack2 = [(i % w, i // w) for i in range(w * h) if px[i * 4 + 3] == 0]
    while stack2:
        x, y = stack2.pop()
        if x < 0 or y < 0 or x >= w or y >= h:
            continue
        i = y * w + x
        if seen2[i]:
            continue
        seen2[i] = 1
        p4 = i * 4
        c = (px[p4], px[p4 + 1], px[p4 + 2])
        lum = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
        if px[p4 + 3] != 0:
            if lum < 150:
                continue
            if not any(abs(c[0] - u[0]) + abs(c[1] - u[1]) + abs(c[2] - u[2]) <= 45 for u in uniq):
                continue
            px[p4 + 3] = 0
            removed += 1
        stack2.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))

    # 第三道：网格边缘的抗锯齿像素没被洪泛吃掉，会留下灰色噪点。
    # 反复清掉"周围大半是透明、自己又很亮"的孤立像素。
    def luma(i):
        q = i * 4
        return 0.299 * px[q] + 0.587 * px[q + 1] + 0.114 * px[q + 2]

    for _ in range(4):
        clear = []
        for y in range(h):
            for x in range(w):
                i = y * w + x
                if px[i * 4 + 3] == 0 or luma(i) < 185:
                    continue
                empty = 0
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if nx < 0 or ny < 0 or nx >= w or ny >= h:
                            empty += 1
                        elif px[(ny * w + nx) * 4 + 3] == 0:
                            empty += 1
                if empty >= 6:
                    clear.append(i)
        if not clear:
            break
        for i in clear:
            px[i * 4 + 3] = 0
        removed += len(clear)

    write_rgba(dst, w, h, px)
    print(f"{src} -> {dst}: {w}x{h}, 去掉 {removed} 个背景像素 ({removed / (w * h):.1%})")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法: python transparent.py <in.png> <out.png>")
        raise SystemExit(1)
    main(sys.argv[1], sys.argv[2])
