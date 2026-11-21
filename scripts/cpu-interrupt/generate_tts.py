"""
Generate TTS audio for the "中断与异常" video using the DeepSeek TTS API.

管线与 scripts/cpu-controller/generate_tts.py 一致：一句一请求，时长即字幕时间轴。
句间补 140ms 静音。

Output:
  public/cpu-interrupt/s00.wav ... s11.wav   (24kHz / 16bit / mono)
  public/cpu-interrupt/cues.json
  src/CpuInterrupt/timings.ts                (auto-generated)

用法:
  python scripts/cpu-interrupt/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/cpu-interrupt/generate_tts.py --dry       # 不联网，按字数估时长
  python scripts/cpu-interrupt/generate_tts.py --force     # 忽略缓存
  python scripts/cpu-interrupt/generate_tts.py s02 s09     # 只做某几场

Source material:
  https://www.csgraduates.com/constitution_principle/cpu/interrupt/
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

OUT_DIR = os.path.join(BASE_DIR, "public", "cpu-interrupt")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "CpuInterrupt", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一场 = 一段连续叙述，一句一条字幕（~30 字）
#
# 全片主线：中断 = 在一条正在跑的时间线上插队。
#   只问三件事：谁在打断我 → 它插进来后谁做了什么 → 谁能插它的队。
# 视觉两名主角：一条时间线（Track）、一张屏蔽字（BitRow）。
# ==========================================================================
SCENES = [
    {
        # 主题页
        "id": "s00",
        "cues": [
            "这一期讲中断与异常，408 里最爱出选择题的一章。",
            "先别急着背分类。先想清楚中断到底在干什么：它是在一条正在跑的时间线上，硬插进来一段。",
            "所以全片只问三件事：谁在打断我，插进来以后谁做了什么，谁能插它的队。",
            "画面里会一直有这条时间线，还有一张小小的屏蔽字。",
            "所有概念都挂在这两样东西上，不用另开一张表。",
            "看完你应该能自己画出一次中断的完整时间线。",
        ],
    },
    {
        # 时间线
        "id": "s01",
        "cues": [
            "先看最基本的一条时间线：CPU 一条接一条地取指、执行。",
            "外设准备好的时候，会在另一根线上拉高电平，这就是中断请求。",
            "但 CPU 不会立刻跳走，它要把手上这条指令执行完。",
            "然后才保存位置、跳到处理程序、处理完再回来。",
            "回来的时候，接着跑的是原来那条指令的下一条。",
            "这条跑、被打断、再回来的线，就是后面所有规则的地基。",
            "记住执行完再响应这五个字，它决定了中断和异常的第一个差别。",
        ],
    },
    {
        # 三个开关
        "id": "s02",
        "cues": [
            "中断可以按三个维度分，其实就是三个开关。",
            "第一个开关：来源。外部设备来的叫外部中断，CPU 内部状态来的叫内部中断。",
            "外部中断在指令执行完之后才响应，内部中断在执行过程中就触发了。",
            "第二个开关：能不能嵌套。不许别人插队叫单级，允许更高优先级插队叫多重。",
            "第三个开关：能不能屏蔽。普通外设中断可以被 IF 挡住，叫可屏蔽中断。",
            "电源故障、内存校验错这类挡不住的，叫不可屏蔽中断，NMI。",
            "三个开关互相独立，一个问题可以同时是外部、多重、可屏蔽。",
        ],
    },
    {
        # 中断 vs 异常
        "id": "s03",
        "cues": [
            "把两条时间线并排，差别一眼就看出来了。",
            "上面一条是外部中断：请求在指令之间被采样，所以一定落在两条指令的接缝上。",
            "下面一条是异常：除零、缺页、越权，都发生在指令执行到一半的时候。",
            "所以异常的断点可能落在指令中间，恢复时要么重执行这条指令，要么直接终止。",
            "这也是为什么断点不能简单理解成下一条指令的地址。",
            "选择题很喜欢在这里挖坑，问返回地址到底指向哪。",
        ],
    },
    {
        # 向量表
        "id": "s04",
        "cues": [
            "CPU 怎么知道该跳到哪？靠一张表。",
            "中断号当下标，表项存入口地址，这张表叫中断向量表。",
            "表在哪由向量表基址寄存器给出，加上中断号乘表项长度，就是这一项的地址。",
            "所以查表就是一次地址计算，整个过程不需要软件参与。",
            "注意向量表在内存里，而微程序的 CM 在 CPU 里，两者别混。",
            "中断号不同，跳进去的处理程序就不同，这就是向量两个字的含义。",
        ],
    },
    {
        # 硬件半场
        "id": "s05",
        "cues": [
            "现在把一次中断拆成两半：硬件做的，和软件做的。",
            "第一半叫中断隐指令，它没有指令码，是硬件在响应时自动做的三件事。",
            "第一件，关中断：把 IF 清零，防止刚进来就被同级的再打断。",
            "第二件，保存断点：把 CS 和 IP 压栈，这就是回来时的路标。",
            "第三件，取向量：按中断号查表，把入口地址送进 CS 和 IP。",
            "三件事全在硬件里完成，一条指令都没执行，所以叫隐指令。",
            "这三步之后，CPU 已经站在中断服务程序的第一条指令上了。",
        ],
    },
    {
        # 软件半场
        "id": "s06",
        "cues": [
            "第二半发生在中断服务程序里，全是软件写的。",
            "进门先保存现场：把要用到的通用寄存器压栈。",
            "因为硬件只保了断点，寄存器里的中间结果它不管。",
            "然后才是真正干活：读设备、清中断标志、把数据搬走。",
            "干完恢复现场，把寄存器一个个弹回来。",
            "最后一条 IRET，恢复 CS、IP 和标志位，回到断点。",
            "所以口诀是：硬件存断点，软件存现场。",
            "断点和现场这两个词，就是这一节最爱考的地方。",
        ],
    },
    {
        # 断点 vs 现场
        "id": "s07",
        "cues": [
            "把这两个词摆在一起看。",
            "断点是 PC 和 PSW，回答的是从哪继续。",
            "现场是通用寄存器，回答的是接着算的时候手里得有什么。",
            "严格说，现场包含断点；但考题里常把它们分开，现场只指通用寄存器。",
            "所以答题时按题目给的定义走，别硬套教材的说法。",
            "本质只有三个问题：谁保存的、存在哪、谁负责恢复。",
        ],
    },
    {
        # 优先级
        "id": "s08",
        "cues": [
            "多个请求同时到，先响应谁？靠优先级。",
            "系统给每个中断源分配一个优先级，编号越小通常越高。",
            "优先级有两个用处：同时到达时排序，嵌套时决定谁能打断谁。",
            "同时到达时，由硬件排队器挑出最高的那个先响应。",
            "注意优先级是给中断源排的，不是给中断服务程序排的。",
            "同级之间不能互相打断，这条在嵌套题里经常是判定条件。",
        ],
    },
    {
        # 单重 vs 多重
        "id": "s09",
        "cues": [
            "单级中断最简单：进门就关中断，一直干到 IRET 才开。",
            "所以它的时间线是平的，中间不会有任何插入。",
            "多重中断要在进门之后重新开中断，把 IF 再置一。",
            "但只开中断还不够，必须配屏蔽字，否则同级和低级也会挤进来。",
            "于是时间线长出嵌套：高优先级插进来，处理完再退回外层。",
            "这像栈，后进先出，一层压一层。",
            "类比操作系统：单级像非抢占调度，多重像抢占式调度。",
        ],
    },
    {
        # 屏蔽字
        "id": "s10",
        "cues": [
            "屏蔽字就是一位管一个中断源。",
            "写 1 表示屏蔽，写 0 表示允许，方向千万别记反。",
            "假设四个源，优先级 A 大于 B 大于 C 大于 D。",
            "现在 CPU 正在处理 B，屏蔽字该写成什么？",
            "A 比我高，允许，写 0；B 自己屏蔽，写 1，防止重复进入。",
            "C 和 D 比我低，写 1，先等着。",
            "所以屏蔽字是 0 1 1 1，也就是十进制的 7。",
            "换到 D 上，就是 0 0 0 1，只有自己挡自己。",
        ],
    },
    {
        # NMI + 收口
        "id": "s11",
        "cues": [
            "最后说一个例外：NMI。",
            "它不受 IF 影响，也不受屏蔽字影响，永远能插进来。",
            "所以它不参与单重多重的讨论，因为它根本挡不住。",
            "把全片压成一张表：三件事硬件做，三件事软件做。",
            "断点硬件存，现场软件存，返回靠 IRET。",
            "判断一道中断题，先问：谁触发的、在哪个时刻、谁保存了什么。",
            "这三个问题的答案，就是那条时间线。",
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
        "// AUTO-GENERATED by scripts/cpu-interrupt/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/cpu-interrupt/generate_tts.py",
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
