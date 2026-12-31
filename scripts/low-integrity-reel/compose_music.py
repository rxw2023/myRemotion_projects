"""
Compose and synthesise the original 30s score for《DeepSeek Harness 打不开》.

Everything is generated from scratch with numpy/scipy: no samples, no external
audio, no licensing worries. 120 BPM, 4/4, exactly 30.0s (15 bars, 60 beats).

Sections (beats are 0.5s):
  S0 problem   beats  0-15   tense Dm groove, exits on the exit-3 hit (12.13)
  S1 what      beats 15-26   clap + offbeat bass + 16th arps, LOW stamp (22.93)
  S2 steps     beats 26-40   rolling 16th bass, full groove, step hit (26.53)
  S3 proof     beats 40-52   F-major lift, bells + arps, window hit (45.33)
  S4 sign-off  beats 52-60   half-time resolve, final hit (57.07 = 856f), tail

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
BARS = 15
DUR = BARS * BAR            # 30.0 s
N = int(round(DUR * SR))

SEC_BEATS = [0, 15, 26, 40, 52, 60]   # scene boundaries in beats
VO_INTERVALS = [  # seconds -- used only to duck the music under the voice
    (0.40, 2.75), (2.93, 7.10), (7.73, 9.63), (9.87, 12.60), (13.27, 16.07),
    (16.33, 17.77), (18.00, 19.57), (20.33, 22.33), (22.60, 24.73), (26.20, 28.97),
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
PROG = ["Dm", "Dm", "Bb", "C", "F", "C", "Dm", "Bb", "F", "C", "F", "C", "Bb", "F", "F"]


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
# Build the arrangement — 30.0s / 120 BPM / 15 bars / 60 beats
#   S0  0-15   problem   : 4-on-floor + rim, tense Dm, exit-3 hit at 12.13
#   S1 15-26   what I do : clap + offbeat bass + 16th arps, LOW stamp at 22.93
#   S2 26-40   steps     : rolling 16th bass, full groove, three step hits
#   S3 40-52   proof     : F-major lift, bells + arps, window at 45.33
#   S4 52-60   sign-off  : half-time resolve, final hit at 57.07 (856f)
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
# S0 problem 0..15
drums.add(crash(0.55, 1.6), 0.0)
for b in range(0, 13):
    add_kick(b, 1.0 if b == 0 else 0.92)
for b in [2.75, 7.75, 10.75]:
    add_kick(b, 0.5)
for b in range(13, 15):
    add_kick(b, 0.9)
for b in np.arange(0.0, 15.0, 0.25):
    s = int(round((b % 1.0) * 4))
    v = [0.6, 0.24, 0.44, 0.24][s]
    if b < 4:
        v *= 0.78
    drums.add(hat(v), K(b), 1.0, pan=0.28 if int(round(b * 4)) % 2 else -0.28)
for b in [1, 3, 5, 7, 9, 11, 13]:
    drums.add(clap(0.72), K(b), 1.0)
for b in range(0, 8):
    drums.add(rim(0.3), K(b + 0.5), 1.0, pan=-0.15)
# fill 13..15
for i, b in enumerate(np.arange(13.0, 15.0, 0.25)):
    drums.add(snare(0.28 + 0.62 * (i / 7) ** 1.3), K(b))
fx.add(riser(2.0, 0.85), K(13), 1.0)

# S1 what I do 15..26
drums.add(crash(0.6), K(15))
for b in range(15, 26):
    add_kick(b, 0.98)
    for s in range(4):
        drums.add(hat([0.85, 0.32, 0.55, 0.32][s]), K(b + s * 0.25), 1.0, pan=0.25 if s % 2 else -0.25)
    drums.add(hat(0.42, open_=True), K(b + 0.5), 1.0, pan=0.15)
    if b % 2 == 1:
        drums.add(clap(0.8), K(b))
    if b % 4 == 2:
        add_kick(b + 0.75, 0.5)
for i, b in enumerate(np.arange(25.0, 26.0, 0.25)):
    drums.add(snare(0.35 + 0.55 * (i / 3)), K(b))
fx.add(riser(1.5, 0.8), K(24.5), 1.0)

# S2 steps 26..40
drums.add(crash(0.7), K(26))
for b in range(26, 38):
    add_kick(b, 1.0)
    for s in range(4):
        drums.add(hat([0.95, 0.38, 0.62, 0.38][s]), K(b + s * 0.25), 1.0, pan=0.3 if s % 2 else -0.3)
    drums.add(hat(0.46, open_=True), K(b + 0.5), 1.0)
    if b % 2 == 1:
        drums.add(clap(0.85), K(b))
    if b % 4 == 2:
        add_kick(b + 0.75, 0.55)
for b in range(38, 40):
    add_kick(b, 0.95)
for i, b in enumerate(np.arange(38.0, 40.0, 0.25)):
    drums.add(snare(0.25 + 0.65 * (i / 7) ** 1.3), K(b))
fx.add(riser(2.0, 0.95), K(38), 1.0)

# S3 proof 40..52
drums.add(crash(0.8), K(40))
for b in range(40, 51):
    add_kick(b, 0.95)
    for s in range(4):
        drums.add(hat([0.95, 0.4, 0.66, 0.42][s]), K(b + s * 0.25), 1.0, pan=0.3 if s % 2 else -0.3)
    drums.add(hat(0.5, open_=True), K(b + 0.5), 1.0)
    if b % 2 == 1:
        drums.add(clap(0.82), K(b))
    if b % 4 == 1:
        add_kick(b + 0.75, 0.48)
for i, b in enumerate(np.arange(51.0, 52.0, 0.25)):
    drums.add(snare(0.25 + 0.6 * (i / 3)), K(b))
fx.add(riser(1.0, 0.8), K(51), 1.0)

# S4 sign-off 52..60
drums.add(crash(0.6), K(52))
for b in [52, 53, 54, 56]:
    add_kick(b, 0.9)
for b in range(52, 57):
    for s in range(4):
        drums.add(hat([0.68, 0.3, 0.48, 0.3][s]), K(b + s * 0.25), 1.0, pan=0.25 if s % 2 else -0.25)
for b in [53, 55]:
    drums.add(clap(0.72), K(b))
for i, b in enumerate(np.arange(56.0, 57.0, 0.25)):
    drums.add(snare(0.25 + 0.6 * (i / 3)), K(b))
fx.add(riser(1.0, 0.8), K(56), 1.0)

# ---------- bass ----------
# S0: offbeat 8ths + octave pops
for b in range(0, 15):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.85, 0.42), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.38, 0.48), K(b + 0.75), 1.0)
bass.add(sub_long(hz(CHORDS["Dm"]["root"]), 7.2, 0.42), 0.0)

# S1: offbeat 8ths grow
for b in range(15, 26):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.92, 0.45), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.4, 0.5), K(b + 0.75), 1.0)

# S2: rolling 16ths
for b in range(26, 40):
    root = CHORDS[PROG[b // 4]]["root"]
    for off, octv, v in [(0.0, 0, 0.95), (0.25, 0, 0.62), (0.5, 12, 0.78), (0.75, 0, 0.66)]:
        bass.add(bass_note(hz(root + octv), 0.115, v, 0.75), K(b + off), 1.0)

# S3: bright offbeat 8ths
for b in range(40, 52):
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(bass_note(hz(root), 0.24, 0.94, 0.55), K(b + 0.5), 1.0)
    if b % 2 == 0:
        bass.add(bass_note(hz(root + 12), 0.1, 0.42, 0.6), K(b + 0.75), 1.0)

# S4: half-time roots + final hold
for b in [52, 54, 56]:
    root = CHORDS[PROG[b // 4]]["root"]
    bass.add(sub_long(hz(root), 0.95, 0.75), K(b))
    bass.add(bass_note(hz(root), 0.34, 0.6, 0.45), K(b + 0.5), 1.0)
root_f = CHORDS["F"]["root"]
bass.add(sub_long(hz(root_f), 1.6, 0.95), K(57))
bass.add(sub_long(hz(root_f + 12), 1.3, 0.5), K(57))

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
for beat, m, v in [(2.5, 69, 0.44), (4.5, 74, 0.42), (6.75, 77, 0.46), (8.5, 74, 0.4), (10.5, 77, 0.44), (12.25, 76, 0.4)]:
    p = pluck(hz(m), 0.5, v, 0.5)
    arp.add(p, K(beat), 1.0, pan=0.2)
    rev_send.add(p, K(beat), 0.3)
# S1..S4
arp_range(15, 26, 0.25, 0.42, 0.5)
arp_range(26, 40, 0.25, 0.46, 0.62)
arp_range(40, 52, 0.25, 0.5, 0.75)
arp_range(52, 57, 0.5, 0.38, 0.5)

# ---------- bell melody (F major) ----------
BELL_MELODY = [
    (40.0, 81), (41.0, 84), (42.0, 81), (43.0, 77),
    (44.0, 79), (45.0, 84), (45.5, 79), (46.0, 76), (47.0, 79),
    (48.0, 77), (49.0, 81), (50.0, 86), (51.0, 81),
    (52.0, 81), (53.0, 84), (54.0, 89), (55.0, 84), (56.0, 81),
    (57.07, 89),
]
for beat, m in BELL_MELODY:
    b = bell(hz(m), 1.5, 0.55 if beat < 57 else 0.6)
    bells.add(b, K(beat), 1.0, pan=0.12 if int(beat) % 2 else -0.12)
    rev_send.add(b, K(beat), 0.4)

# ---------- transitions / impacts (frames -> beats) ----------
for beat, vel, note in [
    (0.0, 0.55, "open"),
    (12.13, 0.95, "exit3"),      # 182f  exit 3
    (22.93, 0.85, "stamp"),      # 344f  LOW stamp
    (26.53, 0.9, "steps"),       # 398f  step 1
    (40.0, 0.95, "lift"),        # 600f  proof scene
    (45.33, 0.85, "window"),     # 680f  window back
    (57.07, 1.05, "final"),      # 856f  nameplate
]:
    imp = impact(vel, 110 if note in ("exit3", "final") else 100, 34 if note in ("exit3", "final") else 40, 2.4 if note in ("exit3", "final") else 1.8)
    fx.add(imp, K(beat), 1.0)
    rev_send.add(imp, K(beat), 0.22)
    if note in ("exit3", "lift", "window", "final"):
        drums.add(crash(0.55 if note != "final" else 0.7), K(beat))
        rev_send.add(crash(0.4), K(beat), 0.15)
    else:
        drums.add(crash(0.3), K(beat), 1.0)

# scene wipes (frames 215 / 380 / 590 / 770 -> beats)
for beat in [14.33, 25.33, 39.33, 51.33]:
    fx.add(whoosh(0.7, 0.5), K(beat) - 0.28, 1.0, pan=-0.15)
    fx.add(whoosh(0.55, 0.45), K(beat) - 0.18, 1.0, pan=0.2)

# top-of-section crashes
for beat, v in [(15, 0.6), (26, 0.6), (40, 0.7), (52, 0.5)]:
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
