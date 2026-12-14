"""
Generate TTS audio for "操作系统 · 三道同步题"（408 · 生产者消费者 / 读者写者 / 哲学家）via DeepSeek TTS.

Output:
  public/cp-sync/s00.wav ...
  public/cp-sync/cues.json
  src/CpSync/timings.ts

用法:
  python scripts/cp-sync/generate_tts.py
  python scripts/cp-sync/generate_tts.py --dry
  python scripts/cp-sync/generate_tts.py --force
  python scripts/cp-sync/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/process/problem/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-sync")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpSync", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 一页讲义 = 四节：设计方法 / 生产者消费者 / 读者写者 / 哲学家就餐。
# 三道题共用一套翻译手法，所以先立手法，再一题一图。
# ==========================================================================
SCENES = [
    {
        # 序：三道题
        "id": "s00",
        "cues": [
            "这一张只讲三道题：生产者消费者、读者写者、哲学家就餐。",
            "它们不是三个故事，是同一套翻译练习。",
            "把题面里的人、物、动作，翻成进程、资源、信号量。",
            "翻对了，代码几乎是抄下来的。",
        ],
    },
    {
        # 四步法与三类信号量
        "id": "s01",
        "cues": [
            "拿到题，先别写代码，先找角色。",
            "第一步，找进程和循环：谁在反复做，就写成一个循环。",
            "第二步，找互斥：几方抢同一块资源，就设一个 mutex，初值一。",
            "第三步，找前驱：一件事必须在另一件之后，就设一个同步信号量，初值零。",
            "第四步，找资源数量：缓冲区、座位、叉子，有几个就设几。",
            "初值决定用途，这是全章最值钱的一句话。",
            "互斥是一，同步是零，资源是 n，保护计数器那个也是一。",
            "写的时候记住一条：先申请资源，再申请互斥。",
            "顺序反了，就会抱着锁等资源，把整条路堵死。",
        ],
    },
    {
        # 生产者消费者
        "id": "s02",
        "cues": [
            "第一道题：一块固定大小的缓冲区，生产者在左，消费者在右。",
            "这里有两种关系同时存在：缓冲区要互斥，空位和数据要同步。",
            "所以三个信号量：empty 数空位，初值 n；full 数数据，初值零；mutex 守缓冲区，初值一。",
            "生产者先 P(empty)，有空位才往下走。",
            "再 P(mutex)，进临界区，把数据放进格子。",
            "出来先 V(mutex) 交还缓冲区，再 V(full)，告诉消费者多了一份数据。",
            "消费者完全对称：先 P(full) 等数据，进临界区取走，出来 V(mutex)、V(empty)。",
            "一个降下去，一个升起来，空位和数据永远守恒。",
            "三个信号量够用，是因为它们各记着一件事。",
        ],
    },
    {
        # 三个易错点
        "id": "s03",
        "cues": [
            "这道题丢分，几乎都丢在三个地方。",
            "第一是顺序：先 P(mutex) 再 P(empty)，生产者抱着锁等空位，消费者进不来，直接死锁。",
            "第二是范围：P 和 V 只包住真正动缓冲区的那几行。",
            "把生产数据的计算也包进去，临界区变长，并发度白丢。",
            "第三是成对：有 P 必有 V，路径上有几个出口，就要有几个 V。",
            "写完照三件事查：互斥是否成对，同步方向对不对，资源数是否守恒。",
            "方向错了最隐蔽：该 V 的地方写成 P，程序不报错，只是永远卡住。",
            "所以伪代码写完，要能在脑子里跑一遍。",
        ],
    },
    {
        # 读者写者：为什么读者能并发
        "id": "s04",
        "cues": [
            "第二道题换了关系：不是生产和消费，是读和写。",
            "读者只看不改，所以多个读者可以同时读，互不影响。",
            "写者要改，改的时候不能有别人看，也不能有别人写。",
            "于是两条要求：写者之间互斥，写者和读者之间也互斥。",
            "读者之间不互斥，这是它和生产者消费者最大的不同。",
            "三种做法从这里分叉：读者优先、写者优先、公平。",
            "差别只在一个问题上：读者和写者同时等着，先放谁进。",
            "选择题就考这个差别，以及它带来的饥饿。",
        ],
    },
    {
        # 读者优先的实现
        "id": "s05",
        "cues": [
            "读者优先只有三个变量：read_count、wrt、mutex。",
            "wrt 是那扇门，初值一，谁拿到谁能进共享区。",
            "mutex 只保护 read_count 这个计数器，初值一。",
            "读者进门先 P(mutex)，把计数加一。",
            "如果加完是一，说明我是第一个读者，由我去 P(wrt)，把门锁上。",
            "后面来的读者只加计数，不用再抢门，所以能一起读。",
            "读完再 P(mutex)，计数减一；减到零，说明我是最后一个，由我 V(wrt) 开门。",
            "写者最简单：P(wrt) 进门，写完 V(wrt)。",
            "一句话：第一个读者锁门，最后一个读者开门。",
        ],
    },
    {
        # 三种策略与饥饿
        "id": "s06",
        "cues": [
            "读者优先的问题：门一锁上，写者就得等所有读者走完。",
            "读者源源不断，写者可能一直等，这叫写者饥饿。",
            "写者优先反过来：只要有写者在等，新读者就不许进。",
            "已经在读的人可以读完，后来的人要排队，写者就能尽快拿到门。",
            "代价是读者可能被饿死。",
            "公平算法再加一个队列信号量，谁先到谁先拿号。",
            "不偏向任何一方，代价是并发度低一点。",
        ],
    },
    {
        # 哲学家就餐
        "id": "s07",
        "cues": [
            "第三道题最形象：五位哲学家围一张圆桌，两人之间一把叉子。",
            "思考不要资源，吃饭要两把：左手一把，右手一把。",
            "叉子是共享的，一次只能一个人拿。",
            "如果五个人同时拿起左边那把，会怎样？",
            "每个人都握着左叉，都在等右边那把，而右边那把正在别人手里。",
            "环闭起来了，这就是死锁的循环等待。",
            "破法很便宜：让最后一位哲学家的顺序反过来。",
            "前四位先左后右，第五位先右后左，环就断在第五个人这里。",
            "也可以用一个计数信号量限流：最多四个人同时上桌。",
        ],
    },
    {
        # 收口
        "id": "s08",
        "cues": [
            "三道题，一套手法：找角色，找互斥，找前驱，找数量。",
            "生产者消费者考同步加互斥，读者写者考读写的非对称。",
            "哲学家考的是死锁，和解法有多便宜。",
            "题目会变，翻译的手艺不变。",
            "下一张，内存。",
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
        "// AUTO-GENERATED by scripts/cp-sync/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cp-sync/generate_tts.py",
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
