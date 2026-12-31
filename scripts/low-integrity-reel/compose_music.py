"""
Compose and synthesise the original 45s score for《DeepSeek Harness 打不开》.

Everything is generated from scratch with numpy/scipy: no samples, no external
audio, no licensing worries. 120 BPM, 4/4, exactly 45.0s (90 beats).

Sections (beats are 0.5s):
  S0 problem   beats  0-23   tense Dm groove, exit-3 hit (12.13), restart (14.8)
  S1 what      beats 23-43   clap + offbeat bass + 16th arps, LOW stamp (38.13)
  S2 steps     beats 43-60   rolling 16th bass, full groove, build into proof
  S3 proof     beats 60-77   F-major lift, bells + arps, window (64.13), banner (71.07), exit0 (73.2)
  S4 sign-off  beats 77-90   half-time resolve, final hit (86.0), tail to 45s

Output: public/low-integrity-reel/score.wav  (48kHz stereo 16-bit)
Also prints section RMS/peak so the mix can be sanity-checked without listening.
"""
import os
import wave

import numpy as np
from scipy import signal

SR = 48000
BPM = 120.0
BEAT = 60.0 / BPM           # 0.5 s
BAR = 4.0 * BEAT            # 2.0 s
BARS = 23
DUR = 45.0                  # 90 beats (22.5 bars), tail trimmed at 45.0s
N = int(round(DUR * SR))

SEC_BEATS = [0, 23, 43, 60, 77, 90]   # scene boundaries in beats
VO_INTERVALS = [  # seconds -- used only to duck the music under the voice
    (0.33, 2.83), (2.93, 7.17), (7.30, 11.20), (11.70, 13.63), (13.77, 16.97),
    (17.13, 20.20), (21.70, 24.23), (24.40, 26.00), (26.17, 27.77), (30.23, 31.80),
    (32.00, 35.40), (35.57, 37.77), (38.67, 41.07), (41.33, 44.03),
]

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "public", "low-integrity-reel")
os.makedirs(OUT_DIR, exist_ok=True)
OUT_PATH = os.path.join(OUT_DIR, "score.wav")

rng = np.random.default_rng(20261231)

CHORDS = {
    "Dm": {"root": 38, "notes": [62, 65, 69]},
    "Bb": {"root": 34, "notes": [58, 62, 65]},
    "F": {"root": 41, "notes": [65, 69, 72]},
    "C": {"root": 36, "notes": [60, 64, 67]},
}
PROG = ["Dm", "Dm", "Bb", "C", "Dm", "Dm", "Bb", "C", "F", "C", "Dm", "Bb", "F", "C", "F", "C", "F", "C", "Bb", "F", "F", "F", "F"]


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def t_arr(dur):
    return np.arange(int(round(dur * SR)), dtype=np.float64) / SR


def bp(x, low, high, order=2):
    sos = signal.butter(order, [low, high], "bp", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, f, "hp", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    sos = signal.butter(order, f, "lp", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


class Bus:
    def __init__(self, name):
        self.name = name
        self.buf = np.zeros((N, 2), dtype=np.float64)

    def add(self, sig, t, gain=1.0, pan=0.0):
        if sig.ndim == 2:
            l, r = sig[:, 0], sig[:, 1]
        else:
            l = sig
            r = sig
            pl = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2.0)
            pr = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2.0)
            l = l * pl
            r = r * pr
        i0 = int(round(t * SR))
        if i0 < 0:
            l, r, i0 = l[-i0:], r[-i0:], 0
        i1 = min(N, i0 + len(l))
        if i1 <= i0:
            return
        self.buf[i0:i1, 0] += l[: i1 - i0] * gain
        self.buf[i0:i1, 1] += r[: i1 - i0] * gain


