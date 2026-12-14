"""把 remotion 的帧序列 + 各场景旁白，合成 mp4。

为什么不用 remotion 自己编码：本机 MinGW 构建的 remotion.exe / ffmpeg.exe 一启动就
0xC0000005，只有 PyAV 里的 FFmpeg 库（MSVC 编译，直接加载 DLL）能用。

用法:
  python scripts/encode_frames.py --comp PhySignal
  python scripts/encode_frames.py --comp PhySwitch
  python scripts/encode_frames.py --comp PhySwitch --limit 300   # 只编前 300 帧

输入:
  out/seq-<kebab>/seg*/element-<frame>.jpeg   （render --sequence 的产物；没有则退回 out/seq）
  public/<kebab>/s00..sNN.wav                  （一句一请求的旁白，已按秒对齐）
  public/shared/bgm.mp3                        （全片底噪，0.05）
  public/shared/ls-sfx/*.wav                   （8-bit 拟音，挂在字幕节拍上）
  src/<Comp>/timings.ts                        （帧数与逐句起点，脚本直接解析，不手抄）

输出:
  out/<kebab>.mp4   H.264 + AAC 48k stereo 30fps
"""
import glob
import os
import re
import sys
import wave

import av
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
SR = 48000
TRANSITION = 8
BGM_VOL = 0.05

COMP = "PhySignal"
for i, a in enumerate(sys.argv):
    if a == "--comp":
        COMP = sys.argv[i + 1]

KEBAB = re.sub(r"(?<!^)(?=[A-Z])", "-", COMP).lower()
SEG_DIR = os.path.join(ROOT, "out", f"seq-{KEBAB}")
if not os.path.isdir(SEG_DIR):
    SEG_DIR = os.path.join(ROOT, "out", "seq")
OUT = os.path.join(ROOT, "out", f"{KEBAB}.mp4")
TS = os.path.join(ROOT, "src", COMP, "timings.ts")
AUDIO_DIR = os.path.join(ROOT, "public", KEBAB)

# 音效：(场景序号, 第几句字幕, 名字, 音量)；偏移 +4 帧，和 scenes.tsx 里 <Sfx at={cd(i, 4)}> 一致
SFX_BY_COMP = {
    "PhySignal": {
        0: [(2, "tick", 0.28), (7, "chime", 0.22)],
        1: [(1, "tick", 0.28), (6, "pop", 0.30)],
        2: [(1, "tick", 0.28), (4, "pop", 0.30)],
        3: [(1, "pop", 0.30), (6, "tick", 0.28)],
        4: [(2, "tick", 0.28), (6, "chime", 0.22)],
        5: [(2, "tick", 0.28), (5, "pop", 0.30)],
        6: [(2, "tick", 0.28), (5, "pop", 0.30), (8, "tick", 0.28), (10, "pop", 0.26)],
        7: [(1, "tick", 0.28), (5, "chime", 0.22)],
        8: [(1, "tick", 0.28), (5, "pop", 0.30), (9, "chime", 0.24)],
    },
    "PhySwitch": {
        0: [(2, "tick", 0.28), (5, "pop", 0.30), (7, "chime", 0.22)],
        1: [(1, "tick", 0.28), (4, "pop", 0.30)],
        2: [(1, "tick", 0.28), (6, "pop", 0.30), (9, "chime", 0.22)],
        3: [(2, "tick", 0.28), (4, "pop", 0.30), (6, "chime", 0.22)],
        4: [(1, "tick", 0.28), (6, "pop", 0.30)],
        5: [(1, "tick", 0.28), (5, "pop", 0.30), (8, "chime", 0.22)],
        6: [(2, "tick", 0.28), (6, "pop", 0.30), (9, "chime", 0.24)],
    },
    "NetStack": {
        0: [(2, "tick", 0.28), (5, "pop", 0.30), (7, "chime", 0.22)],
        1: [(1, "tick", 0.28), (5, "pop", 0.30)],
        2: [(1, "tick", 0.28), (4, "pop", 0.30), (7, "chime", 0.22)],
        3: [(1, "tick", 0.28), (3, "pop", 0.30)],
        4: [(2, "tick", 0.28), (4, "pop", 0.30), (7, "chime", 0.22)],
        5: [(1, "tick", 0.28), (5, "pop", 0.30)],
        6: [(2, "tick", 0.28), (4, "pop", 0.30), (8, "chime", 0.22)],
        7: [(1, "tick", 0.28), (5, "pop", 0.30)],
        8: [(1, "tick", 0.28), (4, "pop", 0.30), (9, "chime", 0.22)],
        9: [(1, "tick", 0.28), (6, "pop", 0.30), (8, "chime", 0.24)],
    },
    "AppLayer": {
        0: [(2, "tick", 0.28), (5, "pop", 0.30), (7, "chime", 0.22)],
        1: [(1, "tick", 0.28), (4, "pop", 0.30), (8, "chime", 0.22)],
        2: [(1, "tick", 0.28), (5, "pop", 0.30), (9, "chime", 0.22)],
        3: [(2, "tick", 0.28), (4, "pop", 0.30), (8, "chime", 0.22)],
        4: [(1, "tick", 0.28), (4, "pop", 0.30)],
        5: [(1, "tick", 0.28), (4, "pop", 0.30), (8, "chime", 0.22)],
        6: [(1, "tick", 0.28), (5, "pop", 0.30), (8, "chime", 0.22)],
        7: [(1, "tick", 0.28), (4, "pop", 0.30)],
        8: [(1, "tick", 0.28), (6, "pop", 0.30), (8, "chime", 0.22)],
        9: [(2, "tick", 0.28), (6, "pop", 0.30), (8, "chime", 0.22)],
        10: [(1, "tick", 0.28), (5, "pop", 0.30), (8, "chime", 0.24)],
    },
}
SFX = SFX_BY_COMP.get(COMP, {})


