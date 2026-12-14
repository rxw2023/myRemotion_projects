"""
Generate TTS audio for the "物理层 · 交换" video (408 · 物理层第 2 集) via the DeepSeek TTS API.

Output:
  public/phy-switch/s00.wav ... s06.wav
  public/phy-switch/cues.json
  src/PhySwitch/timings.ts

用法:
  python scripts/phy-switch/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/phy-switch/generate_tts.py --dry
  python scripts/phy-switch/generate_tts.py --force
  python scripts/phy-switch/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/physical/switching/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "phy-switch")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "PhySwitch", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《物理层 · 交换》：第 2 集，三种交换方式 + 物理层设备。
#   七个视图：总览 / 电路 / 报文分组 / 时空图 / 算时间 / 数据报 / 设备
# 覆盖 C1~C6 + D1~D4（编号见 docs/PHY.md）。
# ==========================================================================
SCENES = [
    {
        # 总览：三种交换
        "id": "s00",
        "cues": [
            "上一集把信号讲完了，这一集看数据怎么走。",
            "从一端到另一端，中间要经过交换节点。",
            "三种方式：电路交换、报文交换、分组交换。",
            "电路交换像打电话：先拨号，建立一条专用通路。",
            "报文交换像发电报：整封信一站一站往下转。",
            "分组交换是把信拆成小包，每个包自己走。",
            "今天的互联网是分组交换，老电话网是电路交换。",
            "三种方式的差别，最后都落在时间上。",
        ],
    },
    {
        # 电路交换
        "id": "s01",
        "cues": [
            "先看电路交换，它就是打电话。",
            "三个阶段：连接建立、数据传输、连接释放。",
            "建立阶段要在路径上每一段预留资源，占住一条端到端通路。",
            "建立之后，数据连续地沿着这条通路走，中间不再选路。",
            "就算你不说话，这条通路也不能给别人用。",
            "好处是稳定、时延低，因为没人跟你抢。",
            "坏处是资源浪费，而且建立连接本身要花时间。",
            "所以它适合实时语音，不适合突发的数据。",
        ],
    },
    {
        # 报文与分组
        "id": "s02",
        "cues": [
            "报文交换不建立通路，整条报文一站一站转发。",
            "每个节点先收完整条报文，存下来，查目的地址，再往下发。",
            "所以它叫存储转发。",
            "好处是不用预约，线路可以共享，路径也能动态选。",
            "坏处是大报文要在每个节点占一大块缓存，时延也长。",
            "分组交换把报文切小：加上首部，变成一个个分组。",
            "分组小，节点收完就能立刻转发，不用等整条报文。",
            "不同分组可以走不同的路，到终点再按序号拼回去。",
            "代价是要处理丢失和乱序。",
            "记住一句：报文是完整的消息，分组是切开的片段。",
        ],
    },
    {
        # 时空图
        "id": "s03",
        "cues": [
            "把三种方式画在同一张图上，差别一眼就能看出来。",
            "横轴是距离，纵轴是时间，斜线的斜率就是传播速度。",
            "电路交换：先用一段时间建立，然后数据像水流一样连续走。",
            "报文交换：每个节点先整段收上来，再整段发下去，像楼梯。",
            "分组交换：小格子一个接一个，前后能重叠，像流水线。",
            "注意斜线段是传播时间，竖直段是传输时间。",
            "电路交换的竖直段最短，因为它不存储转发。",
            "报文交换的楼梯最宽，因为整条报文都要收完。",
            "分组交换的楼梯最密，因为格子小，可以连续发。",
        ],
    },
    {
        # 算时间
        "id": "s04",
        "cues": [
            "考试就考一件事：算总时间。",
            "电路交换：建立时间，加上数据量除以带宽。",
            "分组交换：n 个分组，每个长 L，链路带宽 B。",
            "同一条链路上，第一组到达对端，就能发第二组，这叫流水线。",
            "所以总时间约等于建立时间加传播时延，再加 n 个分组的发送时间。",
            "如果中间某条链路带宽更小，它就是瓶颈。",
            "这时候总时间要按最慢的那条链路算。",
            "传播时延按路径总长度算，跟分组大小无关。",
            "记住：发送时延看数据量，传播时延看距离。",
            "一般题目忽略处理和排队时延。",
        ],
    },
    {
        # 数据报与虚电路
        "id": "s05",
        "cues": [
            "分组交换内部还分两种：数据报和虚电路。",
            "数据报是无连接：每个分组自带完整地址，独立选路。",
            "所以可能乱序、可能丢失，可靠性交给上层。",
            "虚电路是面向连接：先建一条逻辑通路，所有分组沿同一条走。",
            "它像电路交换，但只是逻辑上的，带宽并不独占。",
            "六行对比：连接性、选路、顺序、开销、可靠性、适用场景。",
            "互联网的 IP 是数据报，ATM 是虚电路的代表。",
            "一句话：数据报自己找路，虚电路先修好路。",
        ],
    },
    {
        # 物理层设备
        "id": "s06",
        "cues": [
            "最后看物理层的设备，它们只管电信号。",
            "集线器：一个口收到，广播到所有口，不认地址。",
            "所以同一时刻只能一个人发，多个人发就撞，这是共享介质。",
            "中继器：把衰减的信号放大、整形再发出去，用来延长距离。",
            "集线器和中继器都在物理层，都不看帧，也不认 MAC。",
            "网卡在物理层和数据链路层之间：发的时候把数据变成信号，收的时候反过来。",
            "每块网卡有一个出厂烧好的 MAC 地址。",
            "介质记三种：双绞线靠绞合抗干扰，光纤靠反射、抗干扰最强，同轴有屏蔽层。",
            "物理层到这里收口：信号、交换、设备，三块底子就齐了。",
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
        "// AUTO-GENERATED by scripts/phy-switch/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/phy-switch/generate_tts.py",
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