# ==========================================================================
# Instruments
# ==========================================================================
def kick(vel=1.0, dur=0.42):
    t = t_arr(dur)
    f = 46.0 + 120.0 * np.exp(-t / 0.034)
    ph = 2 * np.pi * np.cumsum(f) / SR
    amp = np.exp(-t / 0.16) * np.minimum(1.0, t / 0.0025)
    body = np.sin(ph) * amp
    click = rng.standard_normal(len(t)) * np.exp(-t / 0.003) * 0.28
    y = np.tanh((body + click) * 1.5) * vel
    return y * 0.82


def clap(vel=1.0):
    n = int(SR * 0.32)
    t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 900, 4200, 2)
    env = np.zeros(n)
    for d in (0.0, 0.011, 0.023):
        env += np.where(t >= d, np.exp(-(t - d) / 0.028), 0.0)
    env += 0.45 * np.exp(-t / 0.11)
    return nz * env * 0.34 * vel


def snare(vel=1.0):
    n = int(SR * 0.24)
    t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 1400, 7000, 2)
    tone = np.sin(2 * np.pi * 188 * t) * np.exp(-t / 0.05)
    env = np.exp(-t / 0.085)
    return (nz * 0.55 * env + tone * 0.35) * vel * 0.6


def hat(vel=1.0, open_=False):
    dur = 0.22 if open_ else 0.06
    n = int(SR * dur)
    t = np.arange(n) / SR
    nz = hp(rng.standard_normal(n), 7500, 3)
    env = np.exp(-t / (0.075 if open_ else 0.016))
    return nz * env * vel * 0.32


def rim(vel=1.0):
    n = int(SR * 0.08)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.012) + np.sin(2 * np.pi * 1560 * t) * np.exp(-t / 0.008) * 0.4
    return y * vel * 0.28


def crash(vel=1.0, dur=2.2):
    n = int(SR * dur)
    t = np.arange(n) / SR
    nz = hp(rng.standard_normal(n), 4200, 2)
    env = np.exp(-t / 0.55) * np.minimum(1.0, t / 0.004)
    return nz * env * vel * 0.24


def tom(freq=110.0, vel=1.0):
    t = t_arr(0.32)
    f = freq * (1 + 0.35 * np.exp(-t / 0.05))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    return y * vel * 0.5


def bass_note(freq, dur, vel=1.0, bright=0.5):
    t = t_arr(dur)
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / max(0.06, dur * 0.95))
    env *= np.minimum(1.0, (dur - t) / 0.012).clip(0, 1)
    sub = np.sin(2 * np.pi * freq * t)
    saw = 2.0 * ((t * freq) % 1.0) - 1.0
    saw = lp(saw, 260 + 900 * bright, 2)
    y = 0.75 * sub + 0.42 * saw
    return np.tanh(y * env * vel * 1.25) * 0.62


def sub_long(freq, dur, vel=1.0):
    t = t_arr(dur)
    env = np.minimum(1.0, t / 0.03) * np.minimum(1.0, (dur - t) / 0.08).clip(0, 1)
    y = np.sin(2 * np.pi * freq * t) + 0.14 * np.sin(4 * np.pi * freq * t)
    return y * env * vel * 0.55


def saw(freq, t, phase=0.0):
    return 2.0 * (((t * freq + phase) % 1.0)) - 1.0


def pad_chord(notes, dur, cutoff, vel=1.0, attack=0.35, release=0.45):
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for i, m in enumerate(notes):
        f = hz(m)
        for j, cents in enumerate((-6, 0, 7)):
            fd = f * 2 ** (cents / 1200)
            s = saw(fd, t, phase=rng.random())
            pan = (-0.55 + 0.55 * j / 2) * (1 if i % 2 == 0 else -1)
            l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
            r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
            out[:, 0] += s * l
            out[:, 1] += s * r
    out[:, 0] = lp(out[:, 0], cutoff, 2)
    out[:, 1] = lp(out[:, 1], cutoff, 2)
    env = np.minimum(1.0, t / attack) * np.minimum(1.0, (dur - t) / release).clip(0, 1)
    return out * env[:, None] * vel * 0.075


