"""
Generate TTS audio for the "网络层 · 地址" video (408 · 网络层第一集) via the DeepSeek TTS API.

Output:
  public/net-addr/s00.wav ... s06.wav
  public/net-addr/cues.json
  src/NetAddr/timings.ts

用法:
  python scripts/net-addr/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/net-addr/generate_tts.py --dry
  python scripts/net-addr/generate_tts.py --force
  python scripts/net-addr/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/network/ip/
"""
import asyncio
import json
import os
import random
import sys
import urllib.error
import urllib.request
import wave

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def load_env(path):
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env(os.path.join(BASE_DIR, ".env"))

API_URL = os.environ.get("DEEPSEEK_TTS_URL", "https://api.deepseek.com/v1/tools/tts")
VOICE = os.environ.get("DEEPSEEK_TTS_VOICE", "stella")
EDGE_VOICE = "zh-CN-XiaoxiaoNeural"
ENGINE = os.environ.get("TTS_ENGINE", "deepseek")
SAMPLE_RATE = 24000
BYTES_PER_SEC = SAMPLE_RATE * 2
CUE_GAP = 0.14
FPS = 30
TAIL_FRAMES = 40
MAX_RETRIES = 5
RETRY_BASE_DELAY = 2.5
CONCURRENCY = 6

