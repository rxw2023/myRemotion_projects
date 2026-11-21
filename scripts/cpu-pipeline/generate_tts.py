"""
Generate TTS audio for the "指令流水线" video using the DeepSeek TTS API.

管线与 scripts/cpu-interrupt/generate_tts.py 一致：一句一请求，时长即字幕时间轴。
句间补 140ms 静音。

Output:
  public/cpu-pipeline/s00.wav ... s11.wav
  public/cpu-pipeline/cues.json
  src/CpuPipeline/timings.ts

用法:
  python scripts/cpu-pipeline/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/cpu-pipeline/generate_tts.py --dry       # 不联网，按字数估时长
  python scripts/cpu-pipeline/generate_tts.py --force
  python scripts/cpu-pipeline/generate_tts.py s02 s09

Source material:
  https://www.csgraduates.com/constitution_principle/cpu/pipeline/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cpu-pipeline")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpuPipeline", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~30 字）
#
# 全片主线：流水线不是让一条指令跑得更快，是让五条指令同时在不同格子上走。
#   所以全片只有一张图：横轴周期、纵轴指令的时空图。
#   五个阶段先占满它的列，冒险就是这张图上"撞了"的格子。
# ==========================================================================
SCENES = [
    {
        # 主题页
        "id": "s00",
        "cues": [
            "这一期讲指令流水线，408 里三大考点之一。",
            "先说结论：流水线不是让一条指令跑得更快，是让五条指令同时在不同格子上走。",
            "所以全片只有一张图，横轴是周期，纵轴是指令，格子里写它正在干什么。",
            "这一期分三段：先看五个阶段怎么排成列，再看这张时空图怎么画，最后看三类冒险。",
            "图看懂了，公式和冒险都是它的推论。",
            "我是鲸鱼娘，这一期我陪你把这格子一格一格填完。",
        ],
    },
    {
        # 五个阶段
        "id": "s01",
        "cues": [
            "先看一条指令要经过哪些阶段。经典五段：取指、译码、执行、访存、写回。",
            "取指，按 PC 从指令存储器读出指令，同时把 PC 加四。",
            "译码，拆操作码，从寄存器堆读出源操作数，顺便生成后面要用的控制信号。",
            "执行，ALU 干活：算术运算，或者算出一个地址。",
            "访存，只有 load 和 store 真去碰数据存储器，其他指令这一段是空的。",
            "写回，把结果写进目标寄存器，不写回的指令这一段也是空的。",
            "注意空不等于不存在：五个阶段在结构上都要走一遍，只是有的格子里什么都不干。",
        ],
    },
    {
        # 单周期 / 多周期 / 流水线
        "id": "s02",
        "cues": [
            "为什么要拆成五段？先看单周期。",
            "单周期就是一条指令一个时钟周期做完，时钟长度必须按最慢的那条指令来定。",
            "于是快的指令也得陪着等，时间全浪费在等最慢的那条上。",
            "多周期把一条指令拆成几段，每段一个周期，不同部件可以同时干活。",
            "但多周期还是串行的：下一条指令要等上一条彻底做完才能进来。",
            "流水线再往前一步：不等，下一条指令直接进第一个空出来的阶段。",
            "所以本质区别只有一句：多周期是分段，流水线是分段还重叠。",
        ],
    },
    {
        # 时空图
        "id": "s03",
        "cues": [
            "现在把这张图画出来。横轴一个格子一个时钟周期，纵轴一行一条指令。",
            "第一条指令占前五个格子，从取指一路走到写回。",
            "第二条指令晚一拍进来，它的取指和第一条的译码在同一列。",
            "往后每条都错开一格，五条指令正好把五列填满。",
            "这就是流水线最满的状态，每个周期五个阶段都在干活。",
            "读这张图只看两件事：同一列不能有两条指令抢同一个部件，同一行必须按 IF 到 WB 的顺序走。",
            "后面所有冒险，都是这两条被破坏了。",
        ],
    },
    {
        # 流水段寄存器
        "id": "s04",
        "cues": [
            "两个阶段之间为什么非要加一个寄存器？",
            "因为这一段的输出，必须稳稳地留到下一个周期给下一段用。",
            "组合逻辑的输出会随着输入变，不锁住的话，下一段拿到的就是半截结果。",
            "所以每段末尾放一个流水段寄存器，统一时钟沿一到，一起把数据锁进去。",
            "名字也很好记：IF/ID、ID/EX、EX/MEM、MEM/WB，斜杠就是分界线。",
            "这也是后面讲前推的物理位置：所谓从 EX 转发，其实就是从这个寄存器里取。",
        ],
    },
    {
        # 吞吐率
        "id": "s05",
        "cues": [
            "流水线的指标只有两个：吞吐率和加速比。",
            "吞吐率就是单位时间做完多少条指令，用条数除以总时间。",
            "设每段一个时钟周期 T，一共 k 段，要跑 n 条指令。",
            "第一条要 k 个周期走完，后面每条只需要再补一个周期。",
            "所以总时间是 k 加 n 减一，再乘 T。",
            "把它代进去，吞吐率就是 n 除以 k 加 n 减一倍的 T。",
            "当 n 很大时，极限就是 T 分之一，也就是每个周期出一条指令。",
        ],
    },
    {
        # 加速比
        "id": "s06",
        "cues": [
            "加速比是拿不流水线的时间，除以流水线的时间。",
            "不流水线时每条指令要 k 个周期，n 条就是 n 乘 k 个周期。",
            "除以下面那个 k 加 n 减一，就得到 n 乘 k 除以 k 加 n 减一。",
            "指令数很大时，这个式子趋近于 k。",
            "所以最大加速比就是流水段数，五段流水线最多快五倍。",
            "这句话考试很爱考：段数越多理论上限越高，但实际会被冒险和寄存器开销吃掉。",
            "记住，加速比的分母里那减一，来自第一条指令的填充时间。",
        ],
    },
    {
        # 结构冒险
        "id": "s07",
        "cues": [
            "回到时空图，看第一类撞车：结构冒险。",
            "定义很简单：同一个周期，两条指令要用同一个硬件。",
            "最典型的是存储器：取指要读指令，访存要读数据，如果只有一个存储器，第四拍就撞了。",
            "解决办法两个。一是资源重复：指令存储器和数据存储器分开，就是哈佛结构。",
            "二是停顿：让后面那条晚一拍进来，错开冲突的格子。",
            "停顿会在图里留下一个空格，这个空格就叫气泡。",
            "气泡不干活，但它占时间，所以加速比会被它拉下来。",
        ],
    },
    {
        # 数据冒险
        "id": "s08",
        "cues": [
            "第二类：数据冒险，来自指令之间的依赖。",
            "写后读，RAW：前一条要写，后一条要读同一个寄存器。这是真依赖，最常见。",
            "读后写，WAR：前一条要读，后一条要写。顺序反了，前一条就读到了新值。",
            "写后写，WAW：两条都写同一个寄存器，后写的必须真的后写。",
            "记英文最省事：先发生的写在前面，后发生的写在后面。",
            "五段流水线里，RAW 是唯一真会撞的，因为读在译码、写在写回。",
            "WAR 和 WAW 在乱序执行的机器上才需要专门处理，按序流水线里天然不会发生。",
        ],
    },
    {
        # 停顿与前推
        "id": "s09",
        "cues": [
            "RAW 怎么救？先看最笨的办法：停顿。",
            "关键是记住：读寄存器发生在译码，不是执行。",
            "所以只要让后一条的译码，排在前一条的写回之后，就一定读得到新值。",
            "画在图上，就是把后一条整行往右推，推到它的 ID 落在前一条 WB 的右边。",
            "更好的办法是前推：结果在执行段就算出来了，何必等写回。",
            "从 EX 末尾的寄存器直接送到 ALU 入口，这叫 EX 到 EX 转发。",
            "如果前一条是 load，数据要到访存末尾才有，那就得停一拍，再走 M 到 EX。",
            "这就是装入-使用冒险，是唯一前推也救不了、必须停一拍的情况。",
        ],
    },
    {
        # 控制冒险
        "id": "s10",
        "cues": [
            "第三类：控制冒险，来自分支。",
            "取指的时候，CPU 还不知道这条是不是分支，更不知道跳不跳。",
            "于是它已经顺手把后面的指令取进来了，一旦真跳，这几条就得作废。",
            "第一个办法还是停顿：等分支算出结果再取指，代价是每次分支都等。",
            "第二个办法是分支预测：猜一个方向先取，猜对了不亏，猜错了清空重来。",
            "第三个办法是延迟分支：把一条一定有用的指令挪到分支后面，填空档。",
            "注意这三种办法的区别：停顿是等，预测是赌，延迟是挪。",
        ],
    },
    {
        # 高级流水线 + 收口
        "id": "s11",
        "cues": [
            "最后看三种提高并行度的高级流水线。",
            "超标量：一个周期发射多条，靠多个执行单元，由硬件动态找并行。",
            "超流水线：把每段再切细，段数变多，时钟频率更高。",
            "超长指令字：让编译器提前把能并行的操作打包进一条长指令，硬件反而简单。",
            "一句话区分：超标量是硬件聪明，超流水是时钟切得细，超长指令字是编译器聪明。",
            "回到那张图：五个阶段是列，指令是行，冒险就是撞了的格子。",
            "所以流水线这一章，画对那张图，剩下的都是它的注释。",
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
        "// AUTO-GENERATED by scripts/cpu-pipeline/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cpu-pipeline/generate_tts.py",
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