def pluck(freq, dur=0.28, vel=1.0, bright=0.6):
    t = t_arr(dur)
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / (dur * 0.38))
    s = saw(freq, t) * 0.55 + np.sin(2 * np.pi * freq * t) * 0.55 + 0.18 * np.sin(4 * np.pi * freq * t)
    s = lp(s, 700 + 2600 * bright, 2)
    return s * env * vel * 0.32


def bell(freq, dur=1.4, vel=1.0):
    t = t_arr(dur)
    mod = np.sin(2 * np.pi * freq * 2.01 * t + 0.3) * (2.4 * np.exp(-t / 0.22))
    y = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t / 0.55) * np.minimum(1.0, t / 0.004)
    y += 0.25 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.25)
    return y * vel * 0.26


def riser(beats_len, vel=1.0):
    dur = beats_len * BEAT
    n = int(SR * dur)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    lo = bp(nz, 250, 1400, 2)
    hi = bp(nz, 1200, 6000, 2)
    x = np.linspace(0, 1, n)
    s = lo * (1 - x) + hi * x
    env = (x ** 2.4) * np.minimum(1.0, (dur - t) / 0.03).clip(0, 1)
    tone_f = 180 * 2 ** (x * 2.2)
    tone = np.sin(2 * np.pi * np.cumsum(tone_f) / SR) * 0.15 * x
    return (s * env + tone * env) * vel * 0.36


def whoosh(vel=1.0, dur=0.55):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = t / dur
    env = np.sin(np.pi * x) ** 2
    nz = bp(rng.standard_normal(n), 400, 5000, 2)
    return nz * env * vel * 0.3


def impact(vel=1.0, sub_from=110.0, sub_to=36.0, dur=2.2):
    t = t_arr(dur)
    f = sub_to + (sub_from - sub_to) * np.exp(-t / 0.11)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55)
    sub *= np.minimum(1.0, t / 0.002)
    nz = rng.standard_normal(len(t)) * np.exp(-t / 0.16) * 0.5
    nz = lp(nz, 3000, 2)
    body = np.tanh((sub * 1.2 + nz)) * 0.9
    return body * vel * 0.62


# ==========================================================================
# Build the arrangement — 45.0s / 120 BPM / 90 beats
#   S0 problem  0-23   : 4-on-floor + rim; exit-3 hit at 12.13, restart at 14.8
#   S1 what    23-43   : clap + offbeat bass + 16th arps; LOW stamp at 38.13
#   S2 steps   43-60   : rolling 16th bass, full groove, build into proof
#   S3 proof   60-77   : F-major lift, bells + arps; window 64.13, banner 71.07, exit0 73.2
#   S4 sign    77-90   : half-time resolve; final hit at 86.0, tail to 45s
# ==========================================================================
drums = Bus("drums")
bass = Bus("bass")
pads = Bus("pads")
arp = Bus("arp")
bells = Bus("bells")
fx = Bus("fx")
rev_send = Bus("rev")

kick_times = []
K = lambda b: b * BEAT  # beats -> seconds


def add_kick(beat, vel=1.0):
    kick_times.append(K(beat))
    drums.add(kick(vel), K(beat), 1.0)


# ---------- drums ----------
# S0 problem 0..23
drums.add(crash(0.55, 1.6), 0.0)
for b in range(0, 23):
    add_kick(b, 1.0 if b in (0, 13) else 0.92)
for b in [2.75, 7.75, 10.75, 14.75, 18.75, 21.75]:
    add_kick(b, 0.5)
for b in np.arange(0.0, 23.0, 0.25):
    s = int(round((b % 1.0) * 4))
    v = [0.6, 0.24, 0.44, 0.24][s]
    if b < 4:
        v *= 0.78
    drums.add(hat(v), K(b), 1.0, pan=0.28 if int(round(b * 4)) % 2 else -0.28)