OUT_DIR = os.path.join(BASE_DIR, "public", "net-addr")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "NetAddr", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 第三集《地址》：还是那台分析仪，装上了「报文」模块（PacketLab）。
#   十个 tab / 十个视图：栈 / 地址 / 特殊 / 分类 / 掩码 / 子网 / 聚合 / 首部 / 分片 / 时序
# 覆盖 21 个考点：A1 + B1~B11 + C1~C9（编号见 docs/NET.md）。
# ==========================================================================
SCENES = [
    {
        # 网络层干什么
        "id": "s00",
        "cues": [
            "网络层这一章，考得最细，也最容易和上下两层混。",
            "先把它的活说清楚：一台主机到另一台主机，中间隔着好几个网络。",
            "网络层干五件事，第一条是路由选择：决定走哪条路。",
            "第二条是分组转发：路由器把包从入口搬到出口。",
            "第三条是寻址：靠 IP 地址唯一标识一台主机。",
            "第四条是分段和重组：大的切小，到了再拼回来。",
            "第五条是差错和丢包的处理，ICMP 就是干这个的。",
            "这五条里，路由和转发是骨架，剩下的都围着它们转。",
        ],
    },
    {
        # 32 位、点分十进制、网络号 / 主机号
        "id": "s01",
        "cues": [
            "IP 地址就是 32 位，四个字节。",
            "写成二进制太长，先八个一组。",
            "每组转成一个十进制数，中间点四个点，就叫点分十进制。",
            "11000000 是 192，10101000 是 168，后面是 4 和 2。",
            "所以这一长串，就是 192.168.4.2。",
            "这 32 位不是随便用的，它得劈成两段。",
            "前面一段叫网络号，标识你在哪个网络。",
            "后面一段叫主机号，标识网络里的哪台机器。",
            "先定网络，再定主机，这是后面所有转发的前提。",
        ],
    },
    {
        # 特殊地址
        "id": "s02",
        "cues": [
            "主机号有几组值，不给设备用。",
            "主机号全 0，指的是这个网络本身，不是某台主机。",
            "主机号全 1，是这个网络的广播地址，发给网内所有人。",
            "所以一个杠 24 的网段，能分配的主机地址是 254 个，不是 256。",
            "另外还有两个全局的特殊地址。",
            "0.0.0.0 表示本机，DHCP 还没拿到地址的时候，源地址就填它。",
            "255.255.255.255 是本地广播，只在本地链路上传，路由器不转发。",
        ],
    },
    {
        # 分类寻址
        "id": "s03",
        "cues": [
            "最早的地址是按类分的，看头几位就知道是哪一类。",
            "0 开头是 A 类，网络号 8 位，主机号 24 位。",
            "10 开头是 B 类，16 位对 16 位。",
            "110 开头是 C 类，网络号 24 位，主机号只剩 8 位。",
            "1110 是 D 类，组播用；1111 是 E 类，留着备用。",
            "这套办法简单：路由器看头几位，就知道该切多长。",
            "问题出在粒度上。B 类给 6 万多个主机位，几千台机器的单位用不完。",
            "C 类只有 254 个，再大一点就装不下。",
            "地址就这样一块块被浪费掉，CIDR 就是来收拾这个的。",
        ],
    },
    {
        # CIDR 与子网掩码
        "id": "s04",
        "cues": [
            "CIDR 把固定长度换成了可变长度：斜杠后面那个数，就是网络号的位数。",
            "192.168.1.13 杠 24，意思是前 24 位是网络，后 8 位是主机。",
            "要把这个长度变成能运算的东西，靠子网掩码。",
            "前缀 n 位，掩码就是 n 个 1，后面全填 0。",
            "地址和掩码做一次与运算，留下的就是网络地址。",
            "所以 24 位掩码，写成十进制就是 255.255.255.0。",
            "三个最常用的要背下来：杠 25 是 128，杠 26 是 192，杠 27 是 224。",
            "每多一位前缀，地址块就少一半。",
            "这句话后面一直要用。",
        ],
    },
    {
        # 子网划分 VLSM / FLSM
        "id": "s05",
        "cues": [
            "子网划分，就是从主机号里借几位，当子网号。",
            "为什么借？省地址、缩小广播域、让路由更好汇总。",
            "拿 192.168.1.0 杠 24 举例，要分给四个部门。",
            "A 要 100 个地址，B 要 50 个，C 要 25 个，D 要 14 个。",
            "需求不一样，就别用一样大的块，这叫变长划分，VLSM。",
            "把它看成一棵二叉树：每往下一层，前缀加一，块就减半。",
            "A 拿左半边，杠 25，128 个；B 再劈右半边，杠 26，64 个。",
            "C 和 D 各拿一个杠 27，32 个，正好装得下。",
            "四块拼起来，正好是原来那 256 个地址，不多不少。",
            "如果四块一样大，就是定长划分，FLSM，全用杠 26。",
            "它简单，可 A 要 100 个只给 64 个，装不下；硬给杠 25，又全浪费。",
        ],
    },
    {
        # 子网聚合
        "id": "s06",
        "cues": [
            "反过来，几个相邻的子网可以合成一个，叫子网聚合。",
            "三个子网：192.168.0.0 杠 23，加上 0.2 和 0.3 两个杠 24。",
            "它们能合成 192.168.0.0 杠 22。",
            "条件是两条：第一，地址得对齐，低位必须全是 0。",
            "第二，掩码只能变短，不能变长。",
            "在二叉树上，这就是把几个叶子收回同一个父节点。",
            "路由表里一条替掉三条，这就是聚合的意义。",
        ],
    },
    {
        # IPv4 首部
        "id": "s07",
        "cues": [
            "接下来拆首部。固定 20 字节，考试就考这张图。",
            "第一行：版本 4 位，首部长度 4 位，服务类型 8 位，总长度 16 位。",
            "首部长度的单位是 4 字节，值 5 就是 20 字节。",
            "总长度是首部加数据，16 位，最大 65535。",
            "第二行：标识 16 位，标志 3 位，片偏移 13 位。",
            "这三个字段是为分片准备的，下一幕就用到。",
            "第三行：生存时间 8 位，协议 8 位，首部校验和 16 位。",
            "协议号记两个：6 是 TCP，17 是 UDP。",
            "第四行和第五行，源地址和目的地址，各 32 位。",
            "首部就这些，20 字节，后面才是数据。",
            "标志位里有两位要分清：DF 是不许分片，MF 是后面还有。",
        ],
    },
    {
        # 分片
        "id": "s08",
        "cues": [
            "分片只有一个理由：包比链路的 MTU 大。",
            "以太网的 MTU 是 1500 字节，指的是帧里数据部分的上限。",
            "一个 4000 字节的数据报要过去，就得切成三片。",
            "每片都带 20 字节首部，数据部分最多 1480。",
            "前两片各 1480，第三片剩 1020。",
            "三片的标识字段一样，因为它们是同一个数据报出来的。",
            "片偏移以 8 字节为单位，1480 除以 8 得 185。",
            "第三片偏移是 370，也就是 2960 除以 8。",
            "MF 位：前两片是 1，最后一片是 0。",
            "还有一条硬约束：每片的数据长度必须是 8 的倍数，不然偏移算不出来。",
        ],
    },
    {
        # 校验和与 TTL
        "id": "s09",
        "cues": [
            "首部校验和只校验首部，不管数据。",
            "发送方算一次填进去，路上每台路由器都要重新算一遍。",
            "为什么？因为 TTL 变了。",
            "TTL 每过一台路由器减 1，减到 0 就丢弃，回一个 ICMP 超时。",
            "所以校验和不是端到端的，它是逐跳的。",
            "TTL 的初值常见四个：32、64、128、255。",
            "它防的是路由环路里，包永远转圈。",
            "下一集讲地址怎么换成 MAC，也就是 ARP。",
        ],
    },
]


