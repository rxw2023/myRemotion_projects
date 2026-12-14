"""
Generate TTS audio for the "计算机网络概述" video (408 · 体系结构一集) via the DeepSeek TTS API.

Output:
  public/net-stack/s00.wav ... s09.wav
  public/net-stack/cues.json
  src/NetStack/timings.ts

用法:
  python scripts/net-stack/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/net-stack/generate_tts.py --dry
  python scripts/net-stack/generate_tts.py --force
  python scripts/net-stack/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/overall/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "net-stack")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "NetStack", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《计算机网络概述》：分层 + 设备 + 协议，三页压成一集。
#   十个视图：总览 / 七层 / 功能 / 端点 / 模型 / PDU / 两域 / 设备 / 协议 / 收口
# 覆盖 A1~A5 + B1~B2 + C1~C4 + D1~D5（编号见 docs/OVERVIEW.md）。
# ==========================================================================
SCENES = [
    {
        # 总览：三件事
        "id": "s00",
        "cues": [
            "前面几章按层往下讲，这一集把整个网络的骨架搭起来。",
            "就三件事：怎么分层、每层有什么设备、每层跑什么协议。",
            "分层是为了分而治之：一层只管一件事，上下靠接口说话。",
            "最有名的分层是 OSI 的七层模型，考了十年还在考。",
            "设备的层次判据只有一条：它看得懂什么。",
            "协议是一层内部的约定：语法、语义、时序。",
            "这三样凑齐，才是一个能跑起来的网络。",
            "先看分层。",
        ],
    },
    {
        # 七层
        "id": "s01",
        "cues": [
            "OSI 七层，自下而上：物理、数据链路、网络、传输、会话、表示、应用。",
            "口诀是物链网输会示用。",
            "底下三层叫通信子网，负责把数据送过去。",
            "上面三层叫资源子网，负责处理数据。",
            "传输层夹在中间，承上启下。",
            "物理层传比特，数据链路层传帧，网络层传数据报。",
            "传输层传的是报文段，它管的是两个进程之间。",
            "会话层建会话、设检查点；表示层管编码、压缩、加密。",
            "应用层最杂，协议最多。",
        ],
    },
    {
        # 每层功能
        "id": "s02",
        "cues": [
            "每一层的功能，用一句话记住。",
            "物理层：在介质上透明地传比特流，定接口、电压、线缆标准。",
            "数据链路层：把可能出错的物理连接改造成可靠的链路，负责组帧、寻址、差错控制。",
            "网络层：做路由选择，把分组从源送到目的，还要控制流量。",
            "传输层：进程到进程的可靠传输、流量控制、差错控制、服务质量。",
            "会话层：建立、管理、终止会话，断点续传靠它的检查点。",
            "表示层：统一编码表示，做压缩和加解密。",
            "应用层：直接面向用户，协议最多也最杂。",
        ],
    },
    {
        # 点到点 vs 端到端
        "id": "s03",
        "cues": [
            "这里有一个常考的区别：点到点和端到端。",
            "点到点是主机到主机，相邻节点之间的一段链路。",
            "端到端是两台主机里的两个进程之间。",
            "数据链路层是点到点，它只管相邻两台设备。",
            "传输层是端到端，它管的是进程。",
            "只有传输层及以上，才能叫端到端。",
            "这句话能解掉好几道判断题。",
        ],
    },
    {
        # 三张模型
        "id": "s04",
        "cues": [
            "OSI 是七层，但真正跑起来的是 TCP/IP。",
            "TCP/IP 只有四层：网络接口层、网际层、传输层、应用层。",
            "网络接口层，把物理层和数据链路层合成一层。",
            "应用层，把会话、表示、应用合成一层。",
            "所以两者的差别只在最上面和最下面。",
            "书上折中一下，取五层：物理、链路、网络、传输、应用。",
            "七层是考试用的，四层是工程用的，五层是学习用的。",
            "选择题常问：TCP/IP 的网际层对应 OSI 的哪一层，答案是网络层。",
        ],
    },
    {
        # PDU 与封装
        "id": "s05",
        "cues": [
            "每一层的数据都有自己的名字，叫协议数据单元 PDU。",
            "应用层、表示层、会话层，都叫数据。",
            "传输层叫报文段，用 UDP 时叫用户数据报。",
            "网络层叫分组，也叫数据包、IP 报文。",
            "链路层叫帧，物理层叫比特。",
            "往下走一层，就加一个首部，这叫封装。",
            "到了接收方，再一层层剥掉，叫解封装。",
            "英文名要记：segment、packet、frame、bit。",
        ],
    },
    {
        # 冲突域与广播域
        "id": "s06",
        "cues": [
            "再看设备。设备的层次，就看它能不能划出边界。",
            "冲突域：同时发就可能撞车的那个范围。",
            "集线器把所有口放在同一个冲突域里，所以不能隔离。",
            "交换机的每个口是独立的冲突域，所以能隔离。",
            "广播域：一个广播能传到的范围。",
            "交换机不拦广播，广播会发到除来源以外的所有口。",
            "路由器拦广播，每个接口一个广播域。",
            "所以：交换机隔冲突域，路由器隔广播域。",
            "这两句话能解一半的设备选择题。",
        ],
    },
    {
        # 设备表
        "id": "s07",
        "cues": [
            "把五个设备排成一张表。",
            "中继器和集线器在物理层，两个域都不隔离。",
            "网桥和交换机在数据链路层，隔离冲突域，不隔离广播域。",
            "路由器在网络层，两个都隔离。",
            "网桥和交换机的区别：交换机是多端口的网桥。",
            "判据还是那条：看不看得懂帧、看不看得懂 IP。",
            "看不懂帧的，两个域都拦不住。",
            "看得懂 IP 的，才拦得住广播。",
        ],
    },
    {
        # 协议
        "id": "s08",
        "cues": [
            "最后讲协议。协议有三要素：语法、语义、时序。",
            "语法管格式，语义管含义，时序管先后。",
            "应用层记六个：HTTP 八十，HTTPS 四百四十三。",
            "FTP 二十和二十一，SMTP 二十五，POP3 一百一十。",
            "DNS 五十三，多数用 UDP，区域传输才用 TCP。",
            "DHCP 六十七和六十八，用 UDP。",
            "传输层就两个：TCP 可靠、面向连接，UDP 快但不保证。",
            "网络层：IP 不可靠无连接，ICMP 负责报错和诊断。",
            "路由协议里 RIP 和 OSPF 管内，BGP 管外；NAT 做地址转换。",
            "链路层：ARP 把 IP 解成 MAC，PPP 点对点，HDLC 面向比特。",
        ],
    },
    {
        # 收口
        "id": "s09",
        "cues": [
            "这一集串成四句话。",
            "分层：七层、四层、五层，合并关系别记反。",
            "数据：每层都有 PDU，往下加首部叫封装。",
            "设备：看得懂什么，决定它拦得住什么。",
            "协议：语法语义时序，各层各有各的一套。",
            "这一章是全书的地图，后面每一章都是把它拆开细讲。",
            "物理层、链路层、网络层已经讲完，剩下传输层和应用层。",
            "下一集从传输层开始。",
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
        "// AUTO-GENERATED by scripts/net-stack/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/net-stack/generate_tts.py",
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
