"""
8-bit 拟音：给 Living Screencast 里的像素小人配一套"低分辨率"的声音。

和旁白（24kHz 真声）形成两个分辨率 —— 和画面里"矢量 UI + 像素角色"是同一件事。

输出: public/shared/ls-sfx/*.wav （24kHz / 16bit / mono）

用法: python scripts/bus-lab/foley.py
"""
import math
import os
import random
import struct
import wave

SR = 24000
BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(BASE, "public", "shared", "ls-sfx")
os.makedirs(OUT, exist_ok=True)

random.seed(7)


def env(i, n, power=2.0):
    return (1 - i / n) ** power


def square(freq, dur, vol=0.25, duty=0.5, decay=2.0, freq_end=None):
    n = int(SR * dur)
    out = []
    phase = 0.0
    for i in range(n):
        f = freq if freq_end is None else freq + (freq_end - freq) * (i / n)
        phase = (phase + f / SR) % 1.0
        v = 1.0 if phase < duty else -1.0
        out.append(v * vol * env(i, n, decay))
    return out


def noise(dur, vol=0.2, decay=2.0, lp=0.35):
    n = int(SR * dur)
    out = []
    prev = 0.0
    for i in range(n):
        r = random.uniform(-1, 1)
        prev = prev + (r - prev) * lp
        out.append(prev * vol * env(i, n, decay))
    return out


def mix(*tracks):
    n = max(len(t) for t in tracks)
    buf = [0.0] * n
    for t in tracks:
        for i, v in enumerate(t):
            buf[i] += v
    return buf


def crush(buf, steps=10):
    """量化到几档，听上去更'芯片'"""
    return [round(v * steps) / steps for v in buf]


def fade_tail(buf, ms=8):
    n = int(SR * ms / 1000)
    for i in range(min(n, len(buf))):
        buf[len(buf) - 1 - i] *= i / n
    return buf


def write(name, buf, gain=1.0):
    path = os.path.join(OUT, name + ".wav")
    peak = max(1e-6, max(abs(v) for v in buf))
    norm = min(gain, 0.92 / peak)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = b"".join(struct.pack("<h", int(max(-1, min(1, v * norm)) * 32767)) for v in buf)
        w.writeframes(frames)
    print(f"  {name}.wav  {len(buf)/SR*1000:.0f}ms  peak={peak:.2f}")


def main():
    print("生成 8-bit 拟音 ->", OUT)

    write("step", fade_tail(crush(mix(square(760, 0.035, 0.3, 0.5, 3), noise(0.02, 0.06))), 0.5))
    write("jump", fade_tail(crush(mix(square(300, 0.09, 0.28, 0.35, 1.2, 880), noise(0.03, 0.05))), 0.6))
    write("land", fade_tail(crush(mix(square(180, 0.07, 0.3, 0.5, 2.4, 90), noise(0.09, 0.16, 2.2, 0.18))), 0.7))
    write("click", fade_tail(crush(mix(square(1500, 0.012, 0.22, 0.5, 4), noise(0.014, 0.16, 3, 0.6))), 0.5))
    write("pop", fade_tail(crush(mix(square(520, 0.05, 0.22, 0.4, 1.6, 1160))), 0.6))
    write("tick", fade_tail(crush(mix(square(2400, 0.014, 0.2, 0.5, 4), noise(0.008, 0.08, 4, 0.8))), 0.5))
    write(
        "chime",
        fade_tail(crush(mix(square(1318, 0.22, 0.16, 0.25, 1.6), [0.0] * int(SR * 0.05) + square(1760, 0.24, 0.14, 0.25, 1.8))), 1.2),
    )
    write("whoosh", fade_tail(crush(mix(noise(0.26, 0.2, 1.6, 0.1), noise(0.26, 0.1, 1.6, 0.5))), 0.9))
    write("type", fade_tail(crush(mix(noise(0.02, 0.12, 3, 0.7), square(900, 0.01, 0.12, 0.5, 4))), 0.4))
    write(
        "win",
        fade_tail(
            crush(
                mix(
                    square(1046, 0.12, 0.16, 0.28, 1.4),
                    [0.0] * int(SR * 0.1) + square(1318, 0.12, 0.16, 0.28, 1.4),
                    [0.0] * int(SR * 0.2) + square(1568, 0.26, 0.16, 0.28, 1.6),
                )
            ),
            1.2,
        ),
    )


if __name__ == "__main__":
    main()