for b in range(1, 23, 2):
    drums.add(clap(0.72), K(b), 1.0)
for b in range(0, 12):
    drums.add(rim(0.3), K(b + 0.5), 1.0, pan=-0.15)
for b in range(13, 23):
    drums.add(hat(0.42, open_=True), K(b + 0.5), 1.0)
# fill 21..23
for i, b in enumerate(np.arange(21.0, 23.0, 0.25)):
    drums.add(snare(0.28 + 0.62 * (i / 7) ** 1.3), K(b))
fx.add(riser(2.0, 0.85), K(21), 1.0)

# S1 what 23..43
drums.add(crash(0.6), K(23))
for b in range(23, 43):
    add_kick(b, 0.98)
    for s in range(4):
        drums.add(hat([0.85, 0.32, 0.55, 0.32][s]), K(b + s * 0.25), 1.0, pan=0.25 if s % 2 else -0.25)
    drums.add(hat(0.42, open_=True), K(b + 0.5), 1.0, pan=0.15)
    if b % 2 == 1:
        drums.add(clap(0.8), K(b))
    if b % 4 == 2:
        add_kick(b + 0.75, 0.5)
for i, b in enumerate(np.arange(42.0, 43.0, 0.25)):
    drums.add(snare(0.35 + 0.55 * (i / 3)), K(b))
fx.add(riser(1.5, 0.8), K(41.5), 1.0)

# S2 steps 43..60
drums.add(crash(0.7), K(43))
for b in range(43, 58):
    add_kick(b, 1.0)
    for s in range(4):
        drums.add(hat([0.95, 0.38, 0.62, 0.38][s]), K(b + s * 0.25), 1.0, pan=0.3 if s % 2 else -0.3)
    drums.add(hat(0.46, open_=True), K(b + 0.5), 1.0)
    if b % 2 == 1:
        drums.add(clap(0.85), K(b))
    if b % 4 == 2:
        add_kick(b + 0.75, 0.55)
for b in range(58, 60):
    add_kick(b, 0.95)
for i, b in enumerate(np.arange(58.0, 60.0, 0.25)):
    drums.add(snare(0.25 + 0.65 * (i / 7) ** 1.3), K(b))
fx.add(riser(2.0, 0.95), K(58), 1.0)

# S3 proof 60..77
drums.add(crash(0.8), K(60))
for b in range(60, 75):
    add_kick(b, 0.95)
    for s in range(4):
        drums.add(hat([0.95, 0.4, 0.66, 0.42][s]), K(b + s * 0.25), 1.0, pan=0.3 if s % 2 else -0.3)
    drums.add(hat(0.5, open_=True), K(b + 0.5), 1.0)
    if b % 2 == 1:
        drums.add(clap(0.82), K(b))
    if b % 4 == 1:
        add_kick(b + 0.75, 0.48)
for b in range(75, 77):
    add_kick(b, 0.95)
for i, b in enumerate(np.arange(75.0, 77.0, 0.25)):
    drums.add(snare(0.25 + 0.65 * (i / 7) ** 1.3), K(b))
fx.add(riser(2.0, 0.9), K(75), 1.0)

# S4 sign-off 77..90
drums.add(crash(0.6), K(77))
for b in [77, 78, 80, 82, 84, 85]:
    add_kick(b, 0.9)
for b in [79, 83]:
    drums.add(clap(0.72), K(b))
for b in range(77, 86):
    for s in range(4):
        drums.add(hat([0.66, 0.26, 0.46, 0.26][s]), K(b + s * 0.25), 1.0, pan=0.25 if s % 2 else -0.25)
for i, b in enumerate(np.arange(85.0, 86.0, 0.25)):
    drums.add(snare(0.25 + 0.6 * (i / 3)), K(b))
fx.add(riser(1.0, 0.8), K(85), 1.0)

