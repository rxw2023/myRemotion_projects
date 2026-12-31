"""Synthesise the designed sound-effects for the《DeepSeek Harness 打不开》30s reel.

Output: public/low-integrity-reel/sfx/*.wav (48kHz, 16-bit).
All sounds are generated from scratch with numpy/scipy.
"""
import os
import wave

import numpy as np
from scipy import signal

SR = 48000
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "public", "low-integrity-reel", "sfx")
os.makedirs(OUT_DIR, exist_ok=True)
rng = np.random.default_rng(777)


def t_arr(dur):
    return np.arange(int(round(dur * SR)), dtype=np.float64) / SR


def filt(x, kind, a, b=None, order=2):
    if b is None:
        sos = signal.butter(order, a, kind, fs=SR, output="sos")
    else:
        sos = signal.butter(order, [a, b], kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def pan(sig, p=0.0):
    l = np.cos((p + 1) * np.pi / 4) * np.sqrt(2)
    r = np.sin((p + 1) * np.pi / 4) * np.sqrt(2)
    return np.stack([sig * l, sig * r], axis=1)


def save(name, sig):
    if sig.ndim == 1:
        sig = pan(sig, 0.0)
    peak = np.abs(sig).max()
    if peak > 0.97:
        sig = sig / peak * 0.97
    pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    path = os.path.join(OUT_DIR, name + ".wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{name:8s} {len(sig) / SR:5.2f}s  peak {peak:4.2f}")


def click():
    t = t_arr(0.07)
    y = np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 4100 * t) * np.exp(-t / 0.004) * 0.5
    y += filt(rng.standard_normal(len(t)), "highpass", 3000) * np.exp(-t / 0.003) * 0.35
    return y * 0.75


def tick():
    t = t_arr(0.06)
    y = np.sin(2 * np.pi * 1680 * t) * np.exp(-t / 0.013) + 0.4 * np.sin(2 * np.pi * 3360 * t) * np.exp(-t / 0.007)
    y += filt(rng.standard_normal(len(t)), "bandpass", 1500, 6000) * np.exp(-t / 0.004) * 0.3
    return y * 0.7


def pop():
    t = t_arr(0.2)
    f = 230 + 760 * (1 - np.exp(-t / 0.035))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.055)
    y += 0.25 * np.sin(2 * np.pi * 2 * np.cumsum(f) / SR) * np.exp(-t / 0.03)
    return y * 0.8


def whoosh(dur=0.5, up=True):
    t = t_arr(dur)
    x = t / dur
    nz = rng.standard_normal(len(t))
    lo = filt(nz, "bandpass", 300, 1600)
    hi = filt(nz, "bandpass", 1400, 6000)
    m = x if up else (1 - x)
    y = lo * (1 - m) + hi * m
    env = np.sin(np.pi * x) ** 2
    return y * env * 0.85


def stamp():
    dur = 0.6
    t = t_arr(dur)
    f = 52 + 90 * np.exp(-t / 0.05)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    slap = filt(rng.standard_normal(len(t)), "bandpass", 500, 3000) * np.exp(-t / 0.03) * 0.7
    wood = np.sin(2 * np.pi * 230 * t) * np.exp(-t / 0.05) * 0.4
    ring = 0.06 * np.sin(2 * np.pi * 890 * t) * np.exp(-t / 0.28)
    y = thud * 0.95 + slap + wood + ring
    # tiny tail of debris
    debris = filt(rng.standard_normal(len(t)), "highpass", 1800) * np.exp(-t / 0.09) * (t > 0.03) * 0.12
    return np.tanh((y + debris) * 1.15) * 0.8


def impact(dur=1.8, big=False):
    t = t_arr(dur)
    f = 34 + (130 if big else 95) * np.exp(-t / 0.1)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5) * np.minimum(1.0, t / 0.002)
    nz = filt(rng.standard_normal(len(t)), "lowpass", 2600) * np.exp(-t / 0.12) * 0.5
    crack = filt(rng.standard_normal(len(t)), "highpass", 4000) * np.exp(-t / 0.02) * 0.3
    y = np.tanh((sub * 1.2 + nz + crack) * 1.05)
    return y * 0.88


def glass():
    t = t_arr(0.75)
    nz = filt(rng.standard_normal(len(t)), "highpass", 2600) * np.exp(-t / 0.07) * 0.6
    y = nz.copy()
    for f, d, a in [(2140, 0.16, 0.26), (2890, 0.12, 0.22), (3620, 0.1, 0.18), (4580, 0.08, 0.14), (5210, 0.07, 0.12), (6600, 0.05, 0.1)]:
        y += a * np.sin(2 * np.pi * f * t + rng.random() * 6.28) * np.exp(-t / d)
    return np.clip(y, -1, 1) * 0.62


