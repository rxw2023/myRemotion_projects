"""
Generate TTS audio for the "控制器" video using the DeepSeek TTS API.

管线与 scripts/cpu-structure/generate_tts.py 完全一致：
DeepSeek 的 /v1/tools/tts 只回音频、不回 SentenceBoundary，拿不到字级时间戳，
所以**一句一请求**，每句自己的时长就是这句的精确时长，依次累加即得字幕时间轴。
句间补 140ms 静音，听感上正好是一句话的停顿。

Output:
  public/cpu-controller/s00.wav ... s10.wav   (24kHz / 16bit / mono)
  public/cpu-controller/cues.json
  src/CpuController/timings.ts                (auto-generated: cue frames + scene frames)

用法:
  python scripts/cpu-controller/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/cpu-controller/generate_tts.py --edge      # 换 edge-tts 晓晓
  python scripts/cpu-controller/generate_tts.py --dry       # 不联网，按字数估时长，先跑通版式
  python scripts/cpu-controller/generate_tts.py --force     # 忽略缓存，全部重合成
  python scripts/cpu-controller/generate_tts.py s03 s07     # 只做某几场

Source material:
  https://www.csgraduates.com/constitution_principle/cpu/controller/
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
    """把项目根 .env 里的 KEY=VALUE 读进 os.environ（已存在的环境变量优先）。"""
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
VOICE = os.environ.get("DEEPSEEK_TTS_VOICE", "stella")  # stella（女，默认）/ tide（男）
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cpu-controller")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpuController", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（控制在 ~30 字）
#
# 全片主线：控制器是一部按时钟走针的开关表。
#   输入 = 译码结果 + 节拍；输出 = 一串开关的通断。
# 硬布线把这张表焊进电路，微程序把这张表存进控制存储器 —— 表一样，只是放的地方不同。
# ==========================================================================
SCENES = [
    {
        # 主题页：门牌 + 三段目录 + 主线
        "id": "s00",
        "cues": [
            "上一期把 CPU 拆成了数据通路和控制器两半，这一期拆后半边。",
            "控制器不存数据，也不算数，它只干一件事：按时钟发信号。",
            "这一期分三段：先看它发什么信号，再学怎么把信号写成式子，最后看两种造法。",
            "主线一句话：控制器是一部按时钟走针的开关表。",
            "输入是译码结果和节拍，输出是一串开关的通断。",
            "所以它一半是硬件，一半又像程序，这就是硬布线和微程序的分野。",
            "看完这一期，微程序那几张图你应该能自己画出来。",
        ],
    },
    {
        # 三个功能 ↔ 三个部件
        "id": "s01",
        "cues": [
            "先看它到底要干什么。控制器有三件事：译码、发信号、控节奏。",
            "译码，就是把操作码翻译成要做什么。",
            "发信号，就是照着译码结果，打开对应的那几个开关。",
            "控节奏，就是决定这些开关谁先谁后，一步都不能乱。",
            "对应地，控制器内部也分成三块。",
            "第一块指令控制器，管取指、译码，还有算出下一条指令在哪。",
            "第二块时序控制器，管节拍，里面有时钟发生器和倍频单元。",
            "第三块控制信号发生器，每个节拍把信号真正发出去。",
        ],
    },
    {
        # 控制信号三类
        "id": "s02",
        "cues": [
            "控制信号到底是什么？一句话，就是一根线上的高低电平。",
            "高电平就是开，低电平就是关，部件照着这根线做事。",
            "考纲里会考的，只有三类。",
            "第一类，内存读写：MemR 表示读，MemW 表示写。",
            "第二类，寄存器选择：Rin 表示写进这个寄存器，Rout 表示把它送出去。",
            "第三类，ALU 操作码：ALUop 等于 Add，就是让它做加法。",
            "注意 in 和 out 是站在寄存器的角度说的，方向别记反。",
            "另外信号还分 CPU 内和 CPU 外，走控制总线的那部分是对外的。",
        ],
    },
    {
        # RTL 语法
        "id": "s03",
        "cues": [
            "信号和数据的流动，用寄存器传送语言来写，简称 RTL。",
            "这套语言没几个符号，看一遍就能读。",
            "左箭头是传送，右边是源，左边是目的，它不等于赋值号。",
            "逗号表示同一个节拍里并行做几件事。",
            "换行表示下一个节拍，一行一拍，顺序不能调。",
            "内存要过两个寄存器：MAR 给地址，MDR 装数据。",
            "所以读内存写两行：MAR 先拿到地址，MDR 再取回数据。",
            "写内存反过来：先把地址和数据摆好，最后让内存收下。",
        ],
    },
    {
        # 取指六拍
        "id": "s04",
        "cues": [
            "拿一条真实指令走一遍：ADD R0, (R1)，R0 加上 R1 指向的那个内存单元。",
            "先看取指。所有指令的取指完全一样，一共六个节拍。",
            "第一拍，PC 的值送进 MAR，信号是 PCout 和 MARin。",
            "第二拍，内存读，MemR 打开，数据进 MDR。",
            "第三拍，MDR 送进 IR，指令到手，接着交给译码器。",
            "第四拍，先给 ALU 的一个入口准备常数一。",
            "第五拍，PC 加一，结果暂时放进暂存器 T2。",
            "第六拍，T2 写回 PC，PC 就指向下一条指令了。",
            "为什么加一还要绕这一圈？因为单总线一次只能送一个数。",
        ],
    },
    {
        # 执行五拍
        "id": "s05",
        "cues": [
            "取指完，译码器已经知道这是加法，而且源操作数在内存里。",
            "第七拍，R1 的值送进 MAR，这就是要访问的地址。",
            "第八拍，MemR 打开，内存把数据送进 MDR。",
            "第九拍，R0 先搬进暂存器 T1。",
            "第十拍，MDR 和 T1 一起进 ALU 做加法，结果落进 T2。",
            "第十一拍，T2 写回 R0，这条指令就结束了。",
            "整条指令十一拍，把每拍的控制信号摊开，就是这张表。",
            "手写题要的就是这张表：一行一拍，中间 RTL，右边信号。",
        ],
    },
    {
        # 硬布线控制器
        "id": "s06",
        "cues": [
            "第一种造法，硬布线控制器：把这张表直接做成电路。",
            "输入端有三路：译码后的指令、节拍信号、还有执行部件的状态反馈。",
            "中间是一大片组合逻辑门，与门或门非门，连线全部焊死。",
            "输出端直接就是每个节拍该发的那些信号。",
            "本质上它是一个有限状态机：现态加输入，决定次态和输出。",
            "好处是快。信号不经过任何解释，门电路的延迟就是全部开销。",
            "坏处是改不了。想加一条指令，得重新设计电路，甚至换芯片。",
            "指令越多，这片逻辑越乱，验证也越难。",
        ],
    },
    {
        # 微程序控制器 · 结构
        "id": "s07",
        "cues": [
            "第二种造法，微程序控制器，思路反过来：用程序控制程序。",
            "它把每一拍该发的信号，提前存成一个字，放在控制存储器里。",
            "控制存储器简称 CM，是只读的，用户看不见也改不了。",
            "取出来的字叫微指令，先放进微指令寄存器，再拆成两部分。",
            "一部分是微命令字段，它就是这一拍要发的信号。",
            "另一部分是下地址字段，告诉硬件下一条微指令在哪。",
            "微程序计数器 µPC 存当前地址，地址形成部件负责算下一个。",
            "算地址时，除了下地址，还要看操作码和状态标志。",
        ],
    },
    {
        # 微程序 · 流程
        "id": "s08",
        "cues": [
            "一条机器指令对应一个微程序，一个微程序是一串微指令。",
            "流程四步：译码出起始地址，按地址取微指令，执行，再算下一个地址。",
            "注意取指那一段所有指令都一样，所以只存一份，大家共用。",
            "这是微程序最漂亮的地方：公共微程序省下大量空间。",
            "执行段才按操作码分开，不同指令跳进不同的微程序。",
            "最后一条微指令的下地址指回取指入口，就接上了下一条指令。",
            "所以 CM 里存的不是数据，是做法，这是它和内存最大的区别。",
        ],
    },
    {
        # 三层：指令 / 微指令 / 微命令
        "id": "s09",
        "cues": [
            "到这里，三个层次可以摆在一起看了。",
            "机器指令是程序员能看见的最小单位，加法就是一条。",
            "微指令是控制存储器里的一个字，一拍执行一条。",
            "微命令是最小的动作，一根线上的电平，硬件直接做。",
            "所以一条指令拆成若干微指令，一条微指令拆成若干微命令。",
            "拿刚才的 ADD 举例：十一拍，就是十一条微指令。",
            "每条微指令里的微命令，正好是表里那一列信号。",
            "这个三层结构最容易混，也最爱考。",
        ],
    },
    {
        # 微指令编码三法
        "id": "s10",
        "cues": [
            "微指令里的微命令字段怎么排？有三种排法。",
            "第一种直接编码，一位管一个微命令，也叫水平型。",
            "好处是一位一动作，可以同时开很多个，速度最快。",
            "坏处是位数随微命令数量线性增长，CM 装不下。",
            "第二种字段直接编码，把互斥的微命令编成一组。",
            "同一组一次只能选一个，所以两个比特就够表示三个动作。",
            "位数怎么算？组内微命令数加一，取以二为底的对数，再向上取整。",
            "第三种混合编码，关键的几位直接控制，其余的分组编码。",
        ],
    },
    {
        # 对比 + 收口
        "id": "s11",
        "cues": [
            "最后把两种控制器摆在一起。",
            "速度上硬布线赢，它没有取微指令这一步。",
            "灵活性上微程序赢，改逻辑只是改 CM 里的内容。",
            "所以 RISC 多用硬布线，CISC 多用微程序。",
            "回到开头那句话：控制器是一部按时钟走针的开关表。",
            "硬布线把表焊进电路，微程序把表存进存储器。",
            "表是一样的，区别只在表放在哪。",
        ],
    },
]


# ==========================================================================
# 合成
# ==========================================================================
def post_tts(text, key):
    """POST /v1/tools/tts，返回裸 PCM。只有标准库，不依赖 requests。"""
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
    """一句话 -> 裸 PCM（24kHz/16bit/mono），带磁盘缓存与退避重试。"""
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
    """edge-tts 一句话 -> 裸 PCM（24kHz/16bit/mono），带磁盘缓存。"""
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


# ==========================================================================
# 主流程
# ==========================================================================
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
    """--dry：不联网，只按字数估时长，用来先把 timings.ts 跑通、能抽帧看版式。"""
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
        "// AUTO-GENERATED by scripts/cpu-controller/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cpu-controller/generate_tts.py",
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