# ==========================================================================
# 合成
# ==========================================================================
def post_tts(text, key):
    body = json.dumps({"text": text, "voice_id": VOICE, "format": "pcm", "filter_markdown": True}).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=body,
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as r:
        ct = r.headers.get("Content-Type", "")
        if "json" in ct or "text" in ct:
            raise RuntimeError(f"unexpected content-type {ct}: {r.read()[:120]!r}")
        return r.read()


def synth(text, cache_path):
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        with open(cache_path, "rb") as f:
            return f.read()

    key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if not key:
        raise RuntimeError("缺少 DEEPSEEK_API_KEY：写进项目根 .env 即可（脚本会自动读）。")

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            pcm = post_tts(text, key)
            if len(pcm) < BYTES_PER_SEC * 0.25:
                raise RuntimeError(f"audio too short: {len(pcm)} bytes")
            with open(cache_path, "wb") as f:
                f.write(pcm)
            return pcm
        except urllib.error.HTTPError as e:
            detail = e.read()[:160].decode("utf-8", "replace")
            if e.code == 400:
                raise RuntimeError(f"400 {detail}（内容审核未过，换一种说法）") from e
            if attempt == MAX_RETRIES:
                raise RuntimeError(f"HTTP {e.code}: {detail}") from e
            delay = RETRY_BASE_DELAY * attempt + random.uniform(0, 1.2)
            print(f"    retry {attempt}/{MAX_RETRIES} HTTP {e.code} in {delay:.1f}s", flush=True)
            time_sleep(delay)
        except Exception as e:  # noqa: BLE001
            if "400" in str(e) or attempt == MAX_RETRIES:
                raise
            delay = RETRY_BASE_DELAY * attempt + random.uniform(0, 1.2)
            print(f"    retry {attempt}/{MAX_RETRIES} in {delay:.1f}s: {type(e).__name__} {e}", flush=True)
            time_sleep(delay)
    raise RuntimeError("unreachable")


def synth_edge(text, cache_path):
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        with open(cache_path, "rb") as f:
            return f.read()

    import subprocess

    import edge_tts

    mp3 = cache_path + f".{os.getpid()}.mp3"
    asyncio.run(edge_tts.Communicate(text, EDGE_VOICE).save(mp3))
    try:
        pcm = subprocess.run(
            ["ffmpeg", "-v", "quiet", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"],
            capture_output=True,
            check=True,
        ).stdout
    finally:
        if os.path.exists(mp3):
            os.remove(mp3)
    if len(pcm) < BYTES_PER_SEC * 0.25:
        raise RuntimeError(f"audio too short: {len(pcm)} bytes")
    with open(cache_path, "wb") as f:
        f.write(pcm)
    return pcm


def time_sleep(sec):
    import time

    time.sleep(sec)


def write_wav(path, pcm):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm)


async def build_scene(scene, sem, force):
    sid = scene["id"]
    loop = asyncio.get_running_loop()

    async def one(i, text):
        cache_path = os.path.join(CACHE_DIR, f"{sid}_{i:02d}_{ENGINE}.pcm")
        if force and os.path.exists(cache_path):
            os.remove(cache_path)
        fn = synth_edge if ENGINE == "edge" else synth
        async with sem:
            for _ in range(3):
                try:
                    return await loop.run_in_executor(None, fn, text, cache_path)
                except Exception as e:  # noqa: BLE001
                    print(f"  [{sid}#{i}] {e}", flush=True)
                    break
            raise RuntimeError(f"{sid}#{i} failed")

    pcms = await asyncio.gather(*(one(i, t) for i, t in enumerate(scene["cues"])))

    gap = b"\x00" * int(BYTES_PER_SEC * CUE_GAP)
    blob = b""
    cues = []
    for pcm, text in zip(pcms, scene["cues"]):
        start = len(blob) / BYTES_PER_SEC
        end = start + len(pcm) / BYTES_PER_SEC
        cues.append({"text": text, "start": round(start, 3), "end": round(end, 3)})
        blob += pcm + gap

    wav_path = os.path.join(OUT_DIR, f"{sid}.wav")
    write_wav(wav_path, blob)
    duration = len(blob) / BYTES_PER_SEC
    print(f"[{sid}] OK {duration:6.2f}s  {len(scene['cues'])} cues -> {os.path.basename(wav_path)}", flush=True)
    return {"duration": round(duration, 3), "cues": cues}


def dry_scene(scene):
    cues, t = [], 0.0
    for text in scene["cues"]:
        dur = max(1.2, len(text) / (6.2 if ENGINE == "edge" else 4.8))
        cues.append({"text": text, "start": round(t, 3), "end": round(t + dur, 3)})
        t += dur + CUE_GAP
    return {"duration": round(t, 3), "cues": cues}


