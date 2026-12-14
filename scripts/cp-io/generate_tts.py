"""
Generate TTS audio for "操作系统 · 设备图版"（408 · I/O 设备 / 设备管理 / 磁盘）via DeepSeek TTS.

Output:
  public/cp-io/s00.wav ...
  public/cp-io/cues.json
  src/CpIO/timings.ts

用法:
  python scripts/cp-io/generate_tts.py
  python scripts/cp-io/generate_tts.py --dry
  python scripts/cp-io/generate_tts.py --force
  python scripts/cp-io/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/io_device/devices/
  https://www.csgraduates.com/operating_system/io_device/management/
  https://www.csgraduates.com/operating_system/io_device/disks/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-io")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpIO", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 两页讲义：concepts 讲"怎么分"，management 讲"怎么换"。
# 前半一条演进线（连续 → 离散 → 虚拟），后半一台置换机器。
# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 三页讲义：devices 讲怎么接 / management 讲怎么管 / disks 讲怎么调度。
# 前八幕一条竖线（设备 → 控制 → 软件 → 缓冲 → 分配 → 盘），后四幕一台调度机器。
# ==========================================================================
SCENES = [
    {
        # 序
        "id": "s00",
        "cues": [
            "这一张讲设备：CPU 怎么跟那些比它慢几个数量级的东西打交道。",
            "三页讲义：设备、设备管理、磁盘。",
            "前两页讲怎么接、怎么管，最后一页讲磁头怎么走。",
        ],
    },
    {
        # 三类设备
        "id": "s01",
        "cues": [
            "从接口看，设备只有三类。",
            "块设备以固定大小的块为单位读写，硬盘、固态盘、U 盘都是。",
            "它能随机访问，直接跳到任意一块，适合存大量数据。",
            "字符设备是一个连续的字符流：键盘、鼠标、串口、打印机。",
            "没有块的概念，也不能随机访问，适合低速、实时。",
            "网络设备以数据包为单位，靠协议栈收发，讲究吞吐和实时。",
            "三类设备，决定了后面驱动和缓冲怎么写。",
        ],
    },
    {
        # 三种控制方式
        "id": "s02",
        "cues": [
            "数据怎么从设备搬进内存，有三种办法。",
            "程序查询最简单：CPU 反复读状态寄存器，问好了没有。",
            "设备慢，CPU 就在那儿空转，时间全浪费在等。",
            "程序中断改了这一点：设备准备好，主动发一个中断。",
            "CPU 不用等了，但每传一个字都要中断一次，开销还在。",
            "DMA 把这件事交出去：CPU 只下一条命令，给地址和长度。",
            "剩下的搬运由 DMA 控制器自己做，一整块传完才中断一次。",
            "于是 CPU 的参与度：查询是全程，中断是每字，DMA 是每块。",
            "这条线越往下，CPU 越省，硬件越复杂。",
        ],
    },
    {
        # I/O 软件层次
        "id": "s03",
        "cues": [
            "把软件从上到下摊开，是五层。",
            "最上面是用户层的库函数，printf、scanf，还有读写调用。",
            "往下是设备独立性软件：命名、缓冲、分配、错误处理都在这层。",
            "它让硬盘和 U 盘在上层看起来一样，程序只认路径。",
            "再往下是驱动程序，一种设备一份，把通用命令翻成设备指令。",
            "驱动跑在内核态，可以直接碰寄存器和端口。",
            "再往下是中断处理程序，设备一有动静，它最先醒。",
            "最底下是硬件：控制器、寄存器、端口、数据通道。",
        ],
    },
    {
        # 单缓冲与双缓冲
        "id": "s04",
        "cues": [
            "设备慢、CPU 快，中间要垫一块内存，这就是缓冲。",
            "单缓冲只有一个格子：设备往里写，CPU 从里读。",
            "写的时候不能读，读的时候不能写，两边轮流来。",
            "所以总时间约等于两段时间相加，省不下来。",
            "双缓冲有两个格子：一个在读，另一个同时在写。",
            "两边真正并行，总时间只取决于慢的那一边。",
            "缓冲的意义不是让设备变快，是让等待重叠。",
            "磁盘高速缓存也是这个思路，只不过缓存的是盘块。",
        ],
    },
    {
        # 循环缓冲与缓冲池
        "id": "s05",
        "cues": [
            "缓冲再多，也得有地方放。",
            "循环缓冲是一个环，读指针和写指针各走各的。",
            "写到尾就绕回头，只要没追上读指针，还能接着写。",
            "这正适合生产者消费者这种一进一出的场景。",
            "缓冲池是另一回事：一组缓冲区，全系统共用。",
            "谁要用就来申请，用完还回去，池空了就等。",
            "单缓冲、双缓冲、循环、缓冲池，复杂度一层层加上去。",
        ],
    },
    {
        # 设备分配
        "id": "s06",
        "cues": [
            "设备是有限资源，得记清楚谁在用。",
            "每个设备一张设备控制表：状态、等待队列、指向控制器的指针。",
            "分配有两种时机：静态是作业一开始就要，跑完才还。",
            "动态是用到那一刻才要，用完立刻还，利用率高。",
            "但动态分配容易出死锁，所以要判断安全不安全。",
            "用户说的是逻辑设备名，比如打印机；内核认的是物理设备名。",
            "中间靠一张逻辑设备表翻译，程序不必知道设备挂在哪。",
            "独占、共享、虚拟，是设备被使用的三种方式。",
        ],
    },
    {
        # SPOOLing
        "id": "s07",
        "cues": [
            "打印机只有一台，十个用户同时要打，怎么办。",
            "SPOOLing 的办法是：先都写到磁盘上，排成一队。",
            "磁盘上开一块输入井和一块输出井，当中间仓库。",
            "后台有守护进程，按顺序把队列里的任务送给打印机。",
            "用户提交完就能走，不用等纸出来。",
            "一台独占设备，就这样被改造成了共享设备。",
            "代价是要磁盘空间，还要一个一直在跑的后台程序。",
        ],
    },
    {
        # 磁盘结构
        "id": "s08",
        "cues": [
            "磁盘是一片片盘片摞起来，每个盘面一个磁头。",
            "盘面上一圈一圈的同心圆是磁道，磁道再切成扇区。",
            "不同盘面上半径相同的磁道，合起来叫柱面。",
            "读一个数据要三步：先移动磁臂，这叫寻道。",
            "再等盘片转到那个扇区，叫旋转延迟，平均是半圈。",
            "最后才是传输，把扇区里的字节读出来。",
            "三步里寻道最贵，所以调度算法都在打寻道的主意。",
            "柱面优先，就是把同一柱面的请求一起做完，少移动磁臂。",
        ],
    },
    {
        # 格式化与分区
        "id": "s09",
        "cues": [
            "新盘不能直接写文件，得先铺好底子。",
            "物理格式化是划磁道、切扇区、写控制信息，出厂就做完了。",
            "逻辑格式化是建文件系统：超级块、位图、inode 区。",
            "一个管物理表面，一个管逻辑结构，别混。",
            "分区是把盘切成几块，每块可以装不同的文件系统。",
            "分区表放在第一个扇区，MBR 最多四个主分区，GPT 能到一百二十八个。",
            "坏块是读写不了的区域，办法是标记出来，绕开它。",
            "到这一步，磁盘才变成文件系统能用的样子。",
        ],
    },
    {
        # 引导流程
        "id": "s10",
        "cues": [
            "开机那一刻，内存是空的，谁来做第一件事。",
            "ROM 里的固件先跑，初始化硬件，然后去读磁盘第一个扇区。",
            "第一个扇区是 MBR：引导代码、分区表、结束标志。",
            "引导代码按分区表找到活动分区，读它的第一个扇区。",
            "那是引导扇区，装着操作系统的引导程序，比如 GRUB。",
            "它再把内核和设备驱动装进来，交给初始化程序。",
            "四步交接：ROM、MBR、引导扇区、初始化程序。",
        ],
    },
    {
        # 调度（上）
        "id": "s11",
        "cues": [
            "磁头停在哪，先服务谁，这就是磁盘调度。",
            "九个请求散在 18 到 184 之间，图上都标出来了。",
            "磁头现在停在 100 号磁道。",
            "先来先服务，谁先到就先去谁，顺序完全照搬。",
            "结果是磁头来回横跳，总共走了四百九十八个磁道。",
            "最短寻道优先改成贪心：每次挑离当前位置最近的那个。",
            "它从 100 掉到 90，一路往下到 18，然后跳到 150。",
            "总移动降到二百四十八，差不多省了一半。",
            "但它有个毛病：远处的请求可能一直轮不到，会饿死。",
        ],
    },
    {
        # 调度（下）
        "id": "s12",
        "cues": [
            "电梯算法换了个思路：认方向，不认远近。",
            "磁头一直往里走，路上遇到谁就服务谁。",
            "走到 184 没有更里面的请求了，才掉头往外。",
            "总移动二百五十，和最短寻道差不多，但不会饿死。",
            "代价是两端不公平：刚过的地方要等一整趟。",
            "循环扫描更进一步：只往一个方向走。",
            "走到头直接飞回另一端，路上一个都不服务。",
            "于是每个磁道的等待时间变得均匀，总移动涨到三百二十二。",
            "公平是用效率换来的，这句话在调度里永远成立。",
        ],
    },
    {
        # 收口
        "id": "s13",
        "cues": [
            "收一下：设备分三类，控制分三种。",
            "软件分五层，缓冲是为了让等待重叠。",
            "分配和假脱机，是为了让独占变共享。",
            "磁盘三步：寻道、旋转、传输，最贵的是寻道。",
            "所以调度都在减少磁臂的移动，代价是公平。",
            "这一张收尾，操作系统就讲完了。",
        ],
    },
]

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
        "// AUTO-GENERATED by scripts/cp-io/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cp-io/generate_tts.py",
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
