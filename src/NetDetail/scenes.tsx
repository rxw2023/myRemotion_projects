import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetDetailApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 《路由细节》· s00 ~ s06
// ==========================================================================

export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;
const FOOT = on(900);

const S00_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 340, dur: 28 },
  { at: 3, z: 1.04, x: 900, y: 480, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 1100, y: 300, dur: 24 },
  { at: 6, x: 1420, y: 860, dur: 24 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "why",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(4), 4], [c(6), 6]], 0),
    done: 0,
    status: pick(
      f,
      [
        [c(1), "THREE QUESTIONS · 环 / 邻居 / 会话"],
        [c(2), "回顾 · 距离 / 链路 / 路径"],
        [c(6), "先看 RIP 的环"],
      ],
      "NETDETAIL · READY",
    ),
  };
  const actor = useActor(S00_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.28} />
      <Sfx at={c(2, 6)} name="pop" vol={0.28} />
    </>
  );
};

const S01_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 280, dur: 28 },
  { at: 3, z: 1.04, x: 900, y: 400, dur: 26 },
  { at: 8, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 800, y: 250, dur: 22 },
  { at: 5, x: 1100, y: 400, dur: 22 },
  { at: 8, x: 900, y: 620, dur: 22 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "ripfix",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(5), 5], [c(8), 8], [c(10), 10]], 0),
    done: pick(f, [[c(0), 0], [c(1), 1], [c(5), 2], [c(9), 3]], 0),
    status: pick(
      f,
      [
        [c(0), "LOOP · 学来的路由又发回去"],
        [c(2), "SPLIT HORIZON · 不原路发回"],
        [c(5), "POISON REVERSE · 写 16"],
        [c(8), "TRIGGERED UPDATE · 立刻通告"],
      ],
      "RIP",
    ),
  };
  const actor = useActor(S01_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(5, 4)} name="pop" vol={0.3} />
      <Sfx at={c(8, 4)} name="whoosh" vol={0.24} />
    </>
  );
};

const S02_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 880, y: 320, dur: 28 },
  { at: 4, z: 1.03, x: 880, y: 460, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 220, dur: 22 },
  { at: 6, x: 1180, y: 260, dur: 22 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "ospfpkt",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7], [c(8), 8], [c(9), 9]], 0),
    done: pick(f, [[c(0), 3], [c(6), 4], [c(8), 5]], 3),
    status: pick(
      f,
      [
        [c(0), "OSPF · 五种分组"],
        [c(1), "HELLO · 10 s / 40 s"],
        [c(3), "DD · 报目录"],
        [c(4), "LSR / LSU · 要 / 送"],
        [c(6), "LSACK · 确认"],
        [c(8), "IP 协议号 89"],
      ],
      "OSPF PKT",
    ),
  };
  const actor = useActor(S02_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.28} />
      <Sfx at={c(5, 4)} name="pop" vol={0.3} />
      <Sfx at={c(9, 6)} name="chime" vol={0.2} />
    </>
  );
};

const S03_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 270, dur: 28 },
  { at: 4, z: 1.03, x: 880, y: 440, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 900, y: 250, dur: 22 },
  { at: 5, x: 800, y: 460, dur: 22 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "area",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(5), 5], [c(7), 7]], 0),
    done: pick(f, [[c(0), 5], [c(4), 6], [c(6), 7]], 5),
    status: pick(
      f,
      [
        [c(0), "AREA · 分区"],
        [c(1), "AREA 0 · 骨干"],
        [c(2), "ABR · 区域边界路由器"],
        [c(5), "LSA 1 / 2 / 3"],
      ],
      "AREA",
    ),
  };
  const actor = useActor(S03_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="pop" vol={0.28} />
      <Sfx at={c(5, 4)} name="tick" vol={0.28} />
    </>
  );
};

const S04_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 880, y: 320, dur: 28 },
  { at: 4, z: 1.04, x: 880, y: 380, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 230, dur: 22 },
  { at: 6, x: 1200, y: 300, dur: 22 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "bgppkt",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(0), 7], [c(7), 8]], 7),
    status: pick(
      f,
      [
        [c(0), "BGP · TCP 179"],
        [c(2), "OPEN · 建会话"],
        [c(3), "UPDATE · 通告 / 撤销"],
        [c(5), "KEEPALIVE · 60 s"],
        [c(6), "NOTIFICATION · 报错"],
      ],
      "BGP PKT",
    ),
  };
  const actor = useActor(S04_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.28} />
      <Sfx at={c(3, 4)} name="pop" vol={0.3} />
    </>
  );
};

const S05_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 940, y: 300, dur: 28 },
  { at: 4, z: 1.03, x: 900, y: 400, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 270, dur: 22 },
  { at: 5, x: 1150, y: 270, dur: 22 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "bgpstate",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(0), 8], [c(6), 9]], 8),
    status: pick(
      f,
      [
        [c(0), "FSM · 六个状态"],
        [c(2), "CONNECT · 建 TCP"],
        [c(3), "ACTIVE · 重试中"],
        [c(4), "OPENSENT · 等回应"],
        [c(6), "ESTABLISHED · 传路由"],
      ],
      "BGP FSM",
    ),
  };
  const actor = useActor(S05_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.26} />
      <Sfx at={c(6, 6)} name="chime" vol={0.24} />
    </>
  );
};

const S06_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 4, x: 1270, y: FOOT, mode: "hop" },
  { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16, pose: "arms" },
];
const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 300, dur: 28 },
  { at: 4, z: 1.03, x: 900, y: 470, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 28 },
];
const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 800, y: 280, dur: 22 },
  { at: 5, x: 1000, y: 450, dur: 22 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "outro",
    step: pick(f, [[c(1), 1], [c(4), 4], [c(5), 5], [c(7), 7]], 0),
    done: 9,
    status: pick(
      f,
      [
        [c(0), "SUMMARY · 三块收口"],
        [c(4), "NUMBERS · 30 / 10 / 60"],
        [c(5), "ENCAP · 520 / 89 / 179"],
        [c(7), "下一章 · 纠错与窗口"],
      ],
      "SUMMARY",
    ),
  };
  const actor = useActor(S06_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-detail/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <NetDetailApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.28} />
      <Sfx at={c(5, 6)} name="pop" vol={0.3} />
      <Sfx at={c(7, 6)} name="chime" vol={0.24} />
    </>
  );
};
