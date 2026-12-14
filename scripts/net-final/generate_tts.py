"""
Generate TTS audio for the "网络层 · 收口" video (408 · 网络层串讲) via the DeepSeek TTS API.

Output:
  public/net-final/s00.wav ... s06.wav
  public/net-final/cues.json
  src/NetFinal/timings.ts

用法:
  python scripts/net-final/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/net-final/generate_tts.py --dry
  python scripts/net-final/generate_tts.py --force
  python scripts/net-final/generate_tts.py s02 s05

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

OUT_DIR = os.path.join(BASE_DIR, "public", "net-final")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "NetFinal", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《网络层 · 收口》：ICMP / DHCP / ARP / 路由算法 / SDN / 网络层设备 六页串讲。
#   十一个视图：全景 / ARP / DHCP / ICMP / 工具 / 路由表 / 转发 / RIP / OSPF / NAT / 设备
# 覆盖 37 个考点：D1~D5 + E1~E5 + F1~F15 + G1~G6 + H1~H3 + B12 + C10 + C11（编号见 docs/NET.md）。
# ==========================================================================
SCENES = [
    {
        # 全景：一条路径，两次寻址
        "id": "s00",
        "cues": [
            "前面几集把地址、首部、分片讲完了，这一集把网络层收口。",
            "先看一条完整路径：这台主机要访问另一张网里的服务器。",
            "中间要经过交换机、路由器、路由器，最后才到服务器。",
            "每一跳，源 MAC 和目的 MAC 都会换。",
            "但源 IP 和目的 IP 从头到尾不变。",
            "记住这句话：IP 定位终点，MAC 定位下一跳。",
            "剩下六件事，都是围着这条路径转的。",
        ],
    },
    {
        # ARP
        "id": "s01",
        "cues": [
            "第一件事：主机知道对方的 IP，可网卡只认 MAC。",
            "怎么把 IP 换成 MAC？靠 ARP。",
            "先广播一个请求：谁是 192.168.1.4？目的 MAC 填全 F。",
            "同网段所有主机都收到，只有 IP 对得上的那台回答。",
            "它单播回一个响应，把自己的 MAC 告诉对方。",
            "请求方把这行记进 ARP 缓存，下次直接查表。",
            "缓存有老化时间，一段时间不用就删掉。",
            "注意：ARP 只在同一网段里广播；跨网段时，问的是网关的 MAC。",
        ],
    },
    {
        # DHCP
        "id": "s02",
        "cues": [
            "第二件事：主机的 IP 从哪来？",
            "手配太麻烦，一般用 DHCP 自动分配。",
            "四个步骤，首字母凑成 DORA。",
            "客户端先广播 Discover，源地址 0.0.0.0，目的地址全 1。",
            "服务器回 Offer，给出一个可用地址、掩码、网关和租期。",
            "客户端广播 Request，说我选这一家。",
            "服务器回 ACK，地址正式生效，到期要续租。",
        ],
    },
    {
        # ICMP
        "id": "s03",
        "cues": [
            "第三件事：路上出问题了，谁告诉发送方？",
            "网络层用 ICMP 报告差错，它封装在 IP 里，但算网络层协议。",
            "差错报文五类：终点不可达、源点抑制、重定向、超时、参数错误。",
            "终点不可达还要细分：网络不可达、主机不可达、端口不可达。",
            "端口不可达，是目标主机上没有程序在听这个端口时发的。",
            "查询报文三类：回送请求与应答、时间戳、地址掩码。",
            "有几条不该发：对 ICMP 差错报文本身不再报错，只对第一个分片报错。",
            "目的地址是广播或多播时，也不发差错报文。",
        ],
    },
    {
        # ping / traceroute
        "id": "s04",
        "cues": [
            "ICMP 有两个常用工具，考试爱考原理。",
            "ping 发一个回送请求，对方回一个回送应答，算一次往返时间。",
            "发一串，收到几个就知道丢包率。",
            "traceroute 更巧：把 TTL 从 1 开始逐次加一。",
            "TTL 减到 0，那台路由器就必须回一个超时报文。",
            "于是每一跳的路由器地址，都被逼出来了。",
            "到达目标时，回的是端口不可达，探测到此结束。",
        ],
    },
    {
        # 路由表 + 最长前缀
        "id": "s05",
        "cues": [
            "第四件事：路由器凭什么知道往哪转？凭路由表。",
            "一行五项：目的网络、子网掩码、下一跳、接口、度量。",
            "收到包，拿目的 IP 去和每一行比前缀。",
            "可能同时命中好几行，选前缀最长的那条。",
            "前缀越长，覆盖范围越小，路由越具体。",
            "这里三条都命中：24 位、16 位、0 位，选 24 位那条。",
            "全都不命中，才走默认路由 0.0.0.0 斜杠 0。",
            "默认路由是兜底，不是一条真正的路由。",
        ],
    },
    {
        # 转发
        "id": "s06",
        "cues": [
            "转发的过程五步，考大题常让你写。",
            "先取目的 IP，查表做最长前缀匹配。",
            "命中就定下出接口和下一跳，没命中再看默认路由。",
            "然后 TTL 减一，减到 0 就丢弃，回一个 ICMP 超时。",
            "必要时分片，或者做 NAT 改写地址。",
            "最后重新算首部校验和，从出接口发出去。",
            "所以路由器改的是 TTL、校验和，必要时改地址和分片字段；目的 IP 本身一般不动。",
        ],
    },
    {
        # RIP
        "id": "s07",
        "cues": [
            "第五件事：路由表怎么来的？两种办法，静态和动态。",
            "动态靠路由协议。先分自治系统：内部用 IGP，之间用 EGP。",
            "RIP 是最老的距离向量协议，只看跳数。",
            "每隔 30 秒，把自己的整张表广播给邻居。",
            "邻居收到，每条距离加一，比自己的短就替换。",
            "最大跳数 15，16 就当不可达。",
            "它的死穴是坏消息传得慢。",
            "一条链路断了，邻居还信着旧表，跳数一跳一跳往上加，加到 16 才停。",
            "原因是它只看邻居说能到，不检查这条路是不是绕回自己。",
        ],
    },
    {
        # OSPF / BGP
        "id": "s08",
        "cues": [
            "OSPF 换了思路：每台路由器把本地链路状态泛洪出去。",
            "所有人拼出同一张全网拓扑，存进链路状态数据库。",
            "然后各自跑 Dijkstra，算自己到各网点的最短路径。",
            "它有全局视图，收敛快，适合大网。",
            "BGP 管的是自治系统之间，用路径向量。",
            "每个 AS 派一个发言人，用 TCP 建会话，交换的是到某个网段的整条 AS 路径。",
            "选路不看跳数，看策略。",
            "三者记一句：RIP 传距离，OSPF 传链路，BGP 传路径。",
            "封装也顺手记：RIP 用 UDP，OSPF 直接进 IP，BGP 用 TCP。",
        ],
    },
    {
        # NAT
        "id": "s09",
        "cues": [
            "第六件事：内网地址怎么访问公网？靠 NAT。",
            "私有地址三段：10 打头、172.16 到 172.31、192.168 打头。",
            "这些地址在公网上不出现，出了边界就得换。",
            "NAT 路由器维护一张表：私网 IP 加端口，对应公网 IP 加端口。",
            "出站时改写源地址和源端口，这叫 SNAT。",
            "回来的包，按表把目的地址改回私网，这叫 DNAT。",
            "一条表项就是一个会话，超时或者被占满就删。",
            "所以一个公网 IP，能撑起一整个局域网。",
        ],
    },
    {
        # 设备 / SDN / 扩展
        "id": "s10",
        "cues": [
            "最后说设备和新架构。",
            "路由器内部四块：输入端口、交换结构、输出端口、路由引擎。",
            "端口负责查表转发，引擎负责跑协议算表，两条腿分开跑。",
            "点对点链路常用 30 位掩码，正好两个可用地址。",
            "SDN 把控制平面从设备里抽出来，放到集中的控制器上。",
            "控制器往下用南向接口，典型是 OpenFlow；往上用北向接口，给应用调。",
            "下发的规则叫流表：匹配字段、优先级、计数器、动作。",
            "再补三条概念：IPv6 把地址扩到 128 位，首部简化成 40 字节。",
            "组播用 D 类地址，靠 IGMP 管成员；移动 IP 给离开家乡的主机一个临时地址。",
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
        "// AUTO-GENERATED by scripts/net-final/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/net-final/generate_tts.py",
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
