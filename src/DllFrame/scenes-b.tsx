import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { DllApp } from "./app";
import { NS } from "./state";
import { on } from "./scenes-a";

// ==========================================================================
// 数据链路层第一集《成帧》· s05 ~ s08
// ==========================================================================

const FOOT = on(900);

// --------------------------------------------------------------------------
// S05 · 奇偶校验
// --------------------------------------------------------------------------
const S05_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 2, x: 1230, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1270, y: FOOT, mode: "walk", dur: 16 },
];

const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.04, x: 880, y: 300, dur: 28 },
  { at: 2, z: 1.06, x: 880, y: 300, dur: 24 },
  { at: 4, z: 1.04, x: 900, y: 460, dur: 24 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 1100, y: 250, dur: 22 },
  { at: 4, x: 820, y: 400, dur: 22 },
  { at: 6, x: 1420, y: 860, dur: 22 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "parity",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: 5,
    status: pick(
      f,
      [
        [c(0), "PARITY · 加 1 位，凑总数"],
        [c(2), "ODD / EVEN · 1 的总数"],
        [c(5), "CHECK · 重数一遍"],
        [c(7), "LIMIT · 只检奇数位错"],
      ],
      "PARITY",
    ),
  };
  const actor = useActor(S05_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(6, 6)} name="pop" vol={0.32} />
    </>
  );
};

// --------------------------------------------------------------------------
// S06 · 模 2 除法
// --------------------------------------------------------------------------
const S06_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1230, y: FOOT, mode: "hop", look: "u" },
  { at: 8, x: 1290, y: FOOT, mode: "walk", dur: 16 },
];

const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.04, x: 780, y: 400, dur: 28 },
  { at: 2, z: 1.08, x: 760, y: 380, dur: 24 },
  { at: 5, z: 1.06, x: 800, y: 480, dur: 24 },
  { at: 8, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 260, dur: 22 },
  { at: 6, x: 720, y: 520, dur: 22 },
  { at: 8, x: 1420, y: 860, dur: 22 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "mod2",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(6), 6]], 0),
    done: 6,
    status: pick(
      f,
      [
        [c(0), "MOD 2 · 只异或，不借位"],
        [c(2), "XOR · 1⊕1=0"],
        [c(4), "SHIFT · 右移一位继续"],
        [c(6), "REMAINDER · 比除数少 1 位"],
      ],
      "MOD2",
    ),
  };
  const actor = useActor(S06_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 6)} name="pop" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S07 · CRC 发送方
// --------------------------------------------------------------------------
const S07_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1230, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1280, y: FOOT, mode: "walk", dur: 16 },
];

const S07_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 960, y: 360, dur: 28 },
  { at: 3, z: 1.04, x: 960, y: 420, dur: 24 },
  { at: 5, z: 1.02, x: 900, y: 640, dur: 24 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S07_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 3, x: 1060, y: 420, dur: 22 },
  { at: 5, x: 900, y: 680, dur: 22 },
  { at: 7, x: 1420, y: 860, dur: 22 },
];

export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s07");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "crcTx",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(7), 7]], 0),
    done: 7,
    status: pick(
      f,
      [
        [c(0), "G(x) · 110101"],
        [c(2), "PAD · 补 5 个 0"],
        [c(3), "REMAINDER · 01110"],
        [c(5), "SEND · 数据 + 余数"],
      ],
      "CRC TX",
    ),
  };
  const actor = useActor(S07_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s07.wav")} />
      <Camera shots={S07_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S07_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 6)} name="pop" vol={0.32} />
      <Sfx at={c(5, 6)} name="chime" vol={0.24} />
    </>
  );
};

// --------------------------------------------------------------------------
// S08 · CRC 接收方
// --------------------------------------------------------------------------
const S08_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1230, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1290, y: FOOT, mode: "walk", dur: 16 },
];

const S08_SHOTS: Shot[] = [
  { at: 0, z: 1.04, x: 900, y: 280, dur: 28 },
  { at: 2, z: 1.05, x: 900, y: 400, dur: 24 },
  { at: 4, z: 1.02, x: 900, y: 480, dur: 24 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S08_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 1000, y: 350, dur: 22 },
  { at: 4, x: 800, y: 450, dur: 22 },
  { at: 7, x: 1420, y: 860, dur: 22 },
];

export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s08");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "crcRx",
    step: pick(f, [[c(0), 0], [c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: 8,
    status: pick(
      f,
      [
        [c(0), "RECEIVE · 整帧，不补零"],
        [c(1), "DIVIDE · 同一个 G"],
        [c(2), "REMAINDER 0 · 收下"],
        [c(3), "REMAINDER ≠ 0 · 丢弃"],
      ],
      "CRC RX",
    ),
  };
  const actor = useActor(S08_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s08.wav")} />
      <Camera shots={S08_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S08_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 6)} name="pop" vol={0.32} />
      <Sfx at={c(3, 6)} name="whoosh" vol={0.24} />
      <Sfx at={c(7, 6)} name="chime" vol={0.24} />
    </>
  );
};
