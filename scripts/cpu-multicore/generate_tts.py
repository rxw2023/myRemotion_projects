"""
Generate TTS audio for the "多处理机" video using the DeepSeek TTS API.

管线与 scripts/cpu-pipeline/generate_tts.py 一致：一句一请求，时长即字幕时间轴。
句间补 140ms 静音。

Output:
  public/cpu-multicore/s00.wav ... s09.wav
  public/cpu-multicore/cues.json
  src/CpuMulticore/timings.ts

用法:
  python scripts/cpu-multicore/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/cpu-multicore/generate_tts.py --dry       # 不联网，按字数估时长
  python scripts/cpu-multicore/generate_tts.py --force
  python scripts/cpu-multicore/generate_tts.py s03 s07

Source material:
  https://www.csgraduates.com/constitution_principle/cpu/multicore/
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
    """把项目根 .env 里的 KEY=VALUE 读进 os.environ（已存在的环境变量优先）。"""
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cpu-multicore")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpuMulticore", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~30 字）
#
# 全片只有一个坐标系：横轴指令流（1 / 多），纵轴数据流（1 / 多）。
#   四格就是弗林分类；多核是 MIMD 那一格放大，超线程是"多指令流但共享执行单元"。
# 低频考点，所以不背图，只建坐标：判断任何架构都问两句 —— 几条指令流、几份数据流。
# ==========================================================================
SCENES = [
    {
        # 主题
        "id": "s00",
        "cues": [
            "这一期讲多处理机，408 里的低频考点。",
            "低频不等于不重要，它的坑都在概念边上：SIMD 和 SIMT、物理核和逻辑核、并发和并行。",
            "所以这一期不背四张图，只建一个坐标系。",
            "横轴是指令流有几条，纵轴是数据流有几份，四个格子就是弗林分类。",
            "后面所有内容，都是把其中一格放大来看。",
            "我是鲸鱼娘，这一期我们把四个格子填满。",
        ],
    },
    {
        # 两条轴
        "id": "s01",
        "cues": [
            "先把两条轴定清楚。",
            "指令流，就是处理器按顺序取出的一串指令。一条独立跑的程序，对应一条指令流。",
            "数据流，是这些指令读进来、算完、再写回去的那批数据。",
            "同一句加法，算不同的两组数组，就是两份数据流。",
            "所以判断属于哪一类，只问两句：几条指令流，几份数据流。",
            "两个问题各有两种答案，四个组合就是 SISD、SIMD、MISD、MIMD。",
        ],
    },
    {
        # SISD
        "id": "s02",
        "cues": [
            "第一格，单指令流单数据流。",
            "一个处理单元，一次译码一条指令，一次只算一份数据。",
            "最典型的就是老式单核：一条流水线从头用到尾。",
            "拿 2×2 矩阵加法来说，四个元素要一个一个加，一共加四次。",
            "它不是完全不并行，流水线内部在重叠；但同一时刻只有一条指令流。",
            "这一格是基准，后面三格都拿它做对比。",
        ],
    },
    {
        # SIMD
        "id": "s03",
        "cues": [
            "第二格，单指令流多数据流。",
            "还是一个控制器发指令，但下面挂了一排处理单元。",
            "同一时刻，它们执行同一条指令，各自算自己的数据。",
            "所以同样这个矩阵加法，四个元素可以一拍算完。",
            "推广到 N×N：一个单元要算 N 平方次，N 个单元只要 N 次。",
            "它并行的是数据，不是任务，适合矩阵、图像、向量这类重复运算。",
            "这里要区分 SIMT：那是 GPU 的路子，一条指令发给一组线程。",
            "差别在于，SIMT 允许这一组线程走不同分支，SIMD 不允许。",
        ],
    },
    {
        # MISD 与 MIMD
        "id": "s04",
        "cues": [
            "第三格，多指令流单数据流，实际几乎见不到。",
            "多个处理单元对着同一份数据做不同的运算。",
            "它能用的地方是容错：几条路算同一个结果，互相校验。",
            "第四格，多指令流多数据流，这才是今天的常态。",
            "每个单元有自己的指令流，也有自己的数据，各跑各的。",
            "多核处理器就是这一格，只不过几个核做在了同一块芯片上。",
        ],
    },
    {
        # 四格收口
        "id": "s05",
        "cues": [
            "把四格摆回一张表。",
            "横着是指令流，竖着是数据流，格子里的名字就是那个缩写。",
            "记忆的关键不是首字母，还是那两句：几条指令、几份数据。",
            "SISD 是基准，SIMD 是数据并行，MISD 是容错特例，MIMD 是通用并行。",
            "考试问某个架构属于哪类，先数指令流，再数数据流，别从名字猜。",
        ],
    },
    {
        # 物理核与逻辑核
        "id": "s06",
        "cues": [
            "现在把 MIMD 那一格放大：多核处理器。",
            "物理核，是芯片上真实存在、能独立取指执行的那一套。",
            "它有自己的取指、译码、执行部件、寄存器和一级缓存。",
            "但二级、三级缓存和内存总线，通常是几个核共享的。",
            "逻辑核不一样，它是操作系统能识别、能往上派线程的硬件执行上下文。",
            "不支持超线程时，一核一个逻辑核；支持超线程，一核可以有两个。",
            "四个物理核、每核两路超线程，操作系统看到的就是八个逻辑核。",
        ],
    },
    {
        # 超线程 / 并发与并行
        "id": "s07",
        "cues": [
            "那超线程是不是等于核心翻倍？不是。",
            "它复制的只是线程状态：程序计数器、通用寄存器、中断与异常状态。",
            "共享的是真正干活的资源：执行单元、访存单元、寄存器堆、缓存和带宽。",
            "一句话概括：复制必要的状态，共享主要的执行资源。",
            "所以一个线程卡在缓存未命中时，另一个线程正好把这些空档填上。",
            "这就带出并发和并行：并发是交替推进，并行是同一时刻真的在跑。",
            "单核也能并发，真正的并行要靠多个物理核。",
            "超线程提升的是利用率，不是把执行资源翻一倍。",
        ],
    },
    {
        # 共享内存多处理机
        "id": "s08",
        "cues": [
            "最后看多个核之间怎么交换数据：共享内存多处理机。",
            "所有处理器共享同一个物理内存空间，靠读写同一块内存来通信。",
            "好处是通信简单，把一个指针传过去就行。",
            "代价在互连网络：总线、交叉开关，带宽不够就成了瓶颈。",
            "核越多，抢内存越厉害，这就是多核扩展性的天花板。",
            "所以关键不在共享，在于互连能撑住多少共享。",
        ],
    },
    {
        # 收口
        "id": "s09",
        "cues": [
            "最后把三个最容易错的地方摆出来。",
            "第一，SIMD 和 SIMT：前者是同一时刻必须同一条指令，后者允许线程走不同分支。",
            "第二，物理核和逻辑核：逻辑核只是多了硬件线程上下文，执行资源没有翻倍。",
            "第三，并发和并行：交替推进叫并发，同一时刻才叫并行。",
            "判断一个架构，还是回到那两句：几条指令流，几份数据流。",
            "这一章就到这里。下一期我们接着看多核之后真正难的地方：缓存一致性。",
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
        "// AUTO-GENERATED by scripts/cpu-multicore/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cpu-multicore/generate_tts.py",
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
