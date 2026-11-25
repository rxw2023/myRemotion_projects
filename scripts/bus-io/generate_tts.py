"""
Generate TTS audio for the "I/O 系统" video (408 · 总线 → I/O) via the DeepSeek TTS API.

Output:
  public/bus-io/s00.wav ... s06.wav
  public/bus-io/cues.json
  src/BusIO/timings.ts

用法:
  python scripts/bus-io/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/bus-io/generate_tts.py --dry
  python scripts/bus-io/generate_tts.py --force
  python scripts/bus-io/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/constitution_principle/bus/io/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "bus-io")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "BusIO", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 接上一期《总线》：同一台 BusLab，加了 I/O 模块。
#   五个 tab：通路 / 接口 / 端口 / 方式 / 时序
#   时序那一页是四个方式共用的同一条时间轴 —— 换方式就是换填法。
# ==========================================================================
SCENES = [
    {
        # 开场：总线的两头
        "id": "s00",
        "cues": [
            "上一期讲总线，这一期看总线的两头：I/O。",
            "先定个义：以主机为中心，信息从外设进主机叫输入，反过来叫输出。",
            "中间那个方块是 I/O 接口，它是主机和外设之间唯一的那道门。",
            "门里面接系统总线，通向 CPU 和主存；门外面接 USB、SATA、HDMI，通向具体设备。",
            "所以一个接口天生被劈成两半：主机侧是内部接口，外设侧是外部接口。",
            "接口和设备控制器，常常说的是同一个东西，只是一个强调接在哪，一个强调管什么。",
        ],
    },
    {
        # 接口的五个功能
        "id": "s01",
        "cues": [
            "这道门不是一根导线，它得干活，考试要背五条。",
            "第一，数据缓冲：外设慢、主机快，中间先存一下，速度才配得上。",
            "第二，格式转换：串行和并行、模拟和数字，在接口里翻译。",
            "第三，控制和定时：CPU 发一条命令，接口负责变成外设能执行的动作序列。",
            "第四，状态和错误检测：接口里有状态寄存器，CPU 读它就知道设备忙不忙、出没出错。",
            "第五，通信：前面四件事，都得靠主机侧和外设侧这两条通路来完成。",
            "记顺序：先速度、再格式、再时序、再状态，最后才是通路本身。",
        ],
    },
    {
        # I/O 端口与编址
        "id": "s02",
        "cues": [
            "接口里的寄存器，CPU 能直接访问的那几个，叫 I/O 端口。",
            "按功能分三类：数据端口存数据，可读可写。",
            "状态端口放忙还是就绪，通常只读。",
            "控制端口收启动、停止、复位，通常只写。",
            "端口要编号，编址就两条路子，这是必考的一道选择题。",
            "第一种统一编址，也叫内存映射 I/O，设备寄存器直接占掉一段内存地址。",
            "好处是普通访存指令就能读写，一条 MOV 搞定，代价是占掉一块内存地址空间。",
            "第二种独立编址，也叫端口映射 I/O，I/O 有自己的一套地址，跟内存不相干。",
            "访问它必须用专门的 IN 和 OUT，普通内存地址用不了这两条。",
            "现代 ARM 和 RISC-V 几乎只有第一种；x86 为了兼容老 PC，两种都留着。",
        ],
    },
    {
        # 四种方式总览
        "id": "s03",
        "cues": [
            "接下来是这一节的重头：CPU 到底怎么跟设备配合。",
            "设备比 CPU 慢几个数量级，CPU 一等就白等，所以才有得选。",
            "四种方式其实是一条线，CPU 越往后越省事。",
            "程序查询，CPU 自己等、自己搬。",
            "程序中断，不用等，但还是自己搬。",
            "DMA，不等也不搬，只负责开头配置、结尾收尾。",
            "通道，连启动哪一次 DMA 都不管，只下一道命令。",
            "判断一道题属于哪种方式，就问两句：CPU 等不等，CPU 搬不搬。",
        ],
    },
    {
        # 查询 vs 中断
        "id": "s04",
        "cues": [
            "先看最笨的那个：程序查询，也叫轮询。",
            "CPU 反复读状态端口，问一句好了吗，没好就再问一遍。",
            "这段循环里它什么正事都干不了，时间全烧在等上面。",
            "设备慢、数据少还能忍；要连续传，CPU 基本被占死。",
            "程序中断把等这件事交出去：设备准备好了，主动发中断。",
            "CPU 不用轮询了，但设备一就绪，它还是得停下程序、进中断服务程序。",
            "然后亲手把数据从接口寄存器搬到主存，一次中断只搬一个字节或一个字。",
            "省掉的是等待，没省掉的是搬运。",
        ],
    },
    {
        # DMA
        "id": "s05",
        "cues": [
            "DMA 要解决的，正是搬运这件事。",
            "加一个 DMA 控制器，数据从接口直接进主存，CPU 不碰数据。",
            "控制器里四个寄存器，考试爱考：数据寄存器，暂存一次总线传输的数据。",
            "内存地址寄存器记当前地址，每搬一次自动加。",
            "数据计数器记还剩多少，每搬一次自动减。",
            "命令状态寄存器存方向和方式这些配置，也记工作状态。",
            "整个过程分三段。预处理，CPU 配参数、启动设备，然后就走了。",
            "传输，DMA 申请总线、拿到控制权，在接口和主存之间一个单位一个单位地搬。",
            "后处理，搬完发一次中断，告诉 CPU 我干完了。",
            "所以块传输不是一次总线周期搬完整块，是 CPU 只配置一次、控制器连续搬。",
        ],
    },
    {
        # 总线占用 / 通道 / 收口
        "id": "s06",
        "cues": [
            "DMA 和 CPU 抢同一组总线，怎么分，考三种办法。",
            "总线独占：DMA 拿走总线就不撒手，这期间 CPU 碰不了内存。",
            "周期挪用：DMA 一次只偷一个总线周期，偷完就还，CPU 的访存被插空。",
            "分时复用：两边按固定时隙轮流用，谁也不独占。",
            "真抢起来的时候 DMA 优先，因为磁盘的数据不按时搬走就丢了。",
            "通道比 DMA 再进一步。DMA 每传一次都要 CPU 启动一次，设备一多，CPU 就忙着启动。",
            "通道是一台专管 I/O 的小处理机，CPU 把一段通道程序扔给它，它自己带好几个设备。",
            "区别就一句：DMA 没有指令能力，通道有。",
            "收口：查询是又等又搬，中断是不等还搬，DMA 是不等不搬，通道连启动都不管。",
            "下一期回到 CPU 内部，看一条指令怎么被拆成微操作。",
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
        "// AUTO-GENERATED by scripts/bus-io/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/bus-io/generate_tts.py",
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