def rip():
    dur = 0.5
    t = t_arr(dur)
    x = t / dur
    nz = rng.standard_normal(len(t))
    band = filt(nz, "bandpass", 900, 6500)
    # roughness: fast random amplitude modulation
    mod = np.abs(filt(rng.standard_normal(len(t)), "lowpass", 90))
    mod = mod / (mod.max() + 1e-9)
    env = np.sin(np.pi * x) ** 0.7 * (1 - 0.35 * x)
    return band * (0.35 + 0.85 * mod) * env * 0.62


def chime(freqs=(1046.5, 1568.0, 2093.0), dur=1.4, vel=0.5):
    t = t_arr(dur)
    y = np.zeros(len(t))
    for i, f in enumerate(freqs):
        d = 0.32 + i * 0.06
        y += np.sin(2 * np.pi * f * t) * np.exp(-t / d) * (1 - i * 0.12)
        y += 0.3 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / (d * 0.5))
    y *= np.minimum(1.0, t / 0.003) * vel
    return y * 0.55


def sparkle():
    dur = 1.3
    t = t_arr(dur)
    y = np.zeros(len(t))
    base = [1568, 2093, 2637, 3136, 3951, 4699, 5274, 6272]
    for k in range(14):
        f = base[rng.integers(0, len(base))]
        start = rng.uniform(0.0, 0.75)
        seg_t = t - start
        d = rng.uniform(0.08, 0.22)
        y += np.where(seg_t >= 0, np.sin(2 * np.pi * f * seg_t) * np.exp(-seg_t / d) * rng.uniform(0.25, 0.6), 0.0)
    return y * 0.36


def win():
    dur = 1.2
    t = t_arr(dur)
    y = np.zeros(len(t))
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5]):
        start = i * 0.07
        seg_t = t - start
        y += np.where(seg_t >= 0, np.sin(2 * np.pi * f * seg_t) * np.exp(-seg_t / 0.38) * (0.7 - i * 0.06), 0.0)
    return y * 0.55


def riser(dur=1.4):
    t = t_arr(dur)
    x = t / dur
    nz = rng.standard_normal(len(t))
    lo = filt(nz, "bandpass", 200, 1200)
    hi = filt(nz, "bandpass", 1000, 7000)
    s = lo * (1 - x) + hi * x
    env = x ** 2.2 * np.minimum(1.0, (dur - t) / 0.02).clip(0, 1)
    f = 150 * 2 ** (x * 2.4)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2 * x
    return (s * 0.8 + tone) * env * 0.55


def error():
    dur = 0.38
    t = t_arr(dur)
    y = np.zeros(len(t))
    for start, end, f in [(0.0, 0.11, 118), (0.19, 0.33, 98)]:
        m = (t >= start) & (t < end)
        tt = t[m] - start
        sq = signal.square(2 * np.pi * f * tt) * 0.5
        sq = filt(sq, "lowpass", 700, order=2)
        y[m] += sq * np.minimum(1.0, tt / 0.004) * np.exp(-tt / 0.09)
    return y * 0.55


def swish():
    dur = 0.32
    t = t_arr(dur)
    x = t / dur
    nz = filt(rng.standard_normal(len(t)), "bandpass", 1200, 7000)
    return nz * np.sin(np.pi * x) ** 3 * 0.5


def thud_soft():
    t = t_arr(0.45)
    f = 48 + 70 * np.exp(-t / 0.06)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    y += filt(rng.standard_normal(len(t)), "lowpass", 900) * np.exp(-t / 0.03) * 0.35
    return np.tanh(y * 1.1) * 0.75


save("click", pan(click(), 0.1))
save("tick", pan(tick(), -0.05))
save("pop", pan(pop(), 0.05))
save("whoosh", pan(whoosh(0.5, True), -0.1))
save("whoosh_down", pan(whoosh(0.45, False), 0.15))
save("stamp", pan(stamp(), 0.0))
save("impact", pan(impact(1.8, False), 0.0))
save("impact_big", pan(impact(2.3, True), 0.0))
save("glass", pan(glass(), 0.2))
save("rip", pan(rip(), -0.1))
save("chime", pan(chime((1046.5, 1568.0, 2093.0), 1.4, 0.55), 0.1))
save("chime_low", pan(chime((523.25, 783.99, 1046.5), 1.6, 0.5), -0.1))
save("sparkle", pan(sparkle(), 0.0))
save("win", pan(win(), 0.0))
save("riser", pan(riser(1.4), 0.0))
save("error", pan(error(), 0.0))
save("swish", pan(swish(), 0.2))
save("thud", pan(thud_soft(), 0.0))
