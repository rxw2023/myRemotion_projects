"""
Generate TTS audio for "操作系统 · 内存图版"（408 · 内存管理 / 虚拟内存）via DeepSeek TTS.

Output:
  public/cp-mem/s00.wav ...
  public/cp-mem/cues.json
  src/CpMem/timings.ts

用法:
  python scripts/cp-mem/generate_tts.py
  python scripts/cp-mem/generate_tts.py --dry
  python scripts/cp-mem/generate_tts.py --force
  python scripts/cp-mem/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/memory/concepts/
  https://www.csgraduates.com/operating_system/memory/management/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-mem")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpMem", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 两页讲义：concepts 讲"怎么分"，management 讲"怎么换"。
# 前半一条演进线（连续 → 离散 → 虚拟），后半一台置换机器。
# ==========================================================================
SCENES = [
    {
        # 序
        "id": "s00",
        "cues": [
            "这一张讲内存：进程看到的地址，和真正的内存之间，隔着什么。",
            "两页讲义：一页讲怎么分，一页讲怎么换。",
            "分，是连续、离散、段页；换，是驻留集和置换算法。",
            "先看一张内存的地图。",
        ],
    },
    {
        # 内存管理做什么
        "id": "s01",
        "cues": [
            "内存里放着操作系统和所有进程，谁都不能踩到谁。",
            "所以第一件事是隔离：每个进程有自己的地址空间。",
            "第二件事是转换：程序里的地址，要变成物理地址。",
            "第三件事是保护：越界、越权，硬件要能拦住。",
            "第四件事是利用率：怎么让更多程序同时住进来。",
            "这四个目标，决定了后面所有管理方式的形状。",
            "管理方式一直在变，这四个目标没变。",
        ],
    },
    {
        # 单一连续 / 固定分区
        "id": "s02",
        "cues": [
            "最早的方式最简单：内存分成系统区和用户区。",
            "用户区只放一道程序，它独占整片空间。",
            "好处是实现简单，也没有外部碎片。",
            "坏处是一道程序等 I/O，整台机器就闲着。",
            "于是有了固定分区：开机时把用户区切成若干块。",
            "每块装一道作业，用一张分区说明表记状态。",
            "但分区大小是死的，程序大小是活的。",
            "大块装小程序就浪费，这叫内部碎片。",
        ],
    },
    {
        # 动态分区 + 外部碎片
        "id": "s03",
        "cues": [
            "动态分区不再预先切块，而是装入时按需划一块。",
            "进程走了，那块内存还回去，等待下一次分配。",
            "空闲区用空闲分区表，或者空闲链表记下来。",
            "问题是反复分配回收之后，空闲区被切得七零八落。",
            "总量够，但没有一块连续的空间够大，这就是外部碎片。",
            "比如空闲 10、20、15，申请 30，照样失败。",
            "可以紧凑：把已用的挪到一起，但代价是搬数据、改地址。",
            "根本的出路是：允许一个进程不连续地放。",
        ],
    },
    {
        # 四种适应算法
        "id": "s04",
        "cues": [
            "动态分区要为申请挑一块空闲区，挑法有四种。",
            "首次适应：从头找，第一块够大的就用。快，但低地址会碎。",
            "临近适应：从上一次分配的位置往后找，分配更均匀。",
            "最佳适应：找够用的里面最小的那块，剩得最少。",
            "但它会留下很多小到没法用的碎片。",
            "最坏适应：找最大的那块，切完剩下的还够大。",
            "代价是最大的块很快被消耗光。",
            "利用率就是申请量除以分区大小，越接近一越高。",
            "所以最佳适应选的是利用率最高，不是最好用。",
        ],
    },
    {
        # 页式
        "id": "s05",
        "cues": [
            "离散分配的第一种：页式。",
            "把虚拟地址空间切成固定大小的页，物理内存切成同样大的页框。",
            "任何一页都可以放进任何一个空闲页框。",
            "页表记着：第几页，放在第几号框。",
            "于是进程在地址上连续，在物理上可以散着放。",
            "外部碎片基本没有了，因为页框一样大，总能填。",
            "但最后一页常常填不满，这是页内碎片。",
            "页是机械切的，不反映程序的逻辑结构。",
            "这是页式的长处，也是它的短处。",
        ],
    },
    {
        # 段式
        "id": "s06",
        "cues": [
            "段式换了个角度：按程序的逻辑结构切。",
            "代码一段、数据一段、堆一段、栈一段，长度各不相同。",
            "逻辑地址是段号，加段内偏移。",
            "段表每一项记两样：段基址和段长。",
            "翻译时先查段号，再检查偏移有没有超过段长。",
            "超了就是段越界异常，这是段式的保护。",
            "合法就基址加偏移，得到物理地址。",
            "段内必须连续，所以段式还有外部碎片。",
            "但段能按逻辑单位设权限、做共享，这是页做不到的。",
        ],
    },
    {
        # 段页式
        "id": "s07",
        "cues": [
            "把两者叠起来：先分段，再对每个段分页。",
            "地址变成三段：段号、段内页号、页内偏移。",
            "段表不再给基址，而是给这一段的页表在哪。",
            "先查段表找到页表，再查页表找到页框。",
            "翻译要访问两次表，所以更慢。",
            "换来的是：逻辑上分段，物理上分页。",
            "保护和共享还在，外部碎片基本没了。",
        ],
    },
    {
        # 虚拟存储器
        "id": "s08",
        "cues": [
            "到这一步，程序还是得整个装进内存才敢跑。",
            "虚拟存储器说：不必，用到哪页调哪页。",
            "依据是局部性原理：一段时间内，程序只碰少量的页。",
            "于是地址空间可以比物理内存大，甚至大很多。",
            "页表项多一个有效位：这一页在不在内存。",
            "不在就缺页，操作系统把它从外存调进来。",
            "内存满了，就要挑一页换出去，这就是置换。",
            "所以虚拟内存等于：请求调页，加页面置换。",
        ],
    },
    {
        # 驻留集与抖动
        "id": "s09",
        "cues": [
            "一个进程此刻在内存里的那些页，叫它的驻留集。",
            "驻留集太小，刚换出的页马上又要用，缺页不断。",
            "这种来回换、几乎不干活的状态，叫抖动。",
            "驻留集太大，又会挤占别的进程。",
            "所以分配有固定和可变两种，置换有局部和全局两种。",
            "局部只在进程自己的页里挑，互不干扰。",
            "全局可以在整个内存里挑，利用率高，但会互相影响。",
        ],
    },
    {
        # 置换算法（上）
        "id": "s10",
        "cues": [
            "挑哪一页换出去，有几种经典算法。",
            "FIFO：最早进来的先出去，一个队列就够。",
            "它简单，但可能把常用的老页换掉。",
            "更怪的是 Belady 异常：框变多，缺页反而变多。",
            "OPT 看未来：换掉将来最晚才用到的那一页。",
            "它缺页最少，但没法实现，只能当标准答案。",
            "LRU 看过去：换掉最久没被访问的那一页。",
            "它用过去猜未来，效果接近 OPT。",
            "代价是要记录每一页最近一次访问的时间。",
        ],
    },
    {
        # 置换算法（下）
        "id": "s11",
        "cues": [
            "LRU 记录时间太贵，Clock 用一个访问位近似它。",
            "页框排成一个环，指针转一圈。",
            "访问位是一，说明刚用过，清零放行。",
            "访问位是零，就换掉它。",
            "改进型 Clock 再看修改位：改过的页换出要写回。",
            "所以优先换没改过的，省一次磁盘写。",
            "还有 LFU，淘汰访问次数最少的，但老页会赖着不走。",
        ],
    },
    {
        # 收口
        "id": "s12",
        "cues": [
            "一条线串起来：连续分配受碎片限制，于是离散。",
            "页式求效率，段式求逻辑，段页式两头都要。",
            "虚拟存储把外存接进来，置换算法决定换谁。",
            "所有设计都在回答同一件事：怎么用有限的内存，装下无限的地址。",
            "下一张，文件。",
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
