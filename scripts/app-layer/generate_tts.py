"""
Generate TTS audio for the "应用层" video (408 · 应用层一集) via the DeepSeek TTS API.

Output:
  public/app-layer/s00.wav ... s10.wav
  public/app-layer/cues.json
  src/AppLayer/timings.ts

用法:
  python scripts/app-layer/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/app-layer/generate_tts.py --dry
  python scripts/app-layer/generate_tts.py --force
  python scripts/app-layer/generate_tts.py s02 s05

Source material:
  https://www.csgraduates.com/computer_network/application/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "app-layer")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "AppLayer", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~25 字）
#
# 《应用层》：模型 / DNS / FTP / 邮件 / 万维网，五页压成一集。
#   十一个视图：总览 / C-S / DNS / 解析 / 缓存 / FTP / 邮件 / 格式 / HTTP / 连接 / Cookie
# 覆盖 A1~A2 + B1~B4 + C1~C3 + D1~D4 + E1~E6（编号见 docs/APP.md）。
# ==========================================================================
SCENES = [
    {
        # 总览
        "id": "s00",
        "cues": [
            "物理层送比特、链路层送帧、网络层送分组，到了应用层，终于轮到用。",
            "这一层最杂：协议最多，每种应用都有自己的规矩。",
            "按四块讲：应用模型、域名、三个经典应用、万维网。",
            "应用模型就两种：C/S 和 P2P。",
            "域名靠 DNS，把好记的名字换成 IP。",
            "三个经典应用：文件传输、电子邮件、万维网。",
            "其中万维网的 HTTP 考得最多。",
            "先看模型。",
        ],
    },
    {
        # C/S 与 P2P
        "id": "s01",
        "cues": [
            "C/S 模型是中心化的：客户端请求，服务器响应。",
            "客户端主动发起，服务器被动应答。",
            "好处是集中管理、稳定；坏处是服务器既是瓶颈，也是单点。",
            "典型例子：浏览器访问网站、邮件客户端收发邮件。",
            "P2P 没有中心：每个节点既是客户端，又是服务器。",
            "大家直接互联、共享资源，下的人越多反而越快。",
            "好处是可扩展、去中心化；坏处是难管理、安全难控。",
            "典型例子：BitTorrent、Skype、区块链。",
            "一句话：C/S 靠中心，P2P 靠人多。",
        ],
    },
    {
        # 域名空间与四类服务器
        "id": "s02",
        "cues": [
            "人记不住 IP，所以要有域名。",
            "域名是层次结构，从右往左越来越具体。",
            "com 是顶级域，example.com 是二级域，www 是子域。",
            "管理也是分层的：每个区域只管自己那一段。",
            "域名服务器分四类，从高到低说。",
            "根域名服务器不直接回答，只告诉你该去问哪个顶级域服务器。",
            "顶级域名服务器管 com、org 这些，告诉你权威服务器在哪。",
            "权威域名服务器才真正存着这个域名的记录，只有它能给准确答案。",
            "本地域名服务器离你最近，每个 ISP 或学校都有一个。",
            "你自己从不去问根服务器，都是本地 DNS 替你跑腿。",
        ],
    },
    {
        # 递归 vs 迭代
        "id": "s03",
        "cues": [
            "解析方式有两种，区别只在于谁替谁跑腿。",
            "递归查询：我只问一次，剩下的你替我搞定。",
            "迭代查询：你给我一个线索，我自己接着往下问。",
            "实际的做法是：主机到本地 DNS 用递归，本地 DNS 到上面各级用迭代。",
            "所以本地 DNS 先问根，根说去问 com。",
            "再问 com，com 说去问 example 的权威服务器。",
            "最后问到权威，拿到 IP，再回给主机。",
            "为什么不全用递归？因为那样根服务器会被累死。",
            "这个负载问题就是选择题的考点。",
        ],
    },
    {
        # DNS 缓存
        "id": "s04",
        "cues": [
            "每次都跑一遍太慢，所以有缓存。",
            "浏览器、操作系统、本地 DNS，都会存一份结果。",
            "每条记录带一个 TTL，单位是秒。",
            "TTL 三千六，说明这条能存一小时。",
            "这期间再查同一个名字，直接给，不用出门。",
            "过期就丢掉，下次重新走完整流程。",
            "所以域名换了 IP，生效要等 TTL 到。",
        ],
    },
    {
        # FTP
        "id": "s05",
        "cues": [
            "FTP 有个特别之处：它用两条 TCP 连接。",
            "控制连接先建，端口二十一，一直开着，传命令和响应。",
            "数据连接按需建，传文件内容或目录列表。",
            "谁先发起数据连接，分成主动和被动两种模式。",
            "主动模式：客户端开端口，服务器连过来。",
            "被动模式：服务器开端口，客户端连过去，客户端在防火墙后面就用它。",
            "传输模式也有两种：ASCII 适合文本，会自动转换换行符。",
            "二进制适合图片和压缩包，逐字节搬，不能转。",
            "传错了格式文件就坏，这是常考的坑。",
        ],
    },
    {
        # 邮件三件套
        "id": "s06",
        "cues": [
            "电子邮件系统由三部分组成：用户代理、邮件服务器、邮件协议。",
            "用户代理就是你用的邮箱客户端，负责写、看、存。",
            "邮件服务器负责收下、存着、转发出去。",
            "发信用 SMTP，端口二十五。",
            "收信用 POP3，端口一百一，加密的是九百九十五。",
            "SMTP 是推：服务器主动把信推给对方。",
            "POP3 是拉：你想要了，才去服务器把信拉下来。",
            "这个推和拉是选择题的高频点。",
            "记住：发推收拉。",
        ],
    },
    {
        # 邮件格式与 MIME
        "id": "s07",
        "cues": [
            "一封邮件分信封和内容，内容又分首部和主体。",
            "首部是关键字冒号值：To 必有，From 必有，Subject 可选。",
            "首部和主体之间空一行。",
            "早期的邮件只能传 ASCII 纯文本。",
            "MIME 就是为了解决这个，它扩展了三样能力。",
            "第一，支持非 ASCII 字符，中文能发了。",
            "第二，支持多媒体，图片音频视频都能当附件。",
            "第三，支持多部分，正文和附件能装在同一封信里。",
        ],
    },
    {
        # HTTP 基础
        "id": "s08",
        "cues": [
            "万维网三件套：URL 定位资源，HTTP 传，HTML 描述。",
            "HTTP 是基于 TCP 的应用层协议，请求响应式。",
            "它最大的特点是：无状态。",
            "每个请求都是独立的，服务器不记得你上一次来过。",
            "想记住，就得靠 Cookie 和 Session 来补。",
            "方法记五个：GET 取、POST 交、PUT 改、DELETE 删、HEAD 只要头。",
            "状态码记三个：两百成功、四零四找不到、五百服务器内部错。",
            "首部字段是元数据，比如 Content-Type、User-Agent。",
            "消息体才是真正要传的数据。",
        ],
    },
    {
        # 长短连接与流水线
        "id": "s09",
        "cues": [
            "HTTP 还分长连接和短连接。",
            "短连接：一次请求一个 TCP 连接，用完就关。",
            "长连接：一个 TCP 连接上跑多个请求。",
            "一点零默认短，要长连接得写 Connection keep-alive。",
            "一点一默认长，要关得写 Connection close。",
            "还有一个维度：流水线。",
            "非流水线：收到上一个响应，才能发下一个。",
            "流水线：不等响应，连着发。",
            "但一点一的流水线有队头阻塞，用得不多；二点零才真正解决。",
        ],
    },
    {
        # Cookie 与收口
        "id": "s10",
        "cues": [
            "Cookie 就是给 HTTP 无状态打的补丁。",
            "服务器在响应里加 Set-Cookie，把这个值塞给浏览器。",
            "浏览器存下来，下次请求同一个站，自动放进 Cookie 首部。",
            "于是服务器就认得你了。",
            "把应用层收一下：两个模型，四个协议。",
            "模型是 C/S 和 P2P。",
            "域名记三点：四类服务器、递归迭代、缓存 TTL。",
            "应用记三条：FTP 两条连接、邮件推和拉、HTTP 无状态。",
            "到这里，五层全部讲完了。",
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
        "// AUTO-GENERATED by scripts/app-layer/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/app-layer/generate_tts.py",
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
