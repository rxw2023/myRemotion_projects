"""
Generate TTS audio for the "数据链路层 · 成帧" video (408 · 数据链路层第一集) via the DeepSeek TTS API.

Output:
  public/dll-frame/s00.wav ... s06.wav
  public/dll-frame/cues.json
  src/DllFrame/timings.ts

用法:
  python scripts/dll-frame/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/dll-frame/generate_tts.py --dry
  python scripts/dll-frame/generate_tts.py --force
  python scripts/dll-frame/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/datalink/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "dll-frame")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "DllFrame", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 数据链路层第一集《成帧》：同一台分析仪换成「链路」模块。
#   九个视图：栈 / 计数 / 定界 / 填充 / 违规 / 奇偶 / 除法 / 发送 / 接收
# 覆盖 8 个考点：A1 + B1~B4 + C1~C3（编号见 docs/DLL.md）。
# ==========================================================================
SCENES = [
    {
        # 数据链路层干什么，帧是什么
        "id": "s00",
        "cues": [
            "数据链路层管的是相邻两个结点之间的一段链路，不是端到端。",
            "它把网络层交下来的分组，加上帧头帧尾，封装成帧。",
            "为什么非要加头尾？因为链路上跑的是连续的比特流。",
            "接收方得知道一帧从哪开始、到哪结束，这个动作叫帧定界。",
            "除了组帧，它还要做物理寻址、差错控制、流量控制。",
            "物理寻址靠 MAC 地址，差错控制靠校验码，流量控制靠滑动窗口。",
            "这一集先讲前两件：怎么把比特流切成帧，怎么发现传错了。",
            "记住一句话：帧定界解决边界，校验码解决对错。",
        ],
    },
    {
        # 字符计数法
        "id": "s01",
        "cues": [
            "第一种办法最直接：在帧头放一个计数字段。",
            "这个字段说明：本帧一共有多少个字符。",
            "接收方先读这个数，再往后数这么多字符，一帧就切下来了。",
            "比如这里写 5，就读 5 个字符，下一帧从第 6 个开始。",
            "它不需要任何特殊字符，实现最简单。",
            "但它的毛病是致命的：计数字段一旦出错，后面全乱。",
            "本来 5 变成 7，接收方会多吃两个字符，把下一帧的头也吞进来。",
            "而且错了之后没法自己恢复，只能靠重传。",
        ],
    },
    {
        # 首尾定界字符法
        "id": "s02",
        "cues": [
            "第二种办法：用特殊字符标志开头和结尾，比如 FLAG。",
            "接收方一看到 FLAG，就知道一帧开始；再看到 FLAG，一帧结束。",
            "问题是，数据部分也可能正好出现 FLAG。",
            "这时候接收方会以为帧提前结束，边界就错了。",
            "解决办法是转义：数据里的 FLAG 前面加一个 ESC。",
            "接收方看到 ESC，就知道后面那个是数据，不是定界符。",
            "可 ESC 自己也可能出现在数据里。",
            "所以 ESC 也要转义，规则是：数据里的 ESC 再补一个 ESC。",
        ],
    },
    {
        # 零比特填充法
        "id": "s03",
        "cues": [
            "第三种是面向比特的，用 01111110 作为帧的起止标志。",
            "这个标志里有六个连续的 1。",
            "发送方只要保证：数据部分永远不出现六个连续的 1，就不会混淆。",
            "办法很简单：每出现五个连续的 1，就强行插一个 0。",
            "接收方反过来：每看到五个 1 后面跟一个 0，就把这个 0 删掉。",
            "这样无论数据是什么比特组合，都不会被误认成边界。",
            "它的好处是只靠移位和计数，硬件实现很快。",
            "这一条必考：标志是六个 1，发送方五个 1 插一个 0。",
            "顺序不能反：发送方插，接收方删。",
        ],
    },
    {
        # 违规编码法
        "id": "s04",
        "cues": [
            "第四种办法更巧妙：不去动数据，而是动编码。",
            "曼彻斯特编码里，1 是高到低，0 是低到高。",
            "也就是说，每个比特中间一定有一次跳变。",
            "那高到高、低到低这两种电平对，正常数据里根本不会出现。",
            "正好拿它们当边界：高到高表示帧开始，低到低表示帧结束。",
            "这叫违规编码法，因为它故意用了编码规则里不允许的组合。",
            "好处是没有任何额外开销，数据可以原样传。",
            "代价是它依赖具体的编码方式，换一种编码就不成立了。",
        ],
    },
    {
        # 奇偶校验
        "id": "s05",
        "cues": [
            "说完切帧，说怎么发现传错。先看最简单的：奇偶校验。",
            "在数据后面加一位校验位，让整个码字里 1 的个数满足约定。",
            "奇校验要求 1 的总数是奇数，偶校验要求是偶数。",
            "注意校验位本身不表示奇偶，它只是把总数凑成规定值。",
            "所以数据里已经有奇数个 1，奇校验就补 0；偶数个 1 才补 1。",
            "接收方收到后重数一遍，不符合约定就报错。",
            "它只能检错，不能纠错，因为不知道是哪一位错。",
            "而且只能检出奇数个比特错：两位同时错，1 的个数可能没变。",
        ],
    },
    {
        # CRC 模 2 除法
        "id": "s06",
        "cues": [
            "CRC 的核心是一个运算：模 2 除法。",
            "它和十进制长除法长得一样，只有一条区别。",
            "减法换成了按位异或，不借位。",
            "每一步只看被除数当前最高位：是 1 就异或一次除数，是 0 就跳过。",
            "异或完，整体右移一位，继续。",
            "这里除数是 110101，六位；被除数是数据后面补了五个 0。",
            "除到不能再除，剩下的那几位就是余数。",
            "余数比除数少一位，这里是五位。",
            "整个过程只有异或和移位，所以硬件实现非常快。",
            "这一步是 CRC 唯一需要动手算的地方。",
        ],
    },
    {
        # CRC 发送方
        "id": "s07",
        "cues": [
            "发送方四步。第一步，双方约定一个生成多项式。",
            "多项式写成二进制就是除数，六位，最高位和最低位必须是 1。",
            "第二步，在数据末尾补 0，补的个数是除数位数减一，这里补五个。",
            "第三步，用补好的数做模 2 除法，得到五位余数 01110。",
            "这个余数就是 CRC 校验码，也叫 FCS。",
            "第四步，把余数接在原始数据后面发出去。",
            "注意：发出去的是原始数据加余数，不是补过零的那个数。",
            "算出来的 01110 替换掉那五个 0，长度不变。",
            "所以帧的长度等于数据长度加五。",
        ],
    },
    {
        # CRC 接收方
        "id": "s08",
        "cues": [
            "接收方拿到整帧，用同一个生成多项式再做一次模 2 除法。",
            "这次不补零，因为余数已经在帧里了。",
            "余数为 0，说明这一帧没检测到错误。",
            "余数不为 0，就丢掉，等发送方重传。",
            "为什么整帧除完一定是 0？因为 CRC 就是按这个构造的。",
            "换个说法：接收方也可以只取数据部分补零重算，再和收到的余数比。",
            "两种做法等价，考试写哪种都给分。",
            "下一集讲能纠错的海明码，和会等的滑动窗口。",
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
        "// AUTO-GENERATED by scripts/dll-frame/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/dll-frame/generate_tts.py",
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
