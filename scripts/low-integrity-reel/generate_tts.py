"""
Generate TTS voice-over for the 45s explainer《DeepSeek Harness 打不开》.

9 short lines, one wav per line (mono 24kHz 16-bit), so the visual timeline can
place each line on the beat grid independently. Five scenes:
  s1 problem / s2 what I do / s3 three steps / s4 one proof / s5 sign-off

Output:
  public/low-integrity-reel/vo/l00.wav ... l13.wav
  src/LowIntegrityReel/voDurations.ts   (AUTO-GENERATED: text + duration in frames)

用法:
  python scripts/low-integrity-reel/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/low-integrity-reel/generate_tts.py --force
  python scripts/low-integrity-reel/generate_tts.py l03 l07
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
EDGE_RATE = "+10%"
ENGINE = os.environ.get("TTS_ENGINE", "deepseek")
SAMPLE_RATE = 24000
BYTES_PER_SEC = SAMPLE_RATE * 2
FPS = 30
MAX_RETRIES = 5
RETRY_BASE_DELAY = 2.5
CONCURRENCY = 6
TEMPO = float(os.environ.get("VO_TEMPO", "1.10"))  # 语速微调（ffmpeg atempo，保持音高）

OUT_DIR = os.path.join(BASE_DIR, "public", "low-integrity-reel", "vo")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "LowIntegrityReel", "voDurations.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：通俗版 · 一个比喻走到底（等级证 / 盖章 / 帮手）
#   a0 钩子  a1 等级证+盖章  a2 min 规则+时间线  a3 Electron 帮手  a4 修复  a5 收束
# ==========================================================================
LINES = [
    # ---- s1 问题：DeepSeek Harness 打不开（+ 重启后才出现）----
    ("l00", "s1", "DeepSeek Harness 双击打不开。"),
    ("l01", "s1", "没窗口，没日志，没报错，只剩 exit 3。"),
    ("l02", "s1", "更怪的是：昨天还好好的，一重启就打不开。"),
    # ---- s2 我做什么：查完整性级别 → 五档 → 目录被盖成 Low ----
    ("l03", "s2", "我查了它的完整性级别。"),
    ("l04", "s2", "五档里，Medium 是正常，Low 是被降级。"),
    ("l05", "s2", "它的安装目录，被自己的沙箱盖成了 Low。"),
    # ---- s3 三步 ----
    ("l06", "s3", "三步修好：删掉 Everyone 拒绝项；"),
    ("l07", "s3", "清掉沙箱账户；"),
    ("l08", "s3", "把标签抬回 Medium。"),
    # ---- s4 一个证据：8192 → 帮手起来 → 窗口回来 ----
    ("l09", "s4", "8192，Medium。"),
    ("l10", "s4", "主进程、渲染、GPU，全都起来了。"),
    ("l11", "s4", "窗口回来了，exit 0。"),
    # ---- s5 落款：一句带走 + 收束 ----
    ("l12", "s5", "记住：别把安装目录当 workspace。"),
    ("l13", "s5", "双击没反应？先查完整性级别。"),
]
TEXTS = {lid: text for lid, _, text in LINES}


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
            if len(pcm) < BYTES_PER_SEC * 0.2:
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
    asyncio.run(edge_tts.Communicate(text, EDGE_VOICE, rate=EDGE_RATE).save(mp3))
    try:
        pcm = subprocess.run(
            ["ffmpeg", "-v", "quiet", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"],
            capture_output=True,
            check=True,
        ).stdout
    finally:
        if os.path.exists(mp3):
            os.remove(mp3)
    if len(pcm) < BYTES_PER_SEC * 0.2:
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


async def one_line(lid, text, sem, force):
    loop = asyncio.get_running_loop()
    cache_path = os.path.join(CACHE_DIR, f"{lid}_{ENGINE}.pcm")
    if force and os.path.exists(cache_path):
        os.remove(cache_path)
    fn = synth_edge if ENGINE == "edge" else synth

    async def run():
        async with sem:
            for _ in range(3):
                try:
                    return await loop.run_in_executor(None, fn, text, cache_path)
                except Exception as e:  # noqa: BLE001
                    print(f"  [{lid}] {e}", flush=True)
                    break
            raise RuntimeError(f"{lid} failed")

    pcm = await run()
    if abs(TEMPO - 1.0) > 1e-6:
        import subprocess

        pcm = subprocess.run(
            [
                "ffmpeg", "-v", "quiet",
                "-f", "s16le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
                "-filter:a", f"atempo={TEMPO}",
                "-f", "s16le", "-ar", str(SAMPLE_RATE), "-ac", "1", "pipe:1",
            ],
            input=pcm,
            capture_output=True,
            check=True,
        ).stdout
    write_wav(os.path.join(OUT_DIR, f"{lid}.wav"), pcm)
    dur = len(pcm) / BYTES_PER_SEC
    print(f"[{lid}] {dur:5.2f}s  {text}", flush=True)
    return dur


async def main():
    args = sys.argv[1:]
    global ENGINE
    force = "--force" in args
    if "--edge" in args:
        ENGINE = "edge"
    only = {a for a in args if not a.startswith("--")} or None

    sem = asyncio.Semaphore(CONCURRENCY)
    targets = [(lid, text, a) for lid, a, text in LINES if not only or lid in only]
    results = await asyncio.gather(*(one_line(lid, text, sem, force) for lid, text, _ in targets), return_exceptions=True)

    failed = False
    durations = {}
    for (lid, _, _), res in zip(targets, results):
        if isinstance(res, Exception):
            print(f"[{lid}] FAILED: {res}")
            failed = True
        else:
            durations[lid] = res

    # merge with existing durations so partial runs keep a complete file
    dur_path = os.path.join(OUT_DIR, "durations.json")
    prev = {}
    if os.path.exists(dur_path):
        with open(dur_path, "r", encoding="utf-8") as f:
            prev = json.load(f)
    prev.update(durations)
    if not failed:
        with open(dur_path, "w", encoding="utf-8") as f:
            json.dump(prev, f, ensure_ascii=False, indent=2)

    lines = [
        "// AUTO-GENERATED by scripts/low-integrity-reel/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/low-integrity-reel/generate_tts.py",
        "//",
        "// 逐句旁白（每句一个 wav，放在 public/low-integrity-reel/vo/lXX.wav）。",
        "// durFrames 为该句音频的整数帧时长（向上取整），用于时间轴排布。",
        "",
        "export interface VoLine {",
        "  id: string;",
        "  text: string;",
        "  durFrames: number;",
        "}",
        "",
        "export const VO_LINES: VoLine[] = [",
    ]
    for lid, act, text in LINES:
        if lid not in prev:
            continue
        dur_frames = int(-(-prev[lid] * FPS // 1))  # ceil
        safe = text.replace('"', '\\"')
        lines.append(f'  {{ id: "{lid}", text: "{safe}", durFrames: {dur_frames} }},')
    lines.append("];")
    lines.append("")
    lines.append("export const VO_DURATIONS: Record<string, number> = {")
    for lid, _, _ in LINES:
        if lid in prev:
            lines.append(f'  {lid}: {int(-(-prev[lid] * FPS // 1))},')
    lines.append("};")
    lines.append("")

    os.makedirs(os.path.dirname(TS_PATH), exist_ok=True)
    with open(TS_PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))

    total = sum(prev.get(lid, 0) for lid, _, _ in LINES)
    print(f"\n=== {len(prev)} lines, total audio {total:.1f}s ===")
    print(f"  voDurations -> {TS_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