def parse_timings():
    txt = open(TS, encoding="utf-8").read()
    cue_block = txt.split("export const CUES")[1].split("export const SCENE_FRAMES")[0]
    starts = {}
    for sid, body in re.findall(r"(s\d\d):\s*\[(.*?)\n  \]", cue_block, re.S):
        starts[sid] = [int(x) for x in re.findall(r"start:\s*(\d+)", body)]

    frame_block = txt.split("export const SCENE_FRAMES")[1].split("export const SCENE_ORDER")[0]
    frames = {m[0]: int(m[1]) for m in re.findall(r"(s\d\d):\s*(\d+)", frame_block)}

    order = re.search(r"SCENE_ORDER\s*=\s*\[(.*?)\]", txt, re.S)[1]
    sids = re.findall(r"(s\d\d)", order)
    return sids, frames, starts


def resample(x, src_sr, dst_sr=SR):
    if src_sr == dst_sr:
        return x.astype(np.float32)
    n = int(round(len(x) * dst_sr / src_sr))
    src_idx = np.arange(len(x), dtype=np.float64)
    dst_idx = np.arange(n, dtype=np.float64) * (src_sr / dst_sr)
    return np.interp(dst_idx, src_idx, x).astype(np.float32)


def read_wav(path):
    with wave.open(path) as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        sw = w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if sw == 2:
        data = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
    elif sw == 1:
        data = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    else:
        data = np.frombuffer(raw, dtype="<i4").astype(np.float32) / 2147483648.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return resample(data, sr)


def read_mp3(path):
    """用 PyAV 解码 mp3，返回单声道 float32 @ SR。"""
    out = []
    with av.open(path) as c:
        rs = av.AudioResampler(format="fltp", layout="mono", rate=SR)
        for frame in c.decode(audio=0):
            for f in rs.resample(frame):
                out.append(f.to_ndarray()[0])
        for f in rs.resample(None):
            out.append(f.to_ndarray()[0])
    return np.concatenate(out).astype(np.float32) if out else np.zeros(0, np.float32)