async def main():
    args = sys.argv[1:]
    global ENGINE
    force = "--force" in args
    dry = "--dry" in args
    if "--edge" in args:
        ENGINE = "edge"
    only = {a for a in args if not a.startswith("--")} or None

    meta_path = os.path.join(OUT_DIR, "cues.json")
    meta = {}
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as f:
            meta = json.load(f)

    sem = asyncio.Semaphore(CONCURRENCY)
    targets = [s for s in SCENES if not only or s["id"] in only]

    if dry:
        for s in targets:
            meta[s["id"]] = dry_scene(s)
            print(f"[{s['id']}] dry {meta[s['id']]['duration']:6.2f}s  {len(s['cues'])} cues")
        results = [None] * len(targets)
    else:
        results = await asyncio.gather(*(build_scene(s, sem, force) for s in targets), return_exceptions=True)

    failed = False
    for s, res in zip(targets, results):
        if isinstance(res, Exception):
            print(f"[{s['id']}] FAILED: {res}")
            failed = True
        elif res is not None:
            meta[s["id"]] = res

    if not dry:
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)

    if failed:
        print("\n有场景失败，timings.ts 未更新。修好后重跑（已合成的句子有缓存，不会重复计费）。")
        return

    lines = [
        "// AUTO-GENERATED by scripts/net-addr/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/net-addr/generate_tts.py",
        "//",
        ("// ⚠️ 这是 --dry 占位版：时长按字数估算，尚未合成音频。" if dry else
         "// 音频管线：DeepSeek /v1/tools/tts（voice stella，pcm 24kHz）一句一请求，"),
        ("// 拿到 key 后重跑本脚本即可覆盖。" if dry else
         "// pcm 24kHz，时长即字幕时间轴，cue 边界是精确值，不是按字数估的。"),
        "",
        "export interface Cue {",
        "  text: string;",
        "  start: number;",
        "  end: number;",
        "}",
        "",
        "/** 逐句字幕，帧为单位，相对当前场景起点 */",
        "export const CUES: Record<string, Cue[]> = {",
    ]

    scene_frames = {}
    for scene in SCENES:
        sid = scene["id"]
        if sid not in meta:
            continue
        frames = round(meta[sid]["duration"] * FPS) + TAIL_FRAMES
        scene_frames[sid] = frames
        lines.append(f"  {sid}: [")
        for c in meta[sid]["cues"]:
            text = c["text"].replace('"', '\\"')
            s = round(c["start"] * FPS)
            e = min(round(c["end"] * FPS), frames)
            lines.append(f'    {{ text: "{text}", start: {s}, end: {e} }},')
        lines.append("  ],")
    lines.append("};")
    lines.append("")
    lines.append("/** 每个场景总帧数（旁白 + 尾部留白） */")
    lines.append("export const SCENE_FRAMES: Record<string, number> = {")
    for sid, f in scene_frames.items():
        lines.append(f"  {sid}: {f},")
    lines.append("};")
    lines.append("")
    lines.append("export const SCENE_ORDER = [")
    lines.append("  " + ", ".join(f'"{s["id"]}"' for s in SCENES) + ",")
    lines.append("] as const;")
    lines.append("")
    lines.append("export const SCENE_FRAME_LIST: number[] = [")
    lines.append("  " + ", ".join(str(f) for f in scene_frames.values()) + ",")
    lines.append("];")
    lines.append("")
    lines.append("/** 转场时长（每两个相邻场景之间） */")
    lines.append("export const TRANSITION_FRAMES = 8;")
    lines.append("")
    lines.append(
        "export const TOTAL_FRAMES: number =\n"
        "  SCENE_FRAME_LIST.reduce((a: number, b: number) => a + b, 0) -\n"
        "  TRANSITION_FRAMES * (SCENE_ORDER.length - 1);"
    )
    lines.append("")

    os.makedirs(os.path.dirname(TS_PATH), exist_ok=True)
    with open(TS_PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))

    total_sec = sum(m["duration"] for m in meta.values())
    total_frames = sum(scene_frames.values()) - 8 * (len(scene_frames) - 1)
    chars = sum(len(c) for s in SCENES for c in s["cues"])
    print(f"\n=== {len(scene_frames)} scenes, {total_sec:.1f}s audio, {chars} 字 ===")
    print(f"  估算费用：{chars * 2 / 10000 * 0.225:.3f} USD（限时 5 折，汉字按 2 字符计）")
    for sid, f in scene_frames.items():
        print(f"  {sid}: {meta[sid]['duration']:6.2f}s -> {f}f")
    print(f"  TOTAL: {total_frames}f  ({total_frames / FPS:.1f}s)")
    print(f"  timings -> {TS_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
