import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { DllApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 数据链路层第一集《成帧》· s00 ~ s04
// ==========================================================================

export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;
const FOOT = on(900);

// --------------------------------------------------------------------------
// S00 · 五个功能
// --------------------------------------------------------------------------
const S00_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 2, x: 1230, y: FOOT, mode: "hop" },
  { at: 5, x: 1270, y: FOOT, mode: "walk", dur: 16 },
];

const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 540, dur: 28 },
  { at: 1, z: 1.06, x: 960, y: 420, dur: 26 },
  { at: 3, z: 1.05, x: 900, y: 480, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 1, x: 1000, y: 250, dur: 24 },
  { at: 3, x: 800, y: 400, dur: 24 },
  { at: 6, x: 1420, y: 860, dur: 24 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "stack",
    step: pick(f, [[c(1), 1], [c(2), 1], [c(4), 2], [c(5), 3], [c(6), 5], [c(7), 6]], 0),
    done: pick(f, [[c(7), 1]], 0),
    status: pick(
      f,
      [
        [c(1), "ENCAPSULATE · 分组 → 帧"],
        [c(2), "WHY · 链路上是连续比特流"],
        [c(4), "FUNCS · 五个"],
        [c(6), "THIS EPISODE · 组帧 + 检错"],
      ],
      "FRAMELAB · READY",
    ),
  };
  const actor = useActor(S00_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="pop" vol={0.3} />
      <Sfx at={c(4, 6)} name="tick" vol={0.3} />
      <Sfx at={c(5, 6)} name="tick" vol={0.3} />
      <Sfx at={c(7, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S01 · 字符计数法
// --------------------------------------------------------------------------
const S01_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1180, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1240, y: FOOT, mode: "walk", dur: 16 },
];

const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.05, x: 900, y: 300, dur: 28 },
  { at: 2, z: 1.08, x: 820, y: 280, dur: 26 },
  { at: 5, z: 1.04, x: 900, y: 480, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 260, dur: 22 },
  { at: 6, x: 800, y: 260, dur: 22 },
  { at: 7, x: 1430, y: 860, dur: 22 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "count",
    step: pick(f, [[c(2), 2], [c(3), 3], [c(4), 4], [c(6), 6]], 0),
    done: 1,
    status: pick(
      f,
      [
        [c(0), "COUNT · 帧头一个长度字段"],
        [c(3), "READ · 读 n 个字符即一帧"],
        [c(5), "DANGER · 计数字段出错"],
        [c(6), "失步 · 把下一帧的头也吃进来"],
      ],
      "COUNT",
    ),
  };
  const actor = useActor(S01_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 6)} name="pop" vol={0.3} />
      <Sfx at={c(6, 6)} name="whoosh" vol={0.26} />
    </>
  );
};

// --------------------------------------------------------------------------
// S02 · 首尾定界字符法
// --------------------------------------------------------------------------
const S02_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1200, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1260, y: FOOT, mode: "walk", dur: 16 },
];

const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.04, x: 900, y: 280, dur: 28 },
  { at: 2, z: 1.08, x: 860, y: 260, dur: 24 },
  { at: 4, z: 1.06, x: 900, y: 400, dur: 24 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 780, y: 250, dur: 22 },
  { at: 4, x: 820, y: 380, dur: 22 },
  { at: 7, x: 1420, y: 860, dur: 22 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "char",
    step: pick(f, [[c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: 2,
    status: pick(
      f,
      [
        [c(0), "FLAG · 首尾定界字符"],
        [c(3), "CONFLICT · 数据里也有 FLAG"],
        [c(4), "ESCAPE · 前面加 ESC"],
        [c(7), "ESC 自身也要转义"],
      ],
      "FLAG",
    ),
  };
  const actor = useActor(S02_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 6)} name="pop" vol={0.32} />
      <Sfx at={c(4, 6)} name="tick" vol={0.3} />
      <Sfx at={c(7, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S03 · 零比特填充法
// --------------------------------------------------------------------------
const S03_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 4, x: 1210, y: FOOT, mode: "hop", look: "u" },
  { at: 7, x: 1260, y: FOOT, mode: "walk", dur: 16 },
];

const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.04, x: 820, y: 260, dur: 28 },
  { at: 3, z: 1.06, x: 800, y: 380, dur: 24 },
  { at: 4, z: 1.05, x: 820, y: 460, dur: 24 },
  { at: 7, z: 1.0, x: 960, y: 520, dur: 26 },
];

const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 3, x: 760, y: 340, dur: 22 },
  { at: 4, x: 820, y: 460, dur: 22 },
  { at: 7, x: 1420, y: 860, dur: 22 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "bit",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(5), 5], [c(7), 7]], 0),
    done: 3,
    status: pick(
      f,
      [
        [c(0), "FLAG · 01111110"],
        [c(2), "RULE · 数据里不许有六个 1"],
        [c(3), "STUFF · 五个 1 插一个 0"],
        [c(5), "UNSTUFF · 接收方删掉"],
      ],
      "STUFFING",
    ),
  };
  const actor = useActor(S03_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 6)} name="pop" vol={0.32} />
      <Sfx at={c(4, 6)} name="tick" vol={0.3} />
      <Sfx at={c(7, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S04 · 违规编码法
// --------------------------------------------------------------------------
const S04_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 4, x: 1220, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1280, y: FOOT, mode: "walk", dur: 16 },
];

const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 960, y: 420, dur: 28 },
  { at: 1, z: 1.06, x: 900, y: 380, dur: 24 },
  { at: 4, z: 1.05, x: 900, y: 460, dur: 24 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 1, x: 900, y: 300, dur: 22 },
  { at: 4, x: 1000, y: 330, dur: 22 },
  { at: 6, x: 1420, y: 860, dur: 22 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "viol",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(6), 6]], 0),
    done: 4,
    status: pick(
      f,
      [
        [c(0), "MANCHESTER · 每比特必跳变"],
        [c(3), "ILLEGAL · 高-高 / 低-低"],
        [c(4), "BOUNDARY · 借非法电平定界"],
        [c(6), "TRADE-OFF · 依赖编码方式"],
      ],
      "VIOLATION",
    ),
  };
  const actor = useActor(S04_BEATS, list);
  return (
    <>
      <Audio src={staticFile("dll-frame/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop>
          <DllApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(4, 6)} name="pop" vol={0.32} />
      <Sfx at={c(6, 6)} name="chime" vol={0.22} />
    </>
  );
};