# ---------- bass ----------
# S0: offbeat 8ths + octave pops, sub drone under the first two bars
for b in range(0, 23):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.85, 0.42), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.38, 0.48), K(b + 0.75), 1.0)
bass.add(sub_long(hz(CHORDS["Dm"]["root"]), 7.9, 0.42), 0.0)

# S1: offbeat 8ths grow
for b in range(23, 43):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.92, 0.45), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.4, 0.5), K(b + 0.75), 1.0)

# S2: rolling 16ths, then 8th build
for b in range(43, 58):
    root = CHORDS[PROG[b // 4]]["root"]
    for off, octv, v in [(0.0, 0, 0.95), (0.25, 0, 0.62), (0.5, 12, 0.78), (0.75, 0, 0.66)]:
        bass.add(bass_note(hz(root + octv), 0.115, v, 0.75), K(b + off), 1.0)
for b in range(58, 60):
    root = CHORDS[PROG[b // 4]]["root"]
    for s in range(4):
        bass.add(bass_note(hz(root), 0.11, 0.55 + 0.1 * s, 0.6), K(b + s * 0.25), 1.0)

# S3: bright offbeat 8ths
for b in range(60, 77):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.94, 0.55), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.42, 0.6), K(b + 0.75), 1.0)

# S4: half-time roots + final hold
for b in [77, 79, 81, 83, 84]:
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(sub_long(hz(root), 0.95, 0.75), K(b))
    bass.add(bass_note(hz(root), 0.34, 0.6, 0.45), K(b + 0.5), 1.0)
root_f = CHORDS["F"]["root"]
bass.add(sub_long(hz(root_f), 3.2, 0.95), K(86))
bass.add(sub_long(hz(root_f + 12), 2.8, 0.5), K(86))

# ---------- pads ----------
def section_gain(beat, table):
    for i in range(len(SEC_BEATS) - 1):
        if SEC_BEATS[i] <= beat < SEC_BEATS[i + 1]:
            return table[i]
    return table[-1]


PAD_VEL = [0.55, 0.85, 0.9, 1.1, 1.0]
PAD_CUT = [800, 1500, 1700, 2500, 1900]
for bar in range(BARS):
    chord = CHORDS[PROG[bar]]
    beat = bar * 4
    vel = section_gain(beat, PAD_VEL)
    cut = section_gain(beat, PAD_CUT)
    dur = BAR + 0.45
    pc = pad_chord(chord["notes"], dur, cut, vel, attack=0.28, release=0.55)
    pads.add(pc, bar * BAR, 1.0)
    rev_send.add(pc, bar * BAR, 0.35)

# ---------- arp ----------
ARP_PAT = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 2]
ARP_PAT_8 = [0, 2, 1, 2, 0, 2, 1, 2]


