"""
Generate TTS audio for the "Bus Lab" video (408 · 总线) via the DeepSeek TTS API.

管线与 scripts/cpu-multicore/generate_tts.py 一致：一句一请求，时长即字幕时间轴。
句间补 140ms 静音。

Output:
  public/bus-lab/s00.wav ... s06.wav
  public/bus-lab/cues.json
  src/BusLab/timings.ts

用法:
  python scripts/bus-lab/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/bus-lab/generate_tts.py --dry       # 不联网，按字数估时长
  python scripts/bus-lab/generate_tts.py --force
  python scripts/bus-lab/generate_tts.py s03 s05

Source material:
  https://www.csgraduates.com/constitution_principle/bus/bus/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "bus-lab")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "BusLab", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 全片的"产品"是 BusLab —— 一台虚构但自洽的总线分析仪，一镜到底录它。
# 七幕 = 同一个软件的七个视图，切视图就是切章节：
#   s01 三条线 · s02 拓扑 · s03 事务 · s04 定时 · s05 指标
# ==========================================================================
SCENES = [
    {
        # 冷开场：空状态，线仔从标题里钻出来
        "id": "s00",
        "cues": [
            "这一期讲总线。",
            "先问一句：CPU 和内存之间，到底靠什么说话。",
            "打开这台机器上的总线分析仪，你会看到一张实时接线图。",
            "总线不是一根线，是一组信号线，分别走地址、数据和控制。",
            "我是鲸鱼娘，这台分析仪归我管，接下来的五分钟，每次传输我都拆给你看。",
            "先给结论：总线的所有问题，都是多宽、多快、谁先上。",
        ],
    },
    {
        # 三条线
        "id": "s01",
        "cues": [
            "先看最上面这条，数据总线，负责搬东西。",
            "它的根数就是总线宽度，三十二根，一次搬三十二位，四个字节。",
            "中间是地址总线，负责报门牌号，这次访问的是哪个单元。",
            "地址线是单向的，只能由主设备发出去；数据线是双向的。",
            "地址线有 n 根，就能编出 2 的 n 次方个地址，这叫寻址空间。",
            "所以二十根地址线是一兆，三十二根就是四吉。",
            "最下面是控制总线，走的是命令和状态：读、写、中断、时钟、复位。",
            "三条合起来才叫系统总线。有些机器为了省钱，让地址和数据复用同一组线，代价是一次只能走一样。",
        ],
    },
    {
        # 拓扑：单总线 → 多总线 → 分层
        "id": "s02",
        "cues": [
            "把视角拉远，看看这些线在机器里怎么连。",
            "最简单的是单总线，所有设备挂在同一条线上。",
            "便宜，但同一时刻只允许一对设备通话。",
            "CPU 正在和内存搬数据，显卡就只能排队，这就是带宽瓶颈。",
            "于是拆成多条：CPU 和内存之间走一条高速的，叫 CPU 主存总线。",
            "慢设备挂在另一条上，中间用桥接器连接，这就是多总线结构。",
            "今天的机器分得更细：内存直连 CPU，显卡走 PCIe，USB 和硬盘交给芯片组。",
            "规律只有一句：越快的东西，离 CPU 越近，中间过的桥越少。",
        ],
    },
    {
        # 总线事务四拍
        "id": "s03",
        "cues": [
            "现在把镜头推到一次完整的传输上，考试叫它总线事务。",
            "发起的一方叫主设备，被访问的一方叫从设备。",
            "第一拍申请：主设备先要总线的使用权。",
            "如果几个设备同时要，就要由仲裁器决定谁先上。",
            "第二拍寻址：把地址放到地址线上，选中目标。",
            "第三拍传输：发出读或写命令，数据在这一拍真正流动。",
            "第四拍结束：撤销信号，释放总线，这一轮就完了。",
            "这四拍加起来的时间，就是总线周期，一般等于几个时钟周期。",
            "别混：事务说的是这个过程，周期说的是这段时间。",
        ],
    },
    {
        # 同步 / 异步定时
        "id": "s04",
        "cues": [
            "下一个问题：这四拍里，每一拍该持续多久。",
            "同步定时最省事，所有设备共用一个时钟，一拍一个节拍。",
            "地址在第一个上升沿发出，数据在第三个上升沿必须就位。",
            "可要是从设备慢，等不到数据，只能插入等待周期。",
            "等待周期一插，整条总线都跟着慢下来。",
            "所以同步适合短总线，适合速度相近的设备。",
            "异步定时不用统一时钟，改用握手：我发请求，你回回答。",
            "谁快谁慢都能配合，代价是每次传输多出两组握手信号。",
            "握手怎么撤销还分三种：不互锁、半互锁、全互锁，全互锁最可靠，也最慢。",
            "一句话记住：同步看时钟，异步看握手。",
        ],
    },
    {
        # 突发 + 带宽
        "id": "s05",
        "cues": [
            "最后是两个最爱考的数字：突发传输和总线带宽。",
            "普通传输，每搬一个字都要重新报一次地址，开销很大。",
            "突发传输只报一次地址，后面连续搬，地址自动加一。",
            "这就是一次寻址、多次传输，缓存行填充和 DMA 都靠它。",
            "带宽等于总线宽度乘工作频率，再除以八换成字节。",
            "三十二位宽，工作频率二百兆，就是每秒八百兆字节。",
            "如果时钟一百兆，但一个周期传两次，工作频率就是二百兆，别拿时钟频率去乘。",
            "还有一组别混：加宽、提频、用突发，提高的是传输率；地址复用和分离式事务提高的是利用率。",
        ],
    },
    {
        # 收口
        "id": "s06",
        "cues": [
            "最后把这章的四个坑摆出来。",
            "一，串行还是并行：现代高速外部总线几乎都是串行，PCIe、USB、SATA 都算。",
            "二，地址线定容量：n 根地址线，二的 n 次方个编址单元。",
            "三，带宽公式：宽度乘工作频率除以八，别把时钟频率当成工作频率。",
            "四，事务和周期：一个是过程，一个是时间。",
            "以后遇到任何一道总线题，先问三句：多宽、多快、谁先上。",
            "这一章就到这里，下一期看总线上的另一个角色：中断。",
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
        "// AUTO-GENERATED by scripts/bus-lab/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/bus-lab/generate_tts.py",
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
