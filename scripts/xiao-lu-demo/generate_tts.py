"""
Generate TTS audio for 「小陆 · 知识科普 demo」(地球为什么是圆的).

Output:
  public/xiao-lu-demo/s00.wav
  public/xiao-lu-demo/cues.json
  src/XiaoLuDemo/timings.ts

用法:
  python scripts/xiao-lu-demo/generate_tts.py            # 全部（有缓存会跳过）
  python scripts/xiao-lu-demo/generate_tts.py --force
"""
import json
import os
import random
import sys
import time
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
SAMPLE_RATE = 24000
BYTES_PER_SEC = SAMPLE_RATE * 2
CUE_GAP = 0.14
FPS = 30
TAIL_FRAMES = 40
MAX_RETRIES = 5
RETRY_BASE_DELAY = 2.5

OUT_DIR = os.path.join(BASE_DIR, "public", "xiao-lu-demo")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")
TS_PATH = os.path.join(BASE_DIR, "src", "XiaoLuDemo", "timings.ts")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

# ==========================================================================
# 旁白：一集 demo，5 句
# ==========================================================================
CUES_TEXT = [
    "大家好，我是小陆，频道的新讲解员。",
    "先认认我的样子：红头发是地核，蓝裙子是海陆。",
    "白披风呢，是大气层。",
    "以后每一期，小陆都会在这里陪伴大家。",
    "我们下期见。",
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


def synth(text, cache_path, force=False):
    if force and os.path.exists(cache_path):
        os.remove(cache_path)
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
            time.sleep(delay)
        except Exception as e:  # noqa: BLE001
            if attempt == MAX_RETRIES:
                raise
            delay = RETRY_BASE_DELAY * attempt + random.uniform(0, 1.2)
            print(f"    retry {attempt}/{MAX_RETRIES} in {delay:.1f}s: {type(e).__name__} {e}", flush=True)
            time.sleep(delay)
    raise RuntimeError("unreachable")


def write_wav(path, pcm):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm)


def main():
    force = "--force" in sys.argv[1:]
    gap = b"\x00" * int(BYTES_PER_SEC * CUE_GAP)
    blob = b""
    cues = []
    for i, text in enumerate(CUES_TEXT):
        cache_path = os.path.join(CACHE_DIR, f"s00_{i:02d}.pcm")
        pcm = synth(text, cache_path, force=force)
        start = len(blob) / BYTES_PER_SEC
        end = start + len(pcm) / BYTES_PER_SEC
        cues.append({"text": text, "start": round(start, 3), "end": round(end, 3)})
        blob += pcm + gap
        print(f"  [{i}] {end - start:5.2f}s  {text}", flush=True)

    wav_path = os.path.join(OUT_DIR, "s00.wav")
    write_wav(wav_path, blob)
    duration = len(blob) / BYTES_PER_SEC
    print(f"[s00] OK {duration:6.2f}s  {len(cues)} cues -> {os.path.basename(wav_path)}")

    meta = {"s00": {"duration": round(duration, 3), "cues": cues}}
    with open(os.path.join(OUT_DIR, "cues.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    audio_frames = round(duration * FPS)
    total_frames = audio_frames + TAIL_FRAMES

    lines = [
        "// AUTO-GENERATED by scripts/xiao-lu-demo/generate_tts.py — 不要手改。",
        "// 重新生成：python scripts/xiao-lu-demo/generate_tts.py",
        "//",
        "// 音频管线：DeepSeek /v1/tools/tts（voice stella，pcm 24kHz）一句一请求，",
        "// 时长即字幕时间轴，cue 边界是精确值，不是按字数估的。",
        "",
        "export interface Cue {",
        "  text: string;",
        "  start: number;",
        "  end: number;",
        "}",
        "",
        "export const CUES: Cue[] = [",
    ]
    for c in cues:
        text = c["text"].replace('"', '\\"')
        s = round(c["start"] * FPS)
        e = round(c["end"] * FPS)
        lines.append(f'  {{ text: "{text}", start: {s}, end: {e} }},')
    lines += [
        "];",
        "",
        "/** 音频总帧数（= 旁白时长 × 帧率） */",
        f"export const AUDIO_FRAMES = {audio_frames};",
        "",
        "/** 成片总帧数（旁白 + 尾部留白） */",
        f"export const TOTAL_FRAMES = {total_frames};",
        "",
    ]
    os.makedirs(os.path.dirname(TS_PATH), exist_ok=True)
    with open(TS_PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))

    chars = sum(len(t) for t in CUES_TEXT)
    print(f"\n=== {duration:.2f}s audio, {chars} 字 -> {total_frames}f ({total_frames / FPS:.1f}s) ===")
    print(f"  timings -> {TS_PATH}")


if __name__ == "__main__":
    main()
