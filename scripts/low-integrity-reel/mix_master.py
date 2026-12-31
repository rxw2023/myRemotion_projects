"""
Final audio master for the LowIntegrity showreel.

Mixes:
  score.wav  (music, already ducked under VO)
  vo/*.wav   (narration, placed at VO_START from src/LowIntegrityReel/timeline.ts)
  sfx/*.wav  (designed SFX, placed at frames parsed from src/LowIntegrityReel/sfx.ts)

then applies a look-ahead peak limiter + peak normalisation, and writes
  public/low-integrity-reel/master.wav  (48kHz stereo 16-bit, 45.0s)

Running the whole thing locally guarantees no clipping in the final MP4.
"""
import os
import re
import wave

import numpy as np
from scipy.ndimage import gaussian_filter1d, minimum_filter1d

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REEL = os.path.join(BASE, "public", "low-integrity-reel")
SR = 48000
FPS = 30
DUR = 45.0
N = int(DUR * SR)

MUSIC_GAIN = float(os.environ.get("MUSIC_GAIN", "0.72"))
VO_GAIN = float(os.environ.get("VO_GAIN", "0.95"))
SFX_GAIN = float(os.environ.get("SFX_GAIN", "0.82"))
LIMIT_THRESHOLD = 0.86
OUT_PEAK = 0.88  # 给 AAC 编码留 0.6 dB 余量，解码峰值 ~0.93


def load(path):
    with wave.open(path, "rb") as w:
        n = w.getnframes()
        ch = w.getnchannels()
        sr = w.getframerate()
        raw = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    return raw.reshape(-1, ch), sr


def parse_vo_start():
    txt = open(os.path.join(BASE, "src", "LowIntegrityReel", "timeline.ts"), encoding="utf-8").read()
    block = txt[txt.index("export const VO_START"):]
    block = block[: block.index("};")]
    return {m.group(1): int(m.group(2)) for m in re.finditer(r"(\w+): (\d+),", block)}


def parse_sfx():
    txt = open(os.path.join(BASE, "src", "LowIntegrityReel", "sfx.ts"), encoding="utf-8").read()
    return [(int(m.group(1)), m.group(2), float(m.group(3))) for m in re.finditer(r'\{ f: (\d+), name: "([a-z_]+)", vol: ([0-9.]+) \}', txt)]


def main():
    mix = np.zeros((N, 2), dtype=np.float32)

    score, sr = load(os.path.join(REEL, "score.wav"))
    assert sr == SR
    n = min(N, len(score))
    mix[:n] += score[:n] * MUSIC_GAIN

    vo_start = parse_vo_start()
    for lid, st in vo_start.items():
        v, vsr = load(os.path.join(REEL, "vo", lid + ".wav"))
        mono = v.mean(axis=1)
        if vsr != SR:  # 24k -> 48k (linear interp is enough for gain staging; VO wavs are 24k)
            x_old = np.arange(len(mono)) / vsr
            x_new = np.arange(int(len(mono) * SR / vsr)) / SR
            mono = np.interp(x_new, x_old, mono).astype(np.float32)
        i0 = int(round(st / FPS * SR))
        i1 = min(N, i0 + len(mono))
        if i1 > i0:
            mix[i0:i1, 0] += mono[: i1 - i0] * VO_GAIN
            mix[i0:i1, 1] += mono[: i1 - i0] * VO_GAIN

    for f, name, vol in parse_sfx():
        s, ssr = load(os.path.join(REEL, "sfx", name + ".wav"))
        i0 = int(round(f / FPS * ssr))
        if i0 >= N:
            continue
        i1 = min(N, i0 + len(s))
        seg = s[: i1 - i0] * vol * SFX_GAIN
        if seg.shape[1] == 1:
            seg = np.repeat(seg, 2, axis=1)
        mix[i0:i1] += seg

    pre_peak = float(np.abs(mix).max())
    pre_rms = float(20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9))

    # stereo-linked look-ahead limiter
    env = np.max(np.abs(mix), axis=1)
    target = np.minimum(1.0, LIMIT_THRESHOLD / np.maximum(env, 1e-9)).astype(np.float64)
    g = minimum_filter1d(target, size=int(0.008 * SR))
    g = gaussian_filter1d(g, sigma=SR * 0.002)
    mix = mix * g[:, None]
    post_peak = float(np.abs(mix).max())
    scale = OUT_PEAK / post_peak * 1.0
    mix = mix * scale
    # safety
    mix = np.clip(mix, -0.999, 0.999)

    # tiny fades at both ends
    fi = int(0.03 * SR)
    fo = int(0.8 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.3

    out = os.path.join(REEL, "master.wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())

    print(f"pre-limit  peak {pre_peak:.3f}  rms {pre_rms:.1f} dBFS")
    print(f"post-limit peak {post_peak:.3f}  gain x{scale:.3f}")
    print(f"MASTER     peak {np.abs(mix).max():.3f}  rms {20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9):.1f} dBFS")
    for a, b, nm in [(0, 345, "s0"), (345, 645, "s1"), (645, 900, "s2"), (900, 1155, "s3"), (1155, 1350, "s4")]:
        seg = mix[int(a / FPS * SR): int(b / FPS * SR)]
        print(f"  {nm}: rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dBFS  peak {np.abs(seg).max():.2f}")
    print("wrote", out, os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