def build_audio(sids, frames, starts):
    offsets, acc = [], 0
    for i, sid in enumerate(sids):
        offsets.append(acc)
        acc += frames[sid] - (TRANSITION if i < len(sids) - 1 else 0)
    total_frames = acc
    total_samples = int(round(total_frames / FPS * SR)) + SR // 2
    mix = np.zeros((2, total_samples), dtype=np.float32)

    def place(samples, start_frame, gain=1.0):
        s0 = int(round(start_frame / FPS * SR))
        if s0 >= total_samples:
            return
        seg = samples[: total_samples - s0] * gain
        mix[0, s0 : s0 + len(seg)] += seg
        mix[1, s0 : s0 + len(seg)] += seg

    for i, sid in enumerate(sids):
        wav = os.path.join(AUDIO_DIR, f"{sid}.wav")
        if os.path.exists(wav):
            place(read_wav(wav), offsets[i])

    for i, items in SFX.items():
        for cue_i, name, vol in items:
            p = os.path.join(ROOT, "public", "shared", "ls-sfx", f"{name}.wav")
            if not os.path.exists(p) or cue_i >= len(starts[sids[i]]):
                continue
            place(read_wav(p), offsets[i] + starts[sids[i]][cue_i] + 4, vol)

    bgm_path = os.path.join(ROOT, "public", "shared", "bgm.mp3")
    if os.path.exists(bgm_path):
        bgm = read_mp3(bgm_path)
        if len(bgm) > 0:
            reps = int(np.ceil(total_samples / len(bgm)))
            bgm = np.tile(bgm, reps)[:total_samples]
            env = np.ones(total_samples, dtype=np.float32) * BGM_VOL
            fade_in = int(3 * SR)
            fade_out = int(6 * SR)
            env[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
            env[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)
            mix[0] += bgm * env
            mix[1] += bgm * env

    np.clip(mix, -1.0, 1.0, out=mix)
    return mix, total_frames


def collect_frames():
    table = {}
    for p in glob.glob(os.path.join(SEG_DIR, "*", "element-*.jpeg")):
        m = re.search(r"element-(\d+)\.jpeg$", os.path.basename(p))
        if m:
            table[int(m.group(1))] = p
    return table


def main():
    limit = None
    if "--limit" in sys.argv:
        limit = int(sys.argv[sys.argv.index("--limit") + 1])

    sids, frames, starts = parse_timings()
    mix, total_frames = build_audio(sids, frames, starts)
    table = collect_frames()
    n_frames = limit or total_frames
    missing = [f for f in range(n_frames) if f not in table]
    print(f"帧数 {total_frames}，本次编码 {n_frames}，已渲染 {len(table)}，缺 {len(missing)}")
    if missing:
        print("缺帧示例:", missing[:8], "…" if len(missing) > 8 else "")
        return 1

    out_path = OUT if limit is None else OUT.replace(".mp4", "-test.mp4")
    container = av.open(out_path, "w")

    v = container.add_stream("libx264", rate=FPS)
    v.width, v.height = 1920, 1080
    v.pix_fmt = "yuv420p"
    v.options = {"crf": "18", "preset": "veryfast", "x264-params": "keyint=60"}

    a = container.add_stream("aac", rate=SR)
    a.layout = "stereo"
    a.bit_rate = 192000

    # 音频先写：分块喂，pts 让编码器自己数
    n_samples = int(round(n_frames / FPS * SR))
    chunk = 1024
    pos = 0
    while pos < n_samples:
        block = mix[:, pos : pos + chunk]
        if block.shape[1] < chunk:
            block = np.pad(block, ((0, 0), (0, chunk - block.shape[1])))
        af = av.AudioFrame.from_ndarray(np.ascontiguousarray(block), format="fltp", layout="stereo")
        af.sample_rate = SR
        for pkt in a.encode(af):
            container.mux(pkt)
        pos += chunk
    for pkt in a.encode(None):
        container.mux(pkt)

    for f in range(n_frames):
        img = Image.open(table[f]).convert("RGB")
        vf = av.VideoFrame.from_image(img)
        vf.pts = f
        for pkt in v.encode(vf):
            container.mux(pkt)
        if f % 300 == 0:
            print(f"  视频 {f}/{n_frames}", flush=True)
    for pkt in v.encode(None):
        container.mux(pkt)
    container.close()

    print("完成:", out_path, round(os.path.getsize(out_path) / 1024 / 1024, 1), "MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
