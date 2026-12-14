import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetFinalApp } from "./app";
import { NS } from "./state";
import { on } from "./scenes-a";

// ==========================================================================
// 《网络层 · 收口》· s06 ~ s10
// ==========================================================================

const FOOT = on(900);

// --------------------------------------------------------------------------
// S06 · 分组转发
// --------------------------------------------------------------------------
const S06_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 880, y: 300, dur: 28 },
  { at: 3, z: 1.05, x: 880, y: 420, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 240, dur: 22 },
  { at: 5, x: 1180, y: 300, dur: 22 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "forward",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(6), 6]], 0),
    done: pick(f, [[c(0), 13], [c(4), 16], [c(6), 18]], 13),
    status: pick(
      f,
      [
        [c(0), "FORWARD · 五步"],
        [c(2), "LPM · 定出接口与下一跳"],
        [c(3), "TTL − 1"],
        [c(5), "CHECKSUM · 重算再发"],
      ],
      "FORWARD",
    ),
  };
  const actor = useActor(S06_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 4)} name="tick" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S07 · RIP
// --------------------------------------------------------------------------
const S07_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S07_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 280, dur: 28 },
  { at: 3, z: 1.04, x: 900, y: 420, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S07_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 800, y: 240, dur: 22 },
  { at: 6, x: 900, y: 500, dur: 22 },
];

export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s07");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "rip",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(0), 18], [c(3), 20], [c(8), 22]], 18),
    status: pick(
      f,
      [
        [c(0), "RIP · 距离向量"],
        [c(1), "AS · IGP / EGP"],
        [c(2), "METRIC · 跳数"],
        [c(3), "30 s · 广播全表"],
        [c(7), "COUNT TO INFINITY · 16"],
      ],
      "RIP",
    ),
  };
  const actor = useActor(S07_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s07.wav")} />
      <Camera shots={S07_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S07_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 4)} name="tick" vol={0.3} />
      <Sfx at={c(7, 6)} name="pop" vol={0.32} />
    </>
  );
};

// --------------------------------------------------------------------------
// S08 · OSPF / BGP
// --------------------------------------------------------------------------
const S08_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S08_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 860, y: 300, dur: 28 },
  { at: 3, z: 1.04, x: 890, y: 380, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S08_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 260, dur: 22 },
  { at: 5, x: 1180, y: 260, dur: 22 },
  { at: 8, x: 900, y: 600, dur: 22 },
];

export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s08");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "ospf",
    step: pick(f, [[c(0), 0], [c(1), 1], [c(2), 2], [c(4), 4], [c(5), 5], [c(7), 7], [c(8), 8]], 0),
    done: pick(f, [[c(0), 22], [c(4), 23], [c(8), 25]], 22),
    status: pick(
      f,
      [
        [c(0), "OSPF · 链路状态"],
        [c(1), "LSA · 泛洪"],
        [c(2), "LSDB · 全网拓扑"],
        [c(5), "BGP · AS 路径"],
        [c(8), "封装 · UDP / IP / TCP"],
      ],
      "OSPF",
    ),
  };
  const actor = useActor(S08_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s08.wav")} />
      <Camera shots={S08_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S08_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 4)} name="pop" vol={0.28} />
      <Sfx at={c(8, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S09 · NAT
// --------------------------------------------------------------------------
const S09_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1310, y: FOOT, mode: "walk", dur: 16 },
];
const S09_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 320, dur: 28 },
  { at: 3, z: 1.05, x: 900, y: 480, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S09_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 280, dur: 22 },
  { at: 4, x: 1000, y: 300, dur: 22 },
];

export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s09");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "nat",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6]], 0),
    done: pick(f, [[c(0), 25], [c(6), 31]], 25),
    status: pick(
      f,
      [
        [c(0), "NAT · 私网 → 公网"],
        [c(1), "PRIVATE · 三段"],
        [c(3), "TABLE · 一会话一条"],
        [c(5), "DNAT · 回来的路"],
      ],
      "NAT",
    ),
  };
  const actor = useActor(S09_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s09.wav")} />
      <Camera shots={S09_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S09_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(4, 4)} name="tick" vol={0.3} />
      <Sfx at={c(5, 4)} name="pop" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S10 · 设备与 SDN
// --------------------------------------------------------------------------
const S10_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 8, x: 1310, y: FOOT, mode: "walk", dur: 16 },
];
const S10_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 860, y: 300, dur: 28 },
  { at: 4, z: 1.04, x: 860, y: 460, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 600, dur: 26 },
];
const S10_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 240, dur: 22 },
  { at: 5, x: 800, y: 470, dur: 22 },
  { at: 8, x: 1100, y: 640, dur: 22 },
];

export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s10");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "dev",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(6), 6], [c(7), 7], [c(8), 8]], 0),
    done: pick(f, [[c(0), 31], [c(6), 34], [c(8), 37]], 31),
    status: pick(
      f,
      [
        [c(0), "DEVICE · 四块"],
        [c(4), "SDN · 控制面上收"],
        [c(6), "FLOW TABLE · 四项"],
        [c(8), "IPv6 / 组播 / 移动 IP"],
      ],
      "DEVICE",
    ),
  };
  const actor = useActor(S10_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s10.wav")} />
      <Camera shots={S10_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S10_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(4, 4)} name="pop" vol={0.3} />
      <Sfx at={c(6, 4)} name="tick" vol={0.3} />
      <Sfx at={c(8, 6)} name="chime" vol={0.24} />
    </>
  );
};
