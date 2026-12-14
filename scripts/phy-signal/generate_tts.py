"""
Generate TTS audio for the "物理层 · 信号" video (408 · 物理层第 1 集) via the DeepSeek TTS API.

Output:
  public/phy-signal/s00.wav ... s08.wav
  public/phy-signal/cues.json
  src/PhySignal/timings.ts

用法:
  python scripts/phy-signal/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/phy-signal/generate_tts.py --dry
  python scripts/phy-signal/generate_tts.py --force
  python scripts/phy-signal/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/physical/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "phy-signal")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "PhySignal", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《物理层 · 信号》：第 1 集，通信概念 + 编码与调制。
#   九个视图：特性 / 码元 / 速率 / 时延 / 奈氏 / 香农 / 编码 / 调制 / 收口
# 覆盖 A1~A13 + B1~B7（编号见 docs/PHY.md）。
# ==========================================================================
SCENES = [
    {
        # 总览：四类接口特性
        "id": "s00",
        "cues": [
            "先把镜头拉到最底下：物理层到底管什么。",
            "它不认帧，不认地址，眼里只有电平和光。",
            "把比特变成信号送出去，再把信号变回比特。",
            "四类接口特性在这一层定死：机械、电气、功能、过程。",
            "机械管形状：RJ45 有几个脚，怎么排。",
            "电气管电平：多高算 1，多低算 0，能传多远。",
            "功能管每个脚干什么；过程管这些信号的先后顺序。",
            "所以这一集的路线是：先量指标，再算极限，最后换波形。",
        ],
    },
    {
        # 码元、波特、比特率
        "id": "s01",
        "cues": [
            "说清楚信号，先得有尺子。",
            "四个名词：信道是路，信号是路上跑的东西。",
            "信源负责发，信宿负责收。",
            "码元是波形的一个单位，一个脉冲。",
            "一个码元能装几个比特，看它有多少种状态。",
            "振幅分四档，一档代表 00，二档 01，三档 10，四档 11。",
            "于是一个脉冲就送出去两个比特。",
            "一般地，V 种状态能装 log2 V 个比特。",
            "所以波特率数的是码元，比特率数的是比特。",
            "比特率等于波特率乘以 log2 V，这是选择题的第一步。",
        ],
    },
    {
        # 带宽、吞吐量、单位
        "id": "s02",
        "cues": [
            "带宽这个词有两个含义，千万别混。",
            "通信里带宽是频率范围，单位赫兹。",
            "计算机网络里带宽变成了速率，单位比特每秒。",
            "一百兆带宽，理论上每秒一亿比特，也就是十二点五兆字节。",
            "吞吐量是实际跑出来的速率，永远不超过带宽。",
            "带宽是车道数，吞吐量是实际车流。",
            "还有单位的坑：速率里 k 是十的三次方，不是一千零二十四。",
            "但存储容量里的 K 常常是一千零二十四，考试要看清楚问的是哪个。",
        ],
    },
    {
        # 四种时延 + 管道
        "id": "s03",
        "cues": [
            "时延分四段，计算题主要用前两段。",
            "发送时延是把比特推上链路的时间，等于数据量除以发送速率。",
            "传播时延是信号在介质里跑的时间，等于距离除以传播速度。",
            "这两个最容易混：一个看数据多长，一个看路多远。",
            "处理时延是路由器查表校验；排队时延是在队列里等。",
            "四段加起来，才是总时延。",
            "把链路想成一根管子：长度是传播时延，粗细是带宽。",
            "管子里能装多少比特，就是时延带宽积。",
            "它等于传播时延乘以带宽，也叫以比特为单位的链路长度。",
        ],
    },
    {
        # 奈奎斯特
        "id": "s04",
        "cues": [
            "接下来是两条定理，选择题的常客。",
            "第一条，奈奎斯特：理想无噪声，但带宽有限。",
            "结论是极限速率等于 2W 乘以 log2 V。",
            "2W 是什么？带宽 W 的理想低通信道，每秒最多传 2W 个码元。",
            "这就是波特率的上限，2 来自采样定理，记结论就行。",
            "每个码元带 log2 V 个比特，乘起来才是比特率。",
            "举例：带宽三千赫，四电平，2 乘 3000 乘 2，等于 12 kbps。",
            "注意它只跟带宽和电平数有关，跟噪声无关，因为它假设没有噪声。",
        ],
    },
    {
        # 香农
        "id": "s05",
        "cues": [
            "第二条，香农：有噪声，带宽也有限。",
            "结论是 C 等于 W 乘以 log2 括号一加 S 比 N。",
            "S 比 N 是信噪比，功率之比。",
            "它跟电平数无关，因为噪声限定了你能分辨几种状态。",
            "信噪比常给分贝，进公式前必须换回比值。",
            "分贝等于 10 乘以 log10 的比值。",
            "所以 10 分贝是 10 倍，20 分贝是 100 倍，30 分贝是 1000 倍。",
            "举例：带宽三千赫，30 分贝，C 约等于 3000 乘 10，约 30 kbps。",
            "两条定理怎么分工：无噪声用奈氏，有噪声用香农。",
            "两个都给了，就取小的那个。",
        ],
    },
    {
        # 五种编码
        "id": "s06",
        "cues": [
            "指标算完，回到比特怎么变成波形。",
            "编码是把数字信号换成另一种数字波形；调制是换成模拟波形。",
            "先看五种编码：归零、非归零、反向不归零、曼彻斯特、差分曼彻斯特。",
            "归零编码：高电平只占前半个周期，后半回到零。",
            "非归零编码：一个比特一整个周期保持高或低。",
            "反向不归零只看跳变：比特开始处不跳是 1，跳是 0。",
            "口诀是零变一不变。",
            "曼彻斯特：每个比特中间必跳一次，高到低是 1，低到高是 0。",
            "差分曼彻斯特：中间照跳，开始处不跳是 0，跳是 1。",
            "差分编码靠跳变不靠电平，抗干扰更强，但第一个电平要预先给定。",
            "代价是曼彻斯特的波特率翻倍，效率只有一半，换来的是自同步。",
        ],
    },
    {
        # 四种调制
        "id": "s07",
        "cues": [
            "如果介质是无线，数字信号还得搬到高频载波上，这就是调制。",
            "ASK 调幅度：有载波是 1，没有是 0。",
            "FSK 调频率：两个频率代表两个比特。",
            "PSK 调相位：相位零度和一百八十度，代表 0 和 1。",
            "QAM 同时调幅度和相位，状态数最多。",
            "十六种组合就是 16QAM，一个码元带四个比特。",
            "效率最高，也最怕噪声。",
            "一句话：ASK 看大小，FSK 看疏密，PSK 看正反，QAM 两个都看。",
        ],
    },
    {
        # 收口
        "id": "s08",
        "cues": [
            "把这一集串成三句话。",
            "第一句，量指标：码元、波特、比特率、带宽、时延。",
            "第二句，算极限：无噪声用奈氏，有噪声用香农，都给取小的。",
            "第三句，换波形：有线的五种编码，无线的四种调制。",
            "最后三个易错点。",
            "一是 2W 里的 W 是带宽不是速率，log2 V 里的 V 是电平数不是比特数。",
            "二是信噪比给的是分贝，进公式前要换回比值。",
            "三是曼彻斯特的波特率是比特率的两倍，别算反。",
            "下一集讲交换方式和物理层设备：电路、报文、分组，三种方式比时间。",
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
        "// AUTO-GENERATED by scripts/phy-signal/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/phy-signal/generate_tts.py",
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
