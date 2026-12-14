"""
Generate TTS audio for "操作系统 · 文件图版"（408 · 文件 / 目录 / 文件系统）via DeepSeek TTS.

Output:
  public/cp-fs/s00.wav ...
  public/cp-fs/cues.json
  src/CpFs/timings.ts

用法:
  python scripts/cp-fs/generate_tts.py
  python scripts/cp-fs/generate_tts.py --dry
  python scripts/cp-fs/generate_tts.py --force
  python scripts/cp-fs/generate_tts.py s01 s03

Source material:
  https://www.csgraduates.com/operating_system/files/file/
  https://www.csgraduates.com/operating_system/files/dir/
  https://www.csgraduates.com/operating_system/files/file_system/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cp-fs")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpFs", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 两页讲义：concepts 讲"怎么分"，management 讲"怎么换"。
# 前半一条演进线（连续 → 离散 → 虚拟），后半一台置换机器。
# ==========================================================================
# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~24 字）
#
# 三页讲义：file 讲怎么记与怎么存 / dir 讲名字怎么管 / file_system 讲整盘怎么铺。
# 主线是一条路径：目录项 → inode → 数据块；后半从文件摊到盘上。
# ==========================================================================
SCENES = [
    {
        # 序
        "id": "s00",
        "cues": [
            "这一张讲文件。操作系统怎么把一盘散块，变成一棵按名字就能找的树。",
            "三页讲义：文件、目录、文件系统。",
            "文件讲一块数据怎么记、怎么存；目录讲名字怎么管；文件系统讲整盘怎么铺开。",
        ],
    },
    {
        # 一条路径
        "id": "s01",
        "cues": [
            "先看一个动作：打开 home 里 alice 目录下的 a.txt，内核做了什么？",
            "这背后有三层：目录项、inode、数据块。",
            "目录项只有两样东西：一个名字，一个 inode 号。",
            "inode 存这个文件的元信息，和数据块的位置。",
            "数据块里才是真正的内容。",
            "名字在目录里，内容在块里，中间靠 inode 接上。",
            "所以改文件名，内容一个字节都不动。",
        ],
    },
    {
        # inode
        "id": "s02",
        "cues": [
            "先看中间这层：inode，索引节点。",
            "它记类型、权限、所有者、大小、时间戳，还有链接计数。",
            "最后一栏是数据块指针：直接块、一级、二级、三级间接。",
            "但它刻意不记两样：文件名，和文件内容。",
            "因为名字属于目录，不属于文件；一个文件可以有多个名字。",
            "内容留在数据块里，inode 只负责指出在哪几块。",
            "inode 自己住在 inode 表里，靠编号索引，全盘唯一。",
        ],
    },
    {
        # 三张表
        "id": "s03",
        "cues": [
            "进程要读写文件，内核得替它记住三张表。",
            "第一张是进程的文件描述符表，fd 就是三、四这样的小整数。",
            "它只做一件事：把 fd 映射到系统打开文件表的某一项。",
            "第二张是系统打开文件表，全系统只有一张，记偏移量、打开模式和引用计数。",
            "第三张是 inode 表，记元信息和数据块地址。",
            "两次打开同一个文件，会有两条系统表项，但只有一个 inode。",
            "于是两个进程各有各的偏移量，互不干扰。",
            "而 dup 只复制 fd，两个 fd 共用一条系统表项，偏移量一起走。",
        ],
    },
    {
        # 系统调用
        "id": "s04",
        "cues": [
            "五个调用撑起一切皆文件：open、close、read、write、lseek。",
            "open 先查存在、查权限，再建一个 fd。",
            "第一次打开时，还要把 inode 从外存读进内存。",
            "close 反过来：删 fd、减计数，计数到零才释放 inode。",
            "read 把数据从内核搬到用户缓冲区，write 反着来，偏移量自动推进。",
            "write 一般不直接落盘，先写进页缓存，攒够了再一起刷，这叫延迟写。",
            "代价是断电会丢，要紧的数据得显式同步。",
            "read 则相反，顺着顺序读提前把后面几页调进来，这叫预读。",
        ],
    },
    {
        # 逻辑结构
        "id": "s05",
        "cues": [
            "讲完怎么记，讲怎么摆。",
            "逻辑结构是用户看见的摆法，只有两种。",
            "顺序文件：记录一条接一条，找第五条得先过前四条。",
            "随机文件：按关键字排，能直接算出位置跳过去。",
            "一个适合批量扫，一个适合点查，但真正的性能在下一层。",
        ],
    },
    {
        # 物理结构（上）
        "id": "s06",
        "cues": [
            "物理结构问的是：这些块，在磁盘上到底放哪。",
            "连续分配最直白：占一段连着的块，目录里只记起始块和块数。",
            "顺序读飞快，磁头几乎不用跳；但文件一长就得挪窝。",
            "链式分配反过来：块可以散在任意位置，每块末尾存下一块的块号。",
            "空间不浪费，但想读最后一块，得把前面全走一遍。",
            "改进的办法是把链接抽出来，集中放进一张表，这就是 FAT。",
            "表常驻内存，顺着表跳，不用每跳一次读一次盘。",
            "代价是盘越大，这张表越大。",
        ],
    },
    {
        # 物理结构（下）
        "id": "s07",
        "cues": [
            "索引分配把块号集中到一个专门的块里，叫索引块。",
            "读文件先读索引块，拿到全部块号，再去取数据。",
            "举个数：文件四兆，块四 K，块号四字节。",
            "一共一千个块，一个索引块正好装得下一千个块号。",
            "文件再大就多级：索引块里放索引块的块号。",
            "但小文件吃亏：两个块的文件，也得占一整个索引块。",
            "于是有了混合索引：inode 里留几个直接块，给小的用。",
            "大了再走一级、二级、三级间接，UNIX 就是这么干的。",
        ],
    },
    {
        # 目录
        "id": "s08",
        "cues": [
            "目录本身也是一个文件，只不过内容是目录项。",
            "每个目录项两样：名字，和 inode 号；头两项永远是点和点点。",
            "所以目录树不是文件的树，是名字的树。",
            "找 home 里 alice 下的 a.txt，是逐级读目录文件。",
            "先读根目录，在它里面找到 home 的 inode 号。",
            "用这个号读 home 的目录项，找到 alice；再找 a.txt。",
            "三层目录，就是三次读目录、比名字。",
        ],
    },
    {
        # 硬链接与软链接
        "id": "s09",
        "cues": [
            "既然名字和文件是分开的，一个文件就能有多个名字。",
            "硬链接就是加一个目录项，指向同一个 inode。",
            "ln 之后，两个名字不同，inode 号一模一样。",
            "链接计数变成二，删掉一个只减一，减到零才真正释放。",
            "硬链接不能连目录，怕成环；也不能跨文件系统，因为编号只在盘内唯一。",
            "软链接是另一种东西：它自己是个文件，内容是目标路径那串字符。",
            "它有独立的 inode，指向的是名字，不是 inode。",
            "所以原文件删了它就悬空；但也因此能跨盘、能连目录。",
        ],
    },
    {
        # 磁盘上的文件系统
        "id": "s10",
        "cues": [
            "换个视角，从磁盘往上看。",
            "磁盘的最小读写单位是扇区，通常五百一十二字节。",
            "文件系统不用扇区，用盘块，通常四 K，是扇区的整数倍。",
            "盘块在格式化那一刻定下，之后不改。",
            "整块盘开头是引导区，一个扇区，装引导程序；然后是分区表。",
            "分区里才是文件系统，分元数据区和数据区两半。",
            "元数据打头是超级块：块多大、多少块、空闲空间怎么管。",
            "后面是 inode 位图、数据块位图、inode 区，最后才是数据。",
        ],
    },
    {
        # 空闲空间管理
        "id": "s11",
        "cues": [
            "文件要长大，得知道哪些块还空着，四种记法。",
            "空闲表记每一段空闲的起始块和块数，适合大片连续的空闲。",
            "空闲链表把空闲块自己串起来，每块存下一块的号。",
            "分配回收都是常数时间，但找连续的空闲就得走一遍链表。",
            "位图一位一个块，零是空，一是占。",
            "找连续空闲很快，代价是位图本身要占地方。",
            "成组链接是折中：把空闲块号分成组，一组塞进一个块里。",
            "组内是数组，组间用链，一个块能带出一百个空闲块号。",
            "分配从当前组取，取空了顺着链跳下一组，一次读盘拿到一批。",
        ],
    },
    {
        # VFS 与挂载
        "id": "s12",
        "cues": [
            "最后一层：这么多文件系统，怎么让上层看不出来。",
            "内核里加一层抽象，叫虚拟文件系统。",
            "它只定义接口：open、read、write 该长什么样。",
            "每个具体文件系统去实现这套接口，注册进来。",
            "用户调 read，它按路径找到挂载点，转给对应的实现。",
            "挂载，就是把这个文件系统的根，接到目录树上的某个空目录。",
        ],
    },
    {
        # 收口
        "id": "s13",
        "cues": [
            "收一下：一条路径，三层结构。",
            "名字在目录项，属性在 inode，内容在数据块。",
            "文件怎么摊在盘上：连续、链式、索引、混合。",
            "盘怎么记住哪里空：表、链、位图、成组链接。",
            "所有设计都在回答同一件事：怎么用一棵树，管住一盘散块。",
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
        "// AUTO-GENERATED by scripts/cp-fs/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cp-fs/generate_tts.py",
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