def arp_range(beat_from, beat_to, step, vel, bright, octave=12, gain=1.0):
    pat = ARP_PAT if step == 0.25 else ARP_PAT_8
    beat = beat_from
    i = 0
    while beat < beat_to - 1e-9:
        bar = min(int(beat // 4), BARS - 1)
        chord = CHORDS[PROG[bar]]["notes"]
        idx = pat[i % len(pat)]
        f = hz(chord[idx] + octave)
        accent = 1.0 if i % 4 == 0 else (0.78 if i % 2 == 0 else 0.56)
        p = pluck(f, dur=0.26 if step == 0.25 else 0.34, vel=vel * accent, bright=bright)
        pan = -0.35 if i % 2 == 0 else 0.35
        arp.add(p, K(beat), gain, pan=pan)
        rev_send.add(p, K(beat), 0.18 * gain)
        beat += step
        i += 1


# S0: sparse plucks
for beat, m, v in [(2.5, 69, 0.44), (4.5, 74, 0.42), (6.75, 77, 0.46), (8.5, 74, 0.4), (10.5, 77, 0.44), (12.25, 76, 0.4), (14.5, 69, 0.4), (16.5, 74, 0.42), (18.5, 77, 0.44), (20.25, 74, 0.4)]:
    p = pluck(hz(m), 0.5, v, 0.5)
    arp.add(p, K(beat), 1.0, pan=0.2)
    rev_send.add(p, K(beat), 0.3)
# S1..S4
arp_range(23, 43, 0.25, 0.42, 0.5)
arp_range(43, 58, 0.25, 0.46, 0.62)
arp_range(60, 77, 0.25, 0.5, 0.75)
arp_range(77, 86, 0.5, 0.38, 0.5)

# ---------- bell melody (F major) ----------
BELL_MELODY = [
    (60.0, 79), (60.5, 84), (61.0, 79), (62.0, 76), (63.0, 79),
    (64.13, 81), (65.0, 84), (66.0, 81), (67.0, 77),
    (68.0, 79), (69.0, 84), (70.0, 79), (71.07, 76),
    (72.0, 77), (73.2, 81), (74.0, 86), (75.0, 81),
    (77.0, 81), (78.0, 84), (79.0, 89), (80.5, 84), (82.0, 81), (83.0, 84), (84.0, 89), (85.0, 84), (86.0, 89),
]
for beat, m in BELL_MELODY:
    b = bell(hz(m), 1.5, 0.55 if beat < 77 else 0.58)
    bells.add(b, K(beat), 1.0, pan=0.12 if int(beat) % 2 else -0.12)
    rev_send.add(b, K(beat), 0.4)

# ---------- transitions / impacts (frames -> beats) ----------
for beat, vel, note in [
    (0.0, 0.55, "open"),
    (12.13, 0.95, "exit3"),      # 182f  exit 3
    (14.8, 0.7, "restart"),      # 222f  重启前后
    (23.0, 0.85, "what"),        # 345f  S1 in
    (38.13, 0.9, "stamp"),       # 572f  LOW stamp
    (43.0, 0.85, "steps"),       # 645f  S2 in
    (60.0, 0.95, "lift"),        # 900f  S3 in
    (64.13, 0.85, "window"),     # 962f  window back
    (71.07, 0.75, "banner"),     # 1066f 窗口回来了
    (73.2, 0.7, "exit0"),        # 1098f exit 0
    (86.0, 1.05, "final"),       # 1296f brand plate
]:
    imp = impact(vel, 110 if note in ("exit3", "final") else 100, 34 if note in ("exit3", "final", "exit0") else 40, 2.4 if note in ("exit3", "final") else 1.8)
    fx.add(imp, K(beat), 1.0)
    rev_send.add(imp, K(beat), 0.22)
    if note in ("exit3", "what", "lift", "window", "final"):
        drums.add(crash(0.55 if note != "final" else 0.7), K(beat))
        rev_send.add(crash(0.4), K(beat), 0.15)
    else:
        drums.add(crash(0.3), K(beat), 1.0)

# scene wipes (frames 335 / 635 / 890 / 1145 -> beats)
for beat in [22.33, 42.33, 59.33, 76.33]:
    fx.add(whoosh(0.7, 0.5), K(beat) - 0.28, 1.0, pan=-0.15)
    fx.add(whoosh(0.55, 0.45), K(beat) - 0.18, 1.0, pan=0.2)

# top-of-section crashes
for beat, v in [(23, 0.6), (43, 0.6), (60, 0.7), (77, 0.5)]:
    drums.add(crash(v, 2.0), K(beat))
    rev_send.add(crash(v * 0.6, 2.0), K(beat), 0.2)


# ==========================================================================
# Mixdown
# ==========================================================================
# sidechain envelope from all kicks
sck = np.ones(N)
for t0 in kick_times:
    i0 = int(round(t0 * SR))
    if i0 >= N:
        continue
    ln = int(0.4 * SR)
    tt = np.arange(min(ln, N - i0)) / SR
    duck = 1.0 - 0.5 * np.exp(-tt / 0.085)
    sck[i0:i0 + len(tt)] = np.minimum(sck[i0:i0 + len(tt)], duck)
sck = sck[:, None]

bass_bus = bass.buf * (0.55 + 0.45 * sck)
pads_bus = pads.buf * (0.45 + 0.55 * sck)
arp_bus = arp.buf * (0.55 + 0.45 * sck)

# ping-pong delay on the arp bus (dotted 8th = 0.375s)
delay = int(0.375 * SR)
wet = np.zeros_like(arp_bus)
src = arp_bus.copy()
for k in range(1, 4):
    g = 0.32 ** k
    shift = delay * k
    if shift >= N:
        break
    seg = src[: N - shift]
    if k % 2 == 1:
        wet[shift:, 0] += seg[:, 1] * g
        wet[shift:, 1] += seg[:, 0] * g * 0.5
    else:
        wet[shift:, 0] += seg[:, 0] * g * 0.8
        wet[shift:, 1] += seg[:, 1] * g
arp_bus = arp_bus + wet * 0.8
rev_send.buf += wet * 0.25

# reverb: stereo exponential-decay noise impulse response
ir_dur = 1.9
ir_n = int(ir_dur * SR)
ir_t = np.arange(ir_n) / SR
ir = rng.standard_normal((ir_n, 2)) * np.exp(-ir_t / 0.42)[:, None]
ir = np.stack([hp(ir[:, 0], 240, 2), hp(ir[:, 1], 240, 2)], axis=1)
ir = np.stack([lp(ir[:, 0], 6500, 2), lp(ir[:, 1], 6500, 2)], axis=1)
ir[: int(0.012 * SR)] = 0.0
ir /= np.sqrt((ir ** 2).sum(axis=0, keepdims=True)) + 1e-9

rev = np.zeros((N, 2))
for ch in range(2):
    conv = signal.fftconvolve(rev_send.buf[:, ch], ir[:, ch], mode="full")[:N]
    rev[:, ch] = conv
rev *= 0.38

mix = drums.buf + bass_bus + pads_bus + arp_bus + bells.buf + fx.buf + rev

# gentle master highpass & glue
mix[:, 0] = hp(mix[:, 0], 28, 2)
mix[:, 1] = hp(mix[:, 1], 28, 2)

# duck under voice-over
vo_env = np.zeros(N)
for a, b in VO_INTERVALS:
    i0, i1 = int(a * SR), min(N, int(b * SR))
    vo_env[i0:i1] = 1.0
kern = signal.windows.hann(int(0.16 * SR))
kern /= kern.sum()
vo_env = signal.fftconvolve(vo_env, kern, mode="same")
vo_env = np.clip(vo_env, 0, 1)[:, None]
mix *= 1.0 - 0.36 * vo_env

# normalise / soft-clip
peak = np.abs(mix).max()
mix = mix / peak * 0.95
drive = 1.15
mix = np.tanh(mix * drive) / np.tanh(drive) * 0.92
# fade in/out
fi = int(0.03 * SR)
fo = int(0.9 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.3
mix = np.clip(mix, -0.98, 0.98)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


print(f"score: {DUR:.1f}s  peak {np.abs(mix).max():.3f}  rms {rms_db(mix):.1f} dBFS")
names = ["S0 problem", "S1 what", "S2 steps", "S3 proof", "S4 sign"]
for i, nm in enumerate(names):
    a = int(K(SEC_BEATS[i]) * SR)
    b = int(K(SEC_BEATS[i + 1]) * SR)
    seg = mix[a:b]
    print(f"  {nm:11s} rms {rms_db(seg):6.1f} dB  peak {np.abs(seg).max():.2f}")

pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(OUT_PATH, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT_PATH, os.path.getsize(OUT_PATH), "bytes")
