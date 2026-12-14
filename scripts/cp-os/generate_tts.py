"""
Generate TTS audio for "操作系统 · 三张图版"（408 · 概念 / 环境 / 结构）via DeepSeek TTS.

Output:
  public/cp-os/s00.wav ...
  public/cp-os/cues.json
  src/CpOS/timings.ts

用法:
  python scripts/cp-os/generate_tts.py
  python scripts/cp-os/generate_tts.py --dry
  python scripts/cp-os/generate_tts.py --force
  python scripts/cp-os/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/concepts/concept/
  https://www.csgraduates.com/operating_system/concepts/environment/
  https://www.csgraduates.com/operating_system/concepts/structure/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-os")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpOS", "timings.ts")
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
        # 开场：三张图版
        "id": "s00",
        "cues": [
            "这一章讲操作系统，我把它拆成三张图版。",
            "第一张，它是什么；第二张，它在什么环境里跑；第三张，它怎么搭起来。",
            "铜版画先刻后印，一刀一刀，概念也得这么刻清楚。",
        ],
    },
    {
        # 概念：一层软件 + 四个特征
        "id": "s01",
        "cues": [
            "操作系统是一层软件，替所有人管硬件。",
            "往上，它给应用程序接口；往下，它管处理器、内存和设备。",
            "中间还做一件事：把粗糙的硬件，抽象成好用的逻辑。",
            "它有四个特征，年年考：并发、共享、虚拟、异步。",
            "并发，是同一段时间里处理多个程序，宏观上同时，微观上交替。",
            "共享，是这些程序共用一份资源，有的要互斥排队，有的可以同时用。",
            "虚拟，是把一个物理的变成多个逻辑的，比如一个 CPU 变成多个虚拟处理器。",
            "异步，是程序走走停停，停在哪儿不由自己定，所以结果跟时序有关。",
            "记这四句：并发是前提，共享是条件，虚拟是手段，异步是表现。",
        ],
    },
    {
        # 概念：四代演进 + 引导
        "id": "s02",
        "cues": [
            "这四个特征不是一开始就有，是四代机器换来的。",
            "最早是手工操作，没有操作系统，人守着机器装纸带。",
            "单道批处理，作业排成一队，一次只跑一个，等 I/O 的时候 CPU 就闲着。",
            "多道批处理，内存里放好几道，一道等 I/O 就换另一道，CPU 才不空。",
            "分时系统，把时间切成片，轮流发给各个终端，每个人都觉得自己独占。",
            "实时系统必须在时限内响应，超时就是事故，所以分硬实时和软实时。",
            "还有一步容易漏：操作系统自己是怎么被引导起来的。",
            "通电、自检，BIOS 找引导扇区，引导加载器把内核搬进内存，再把控制权交出去。",
        ],
    },
    {
        # 环境：两种态 + 系统调用
        "id": "s03",
        "cues": [
            "程序跑在什么环境里？先看 CPU 的两种运行模式。",
            "内核态和用户态，本质不是操作系统的状态，是 CPU 的权限级别。",
            "Ring 0 能执行一切指令，Ring 3 只能干普通活。",
            "特权指令只在内核态：改页表、开关中断、直接碰设备端口。",
            "用户程序想干这些，只能请操作系统代劳，这就是系统调用。",
            "系统调用是唯一合法的越界：陷入内核，办完事，再返回用户态。",
            "它有开销，要保存现场、切换栈、再恢复，所以别在循环里频繁地调。",
            "一句话：用户态是外院，内核态是内殿，系统调用就是那道门。",
        ],
    },
    {
        # 环境：链接与装入
        "id": "s04",
        "cues": [
            "程序要跑起来，还得先链接，再装入。",
            "静态链接把库直接缝进可执行文件，文件大，但拷到别的机器上就能跑。",
            "动态链接只留一个地址，运行时再加载，省空间，但离不开那套库。",
            "装入有三种：绝对装入、可重定位装入、动态运行时装入。",
            "绝对装入把地址写死，只能跑在固定位置；可重定位在装入时整体挪一次。",
            "动态运行时把地址转换推到执行的那一刻，所以程序在内存里可以搬。",
            "这一节选择题就考这些辨析：谁在什么时候改地址。",
            "记住一条线：链接在前，装入在后，重定位是装入的副产品。",
        ],
    },
    {
        # 结构：分层 / 微内核 / 宏内核 / 虚拟机
        "id": "s05",
        "cues": [
            "最后一个问题：这么多功能，怎么组织起来。",
            "分层像地层，每层只跟上下打交道，改一层不惊动别层。",
            "模块化像抽屉柜，各管一摊，靠接口说话。",
            "真正决定性能和安全的是内核架构：微内核和宏内核。",
            "微内核只把最核心的留在内核态，驱动和文件系统全赶到用户态。",
            "好处是一处崩了不至于全崩，代价是消息传递多，性能差一点。",
            "宏内核反过来，全塞进一个地址空间，快，但一处出错可能全崩。",
            "Linux 是宏内核，iOS 的内核是微内核；虚拟机则是在机器里再造机器。",
        ],
    },
    {
        # 收尾
        "id": "s06",
        "cues": [
            "虚拟机监视器站在比操作系统更高的特权级，也就是 Ring 负一。",
            "它把硬件切成几份，每份都以为自己独占一台机器。",
            "三张图版刻完：概念是它是什么，环境是它在哪跑，结构是它怎么搭。",
            "下一张图版，从进程开始。",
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
        "// AUTO-GENERATED by scripts/cp-os/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cp-os/generate_tts.py",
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
