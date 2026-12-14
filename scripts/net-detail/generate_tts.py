"""
Generate TTS audio for the "网络层 · 路由细节" video (408 · 网络层合集第 3 集) via the DeepSeek TTS API.

Output:
  public/net-detail/s00.wav ... s06.wav
  public/net-detail/cues.json
  src/NetDetail/timings.ts

用法:
  python scripts/net-detail/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/net-detail/generate_tts.py --dry
  python scripts/net-detail/generate_tts.py --force
  python scripts/net-detail/generate_tts.py s02 s05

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

OUT_DIR = os.path.join(BASE_DIR, "public", "net-detail")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "NetDetail", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《路由细节》：网络层合集第 3 集，补上一集没展开的部分。
#   七个视图：开场 / 防环 / 分组 / 区域 / 报文 / 状态 / 收口
# 覆盖 9 个考点：F5a~F5c（RIP 防环）、F8a~F8d（OSPF 分组与区域）、F9a~F9b（BGP 报文与状态）。
# ==========================================================================
SCENES = [
    {
        # 为什么还要一集
        "id": "s00",
        "cues": [
            "上一集把三种路由协议的主线讲完了，这一集补细节。",
            "三个问题：RIP 的环怎么破？OSPF 的邻居怎么建？BGP 的会话怎么维持？",
            "先回顾一句：RIP 传距离，OSPF 传链路，BGP 传路径。",
            "但真到考场上，问的都是这些机制背后的消息和状态。",
            "这一集就三块：RIP 的三个补丁、OSPF 的五种分组和区域、BGP 的四种报文。",
            "都不难，但都是选择题的常客。",
            "先说 RIP，它最大的毛病是坏消息传得慢。",
        ],
    },
    {
        # RIP 三个补丁
        "id": "s01",
        "cues": [
            "慢的根因，是路由器会把自己学到的路由，原样告诉教它的那个人。",
            "A 从 B 学到去 X，又回头告诉 B 我能去 X，环就这么来的。",
            "第一个补丁：水平分割。",
            "从哪个接口学到的路由，就不再从那个接口发回去。",
            "A 从 B 学的，就不告诉 B，这个环当场断掉。",
            "第二个补丁更狠：毒性逆转。",
            "不是不发，而是照发，但把跳数直接写成 16。",
            "16 就是不可达，等于明确告诉对方：别从我这儿走。",
            "第三个补丁：触发更新。",
            "拓扑一变立刻发，不等那 30 秒的周期。",
            "光靠周期广播，坏消息一个周期才动一次，太慢。",
        ],
    },
    {
        # OSPF 五种分组
        "id": "s02",
        "cues": [
            "OSPF 建邻居、同步数据库，靠五种分组。",
            "第一种 Hello，发现和维持邻居，顺便选出 DR 和 BDR。",
            "默认 10 秒一次，40 秒收不到，就认为邻居死了。",
            "第二种 DD，数据库描述，先互报一个目录：我有哪些 LSA。",
            "第三种 LSR，请求：你刚才说的那几条，发给我。",
            "第四种 LSU，更新：把完整的 LSA 装进去发过来。",
            "第五种 LSAck，确认：收到了。",
            "顺序记成：先打招呼，再对目录，再补缺的，最后确认。",
            "它直接封装在 IP 里，协议号 89。",
            "组播地址 224.0.0.5，选 DR 的时候用 224.0.0.6。",
        ],
    },
    {
        # OSPF 区域
        "id": "s03",
        "cues": [
            "OSPF 能撑大网，靠的是分区。",
            "所有区域都必须连到骨干区域，编号 0。",
            "连着骨干和普通区域的这台路由器，叫 ABR，区域边界路由器。",
            "区域内部的路由器，只需要知道自己区域的拓扑。",
            "跨区域的信息，由 ABR 汇总成一条一条的汇总 LSA 发进来。",
            "所以 1 类、2 类只在区域内泛洪，3 类是 ABR 产生的汇总。",
            "好处很实在：数据库小了，泛洪范围小了，收敛也快了。",
            "记一句：区域把泛洪关在门内。",
        ],
    },
    {
        # BGP 四种报文
        "id": "s04",
        "cues": [
            "BGP 跑在 TCP 上，端口 179。",
            "它只有四种报文。",
            "Open：建会话，协商版本、AS 号、保持时间。",
            "Update：真正干活的，通告新路由，或者撤销旧路由。",
            "里面带的是网络前缀和路径属性，比如 AS 路径。",
            "Keepalive：保活，默认 60 秒一次。",
            "Notification：出错通知，发完就关会话。",
            "四种报文记成：开门、更新、保活、报错。",
            "和 OSPF 不一样，BGP 不泛洪，它是两个发言人之间的一条 TCP 会话。",
        ],
    },
    {
        # BGP 状态机
        "id": "s05",
        "cues": [
            "一条 BGP 会话从建立到可用，走六个状态。",
            "Idle：空闲，等一个启动事件。",
            "Connect：正在建 TCP 连接。",
            "Active：连不上，正在重试——注意它不是活跃，是卡住了。",
            "OpenSent：Open 报文发出去了，等对方回。",
            "OpenConfirm：双方的 Open 都对上了，等一个 Keepalive。",
            "Established：会话建立，可以交换路由了。",
            "只有最后这个状态才传路由，前面五个都在握手。",
        ],
    },
    {
        # 收口
        "id": "s06",
        "cues": [
            "三块讲完，收个口。",
            "RIP 的病在环，三个补丁分别治：水平分割断环，毒性逆转明说，触发更新提速。",
            "OSPF 的骨架是五种分组建邻居、同步数据库，再靠区域把泛洪关起来。",
            "BGP 的骨架是四种报文、六个状态，一条 TCP 会话撑到底。",
            "再记三个数字：RIP 30 秒，OSPF Hello 10 秒，BGP 保活 60 秒。",
            "还有三个封装：RIP 用 UDP 520，OSPF 直接用 IP 89，BGP 用 TCP 179。",
            "这些数字最容易出选择题。",
            "下一集回数据链路层，讲海明码和滑动窗口。",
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
        "// AUTO-GENERATED by scripts/net-detail/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/net-detail/generate_tts.py",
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
