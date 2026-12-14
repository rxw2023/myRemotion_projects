"""
Generate TTS audio for "操作系统 · 进程图版"（408 · 进程 / 调度 / 同步 / 死锁）via DeepSeek TTS.

Output:
  public/cp-proc/s00.wav ...
  public/cp-proc/cues.json
  src/CpProc/timings.ts

用法:
  python scripts/cp-proc/generate_tts.py
  python scripts/cp-proc/generate_tts.py --dry
  python scripts/cp-proc/generate_tts.py --force
  python scripts/cp-proc/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/process/process_thread/
  https://www.csgraduates.com/operating_system/process/scheduling/
  https://www.csgraduates.com/operating_system/process/sync/
  https://www.csgraduates.com/operating_system/process/problem/
  https://www.csgraduates.com/operating_system/process/deadlock/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-proc")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpProc", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 接上一期《三张图版》：那一期最后一句是"下一张图版，从进程开始"。
#   五张底稿：进程与线程 / 调度 / 同步 / 经典问题 / 死锁
#   每幕一幅主图，元素跟着 cue 逐个上台 —— 图是刻出来的，不是淡出来的。
# ==========================================================================
SCENES = [
    {
        # 序：从进程开始
        "id": "s00",
        "cues": [
            "上一张图版停在进程，这一张就把它刻完。",
            "五张底稿：进程与线程、调度、同步、经典问题、死锁。",
            "它们回答四个问题：谁是单位，按什么顺序，守什么规矩，付什么代价。",
            "铜版画的规矩不变：先刻线，再上墨，最后才上那一点颜色。",
        ],
    },
    {
        # 进程：程序与进程 / PCB
        "id": "s01",
        "cues": [
            "程序是静态的，躺在磁盘上，一动不动。",
            "进程是程序的一次执行，是活的，有出生，有死亡。",
            "同一个程序跑两遍，就是两个进程，各有各的地址空间。",
            "进程是资源分配的基本单位：内存、文件、权限，都记在它名下。",
            "操作系统给每个进程建一份档案，叫进程控制块，PCB。",
            "里面有标识、状态、优先级，有程序计数器和寄存器，还有资源和地址空间。",
            "进程活着，这份档案就在内存里；进程终止，档案才被删除。",
            "所以切换进程，本质是换一份档案来读写。",
            "记一句：PCB 是进程存在的唯一标志。",
        ],
    },
    {
        # 进程：fork / 僵尸孤儿 / 地址空间
        "id": "s02",
        "cues": [
            "进程是怎么来的？在 Unix 里，靠 fork 系统调用。",
            "fork 之后，父子两个进程从同一个位置往下走。",
            "但返回值不同：父进程拿到子进程的编号，子进程拿到零。",
            "它们有各自独立的地址空间，改自己的数据，不影响对方。",
            "现代系统用写时复制：先共享物理页，谁写谁复制一份。",
            "exec 不创建新进程，它把当前进程的映像整个换掉，编号还留着。",
            "子进程结束了，父进程没回收，它就成了僵尸：资源放了，档案还在。",
            "父进程先死，子进程成了孤儿，被 init 或 systemd 接管。",
            "一个进程的地址空间：代码、数据、堆往上长，栈往下长，中间是映射区。",
        ],
    },
    {
        # 状态与线程
        "id": "s03",
        "cues": [
            "进程一生有五个状态：创建、就绪、运行、阻塞、终止。",
            "就绪到运行靠调度；运行回到就绪，是时间片用完，或者被抢占。",
            "运行到阻塞，是它在等：等 I/O，等锁，等一个信号。",
            "阻塞回到就绪，是等的事到了。",
            "注意方向：阻塞不能直接变成运行，必须先回到就绪队列。",
            "这张转换图年年考，箭头一条都不能画反。",
            "那线程是什么？进程内部的一条执行流。",
            "进程管资源归谁，线程管代码由谁执行；调度器真正挑选的是线程。",
            "同一进程的线程，共享地址空间、代码、全局变量、堆和文件；各自有栈、寄存器、程序计数器。",
            "所以 PCB 一个进程一份，TCB 一个线程一份：PCB 管资源，TCB 管现场。",
        ],
    },
    {
        # 调度：指标 / 三级 / 时机与方式
        "id": "s04",
        "cues": [
            "进程那么多，CPU 只有一个，谁先上？这是调度。",
            "先记五个量：到达时间、服务时间、完成时间、周转时间、等待时间。",
            "周转等于完成减到达，也等于等待加服务。这条式子年年用。",
            "系统层面只看两个：CPU 利用率和吞吐量。",
            "调度分三级：高级从作业池挑进内存，中级在内存和磁盘之间换，初级挑谁上 CPU。",
            "初级调度最频繁，几十毫秒一次，所以它必须快。",
            "什么时候一定调度？当前进程结束，或者主动阻塞。",
            "新进程到达、时间片用完，要不要立刻切，就看是抢占还是非抢占。",
            "检验的办法很直接：新来的进程，能不能打断正在跑的那个。",
            "能打断是抢占，不能打断就是非抢占。",
        ],
    },
    {
        # 五种调度算法 + 上下文切换
        "id": "s05",
        "cues": [
            "先来先服务，按到达排队，最简单，但短作业会被长作业堵在后面。",
            "最短作业优先，谁短谁先，平均周转最好，可长作业可能一直等不到。",
            "最高响应比优先，响应比等于等待加服务，再除以服务。",
            "等得越久，响应比越大；它同时照顾了短作业和等久了的作业。",
            "优先级调度，通常值越小优先级越高，分抢占和非抢占两种。",
            "时间片轮转，队首跑一个时间片，没跑完就回到队尾。",
            "它的公平是机会公平，不是每个进程最后拿到一样多的 CPU。",
            "时间片太大，退化成先来先服务；太小，全花在切换上。",
            "多级反馈队列，高优先级队列时间片短，跑不完就降级，等 I/O 的还能升回来。",
            "切换本身也要花钱：保存现场、换页表、刷新快表，这就是上下文切换的开销。",
        ],
    },
    {
        # 同步与互斥
        "id": "s06",
        "cues": [
            "进程一并发，麻烦就来了：两个进程同时改同一个变量。",
            "一段一次只允许一个进程进入的代码，叫临界区。",
            "它保护的那块资源，叫临界资源。",
            "注意：共享资源不一定是临界资源，需要互斥访问的才是。",
            "为什么非要互斥？因为一条高级语句会拆成好几条指令，中间可能被打断。",
            "互斥并不保证你不被中断，它只保证别人进不来。",
            "实现互斥有四条路：软件算法、硬件原子指令、锁、信号量。",
            "只用一个标志变量不行：检查和修改不是一步，两边都能进去。",
            "严格轮流也不行：对方不来，你只能干等，违背了空闲让进。",
            "Peterson 算法把意愿和轮到谁合起来，但只对两个线程成立。",
        ],
    },
    {
        # 原子指令 / 同步原则 / 信号量
        "id": "s07",
        "cues": [
            "硬件给的办法是原子指令：测试并设置，还有比较并交换。",
            "测试并设置，把锁原子地置一，返回旧值；旧值是零，就说明抢到了。",
            "比较并交换，值等于期望才改，改没改成功会告诉你。",
            "用它们做出来的锁叫自旋锁：抢不到就原地打转，费 CPU，但不切换。",
            "同步有四条原则：空闲让进、忙则等待、有限等待、让权等待。",
            "信号量是一个整数，加两个原子操作：P 申请，V 释放。",
            "P 的时候，值大于零就减一进去；等于零就阻塞，排到队里。",
            "V 的时候先把值加一；原来的值是零，就唤醒一个等着的。",
            "初值决定用途：一是锁，零是前驱，n 是资源的份数。",
        ],
    },
    {
        # 经典同步问题
        "id": "s08",
        "cues": [
            "解答题其实只考一件事：把题面翻译成信号量。",
            "四步：找进程和循环，找互斥，找前驱，找资源数量。",
            "生产者消费者：缓冲区有 n 格，empty 数空位，full 数数据，mutex 守缓冲区。",
            "生产者先申请空位，再申请互斥；放完数据，先放锁，再通知有数据。",
            "消费者反过来：先申请数据，取完放锁，再通知多了一个空位。",
            "顺序不能颠倒：先资源后互斥，否则抱着锁等资源，谁都进不来。",
            "写完检查三件事：互斥是否成对，同步方向是否对，资源数是否守恒。",
            "管程把这些包起来：进管程自动加锁，出去自动放锁，等待交给条件变量。",
        ],
    },
    {
        # 死锁：四条件 / 预防 / 避免
        "id": "s09",
        "cues": [
            "最后一个问题：大家都拿着，又都在等，谁也动不了。",
            "死锁要四个条件同时成立：互斥、占有并等待、非抢占、循环等待。",
            "破坏一个就能预防：资源虚拟化破互斥，一次性申请破占有等待。",
            "允许抢占破非抢占，按编号顺序申请破循环等待。",
            "代价是资源利用率低，并发度小，还可能饿死。",
            "避免不破坏条件，它在分配之前先算一遍：分了会不会不安全。",
            "银行家算法：Available 是手头，Max 是最大需求，Allocation 是已给，Need 是还差。",
            "请求先看有没有超过 Need 和 Available，然后试分配，再找安全序列。",
            "安全序列就是一个顺序，按它能一个个跑完；找不到，就不安全。",
        ],
    },
    {
        # 检测与解除 / 收口
        "id": "s10",
        "cues": [
            "记住：不安全不等于死锁，它只是可能死锁的前兆。",
            "检测靠资源分配图：进程指向资源是请求边，资源指向进程是分配边。",
            "图里有环，就可能死锁；资源只有一个实例时，有环就是死锁。",
            "解除有三招：剥夺资源、撤销进程、回退到检查点。",
            "挑谁牺牲，看优先级、已经跑了多久、占了多少资源。",
            "这一张图版刻完：进程是单位，调度是顺序，同步是规矩，死锁是代价。",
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
        "// AUTO-GENERATED by scripts/cp-proc/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cp-proc/generate_tts.py",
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
