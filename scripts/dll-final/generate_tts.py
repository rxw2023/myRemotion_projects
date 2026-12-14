"""
Generate TTS audio for the "数据链路层 · 收口" video (408 · 数据链路层第 2 集) via the DeepSeek TTS API.

Output:
  public/dll-final/s00.wav ... s06.wav
  public/dll-final/cues.json
  src/DllFinal/timings.ts

用法:
  python scripts/dll-final/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/dll-final/generate_tts.py --dry
  python scripts/dll-final/generate_tts.py --force
  python scripts/dll-final/generate_tts.py s02 s05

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

OUT_DIR = os.path.join(BASE_DIR, "public", "dll-final")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "DllFinal", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《链路收口》：数据链路层第 2 集，接第 1 集《成帧》把剩下 34 个考点收完。
#   十一个视图：总览 / 海明 / 距离 / 停等 / 窗口 / 对比 / 复用 / 抢占 / CD / CA / 局域网
# 覆盖 C4~C7 + D1~D8 + E1~E12 + F1~F6 + G1~G4（编号见 docs/DLL.md）。
# ==========================================================================
SCENES = [
    {
        # 总览
        "id": "s00",
        "cues": [
            "上一集讲了两件事：怎么把比特流切成帧，怎么给帧加校验码。",
            "这一集把数据链路层剩下的四类问题收完。",
            "第一类，传错了还能不能救回来——纠错编码。",
            "第二类，丢了怎么办——可靠传输和滑动窗口。",
            "第三类，多台设备抢一根线怎么办——介质访问控制。",
            "第四类，真实的局域网长什么样——以太网、VLAN、交换机。",
            "四个问题，一条主线：一帧怎么安全地走完一跳。",
            "先看第一个：海明码。",
        ],
    },
    {
        # 海明码
        "id": "s01",
        "cues": [
            "奇偶校验只能检错，海明码能纠一位错。",
            "做法是在数据位之间插校验位，位置固定在 2 的幂：1、2、4、8。",
            "插几位？2 的 r 次方要大于等于 k 加 r 再加 1。",
            "k 等于 4 时取 r 等于 3，因为 8 正好够。",
            "每个校验位负责一组：p1 管 1、3、5、7 位，p2 管 2、3、6、7 位。",
            "p3 管 4、5、6、7 位。",
            "每组的校验位，等于组内其它位的异或。",
            "以 1011 为例，算出 p1 等于 0，p2 等于 1，p3 等于 0。",
            "拼起来是 0110011，一共七位。",
            "接收方重算三个校验位，对不上就说明出错了。",
        ],
    },
    {
        # 海明距离与能力
        "id": "s02",
        "cues": [
            "收到之后，怎么知道错在第几位？",
            "把三个校验位的重算结果，和收到的比，得到一个错误模式。",
            "比如 010，十进制是 2，就说明第 2 位错了。",
            "把这个位翻回来就纠好了——所以海明码只能纠一位。",
            "再看一个更一般的概念：海明距离。",
            "两个等长码字，有多少位不同，距离就是多少。",
            "一个编码集能检几位错？看最小距离：d 减一。",
            "能纠几位？d 减一再除以二，向下取整。",
        ],
    },
    {
        # ARQ 与停等
        "id": "s03",
        "cues": [
            "第二类问题：帧丢了、错了，怎么办？",
            "靠 ARQ：自动重传请求。",
            "三句话：发出去、等确认、超时就重传。",
            "注意 ACK 的编号：ACK n 表示 n 之前的都收到了，下一帧期望 n。",
            "最简单的停等：发一帧，等一个 ACK。",
            "收到才发下一帧，收不到就超时重发。",
            "接收方发现帧错了，就不回 ACK，让发送方自己超时。",
            "它简单，但链路上永远只有一个帧在飞。",
            "剩下的带宽，全空着。",
        ],
    },
    {
        # GBN 与 SR
        "id": "s04",
        "cues": [
            "想跑满带宽，就得让多个帧同时在路上，这叫连续 ARQ。",
            "GBN 用滑动窗口：窗口内的帧可以连着发。",
            "但接收窗口固定为 1，只能按序收。",
            "所以一旦丢了第 2 帧，后面到的 3、4、5 全被丢掉。",
            "超时之后，从第 2 帧开始，全部重传一遍。",
            "SR 改了这一点：接收方把乱序的帧先缓存起来。",
            "发送方只重传真正丢了的那一帧。",
            "代价是接收方要缓存，而且要逐帧确认。",
            "一句话：GBN 回退，SR 挑着补。",
        ],
    },
    {
        # 对比 / 窗口 / 利用率
        "id": "s05",
        "cues": [
            "三种协议的区别，全在两张窗口上。",
            "停等：发送窗口 1，接收窗口 1。",
            "GBN：发送窗口最多 2 的 n 次方减 1，接收窗口 1。",
            "SR：两边一样大，最多是序号空间的一半。",
            "为什么 GBN 要减一？接收窗口只有 1，序号不能绕回来和旧帧混。",
            "SR 减半，是为了让两张窗口不重叠。",
            "这两个数，选择题基本就考这一条。",
            "再看信道利用率：停等是发送时间除以发送加往返。",
            "连续 ARQ 乘上窗口能装的帧数。",
            "窗口够大，利用率就趋近于满。",
        ],
    },
    {
        # 多路复用
        "id": "s06",
        "cues": [
            "第三类问题：多台设备共用一根线。",
            "先把模型立住：一人发，全网听，只认目的地址。",
            "第一类办法不抢，而是分：信道划分。",
            "FDM 分频率，TDM 分时间，WDM 分波长。",
            "CDM 分的是码：每个站一个码片序列，彼此正交。",
            "发 1 就发原序列，发 0 就发反码。",
            "几路信号在信道里直接相加。",
            "接收方拿自己的码片做内积：得 1 是比特 1，得负 1 是比特 0。",
            "得 0 就说明这个码片不是你的，正交是前提。",
        ],
    },
    {
        # ALOHA 与 CSMA
        "id": "s07",
        "cues": [
            "第二类办法是抢：随机访问。",
            "最早的是 ALOHA：想发就发，不管别人。",
            "纯 ALOHA 的吞吐最高只有 18.4%。",
            "切成时隙再发，翻一倍，36.8%。",
            "CSMA 加了一步：发之前先听。",
            "听到忙就等，听到闲就发。",
            "听的时候有三种脾气：1-坚持、非坚持、p-坚持。",
            "1-坚持最急，一空闲立刻发，冲突最多。",
            "非坚持最佛，随机等一会儿再听，冲突最少但时延大。",
        ],
    },
    {
        # CSMA/CD
        "id": "s08",
        "cues": [
            "可听完再发，还是可能撞——因为信号要时间才能传过去。",
            "CSMA/CD 又加一步：边发边听。",
            "一旦发现冲突，立刻停发，发一个碰撞信号，然后退避重试。",
            "退避用二进制指数：第 k 次重试，从 0 到 2 的 k 次方减 1 里随机挑。",
            "k 最大到 10，窗口封顶 1023；重试 16 次还不行就报错。",
            "还有一个硬条件：发送时间要大于等于两倍的最大传播时延。",
            "为什么是两倍？最坏情况是对方在我信号到达前的一瞬间开始发。",
            "我的信号传过去一个 Tp，碰撞信号传回来又一个 Tp。",
            "所以帧不能太短，以太网定了最小值 64 字节。",
            "太短的帧，发完了都还没听到碰撞，就会误以为发成功了。",
        ],
    },
    {
        # CSMA/CA
        "id": "s09",
        "cues": [
            "无线为什么不能照搬 CD？两个原因。",
            "一是无线网卡发的时候听不见；二是有隐藏站。",
            "A 和 C 都听得见 AP，却听不见彼此，同时发就在 AP 那里撞了。",
            "所以无线改成 CA：不检测冲突，改成尽量避免。",
            "流程是：听信道、等 DIFS、随机退避、发数据、等 ACK。",
            "收不到 ACK 就当失败，扩大竞争窗口再退避。",
            "想更稳就用 RTS/CTS：先发一个短请求，对方回一个短许可。",
            "周围听到的站，按帧里的 Duration 设一个 NAV 倒计时，期间不抢。",
            "所以听到 RTS 的站，NAV 比只听到 CTS 的站多一段 SIFS 加 CTS。",
            "帧间间隔也要记：SIFS 最短，PIFS 中间，DIFS 最长。",
        ],
    },
    {
        # 局域网与设备
        "id": "s10",
        "cues": [
            "最后一类：真实的链路长什么样。",
            "以太网的帧：前导码 7 字节，SFD 1 字节，然后目的、源 MAC 各 6 字节。",
            "再加类型 2 字节，数据 46 到 1500 字节，最后 4 字节 FCS。",
            "所以最小帧 64，最大 1518——这两个数都不含前导码。",
            "介质记四个：10BASE5 粗缆、10BASE2 细缆、10BASE-T 双绞线、10BASE-FL 光纤。",
            "交换机靠转发表工作：源 MAC 学端口，目的 MAC 查端口。",
            "查到就单播，查不到就泛洪——这是二层泛洪，不是 ARP。",
            "交换方式三种：直通看前 6 字节；存储转发收完整帧再校验；碎片隔离看够 64 字节。",
            "VLAN 把一个交换机切成几个广播域，广播不串。",
            "广域网记两个：HDLC 面向比特，PPP 面向字节、能认证。",
            "这一章到这里收口，下一章讲网络层。",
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
        "// AUTO-GENERATED by scripts/dll-final/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/dll-final/generate_tts.py",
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
