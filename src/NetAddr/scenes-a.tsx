import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 第 3 集《地址》· s00 ~ s04
//
// 编舞只有一条规矩：她站在"当前视图的最下面那条空带"上，
// 也就是 y=795（脚在 900，字幕带之上）。
// 视图正文收在 880 以内，所以她的位置不用跟着镜头改。
// ==========================================================================

export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;
const FOOT = on(900); // 795

// ==========================================================================
// S00 · 网络层的五个功能
// ==========================================================================
const S00_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 2, x: 1240, y: FOOT, mode: "hop" },
  { at: 4, x: 1260, y: FOOT, mode: "hop" },
  { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 18 },
];

const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 540, dur: 26 },
  { at: 1, z: 1.06, x: 960, y: 540, dur: 26 },
  { at: 2, z: 1.12, x: 1030, y: 470, dur: 26 },
  { at: 4, z: 1.08, x: 900, y: 500, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 1080, y: 300, dur: 24 },
  { at: 4, x: 1000, y: 430, dur: 24 },
  { at: 7, x: 1430, y: 870, dur: 24 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "stack",
    step: pick(f, [[c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(7), 1]], 0),
    status: pick(
      f,
      [
        [c(1), "L3 · 主机 → 主机，中间隔着好几个网络"],
        [c(2), "FUNC 1/5 · 路由选择"],
        [c(3), "FUNC 2/5 · 分组转发"],
        [c(4), "FUNC 3/5 · 寻址"],
        [c(5), "FUNC 4/5 · 分段与重组"],
        [c(6), "FUNC 5/5 · 差错处理"],
      ],
      "PACKETLAB · READY",
    ),
  };
  const actor = useActor(S00_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.34} />
      <Sfx at={c(3, 4)} name="tick" vol={0.34} />
      <Sfx at={c(4, 4)} name="tick" vol={0.34} />
      <Sfx at={c(5, 4)} name="tick" vol={0.34} />
      <Sfx at={c(6, 4)} name="tick" vol={0.34} />
      <Sfx at={c(7, 8)} name="chime" vol={0.24} />
    </>
  );
};

// ==========================================================================
// S01 · 32 位 → 点分十进制 → 网络号 / 主机号
// ==========================================================================
const S01_BEATS: Beat[] = [
  { at: 0, x: 1120, y: FOOT, mode: "stay" },
  { at: 1, x: 1080, y: FOOT, mode: "hop", look: "u" },
  { at: 4, x: 1160, y: FOOT, mode: "walk", dur: 16, look: "u" },
  { at: 6, x: 1240, y: FOOT, mode: "hop", look: "u" },
];

const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.05, x: 960, y: 400, dur: 28 },
  { at: 1, z: 1.12, x: 900, y: 320, dur: 26 },
  { at: 4, z: 1.1, x: 960, y: 420, dur: 26 },
  { at: 6, z: 1.08, x: 860, y: 510, dur: 28 },
  { at: 8, z: 1.0, x: 960, y: 540, dur: 26 },
];

const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 2, x: 900, y: 300, dur: 22 },
  { at: 5, x: 1150, y: 500, dur: 22 },
  { at: 8, x: 1430, y: 880, dur: 22 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "addr",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7], [c(8), 8]], 0),
    done: pick(f, [[c(5), 2], [c(7), 3]], 1),
    status: pick(
      f,
      [
        [c(0), "ADDR · 11000000 10101000 00000100 00000010"],
        [c(1), "GROUP · 8 bit × 4"],
        [c(2), "DOTTED DECIMAL · 192.168.4.2"],
        [c(5), "SPLIT · 网络号 / 主机号"],
        [c(6), "NET ID · 24 位"],
        [c(7), "HOST ID · 8 位"],
      ],
      "ADDR",
    ),
  };
  const actor = useActor(S01_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 6)} name="pop" vol={0.34} />
      <Sfx at={c(5, 6)} name="whoosh" vol={0.24} />
      <Sfx at={c(7, 4)} name="tick" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S02 · 特殊地址
// ==========================================================================
const S02_BEATS: Beat[] = [
  { at: 0, x: 1200, y: FOOT, mode: "stay" },
  { at: 1, x: 1150, y: FOOT, mode: "hop" },
  { at: 5, x: 1240, y: FOOT, mode: "walk", dur: 16 },
];

const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.03, x: 960, y: 460, dur: 28 },
  { at: 1, z: 1.12, x: 880, y: 330, dur: 26 },
  { at: 3, z: 1.08, x: 900, y: 640, dur: 26 },
  { at: 5, z: 1.05, x: 980, y: 520, dur: 28 },
];

const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 1, x: 880, y: 300, dur: 22 },
  { at: 3, x: 800, y: 660, dur: 22 },
  { at: 5, x: 1420, y: 800, dur: 22 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "special",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6]], 0),
    done: pick(f, [[c(1), 4]], 3),
    status: pick(
      f,
      [
        [c(1), "HOST ALL 0 · 网络本身"],
        [c(2), "HOST ALL 1 · 广播"],
        [c(3), "USABLE · 2^n − 2 = 254"],
        [c(5), "0.0.0.0 · 本机"],
        [c(6), "255.255.255.255 · 本地广播"],
      ],
      "RESERVED",
    ),
  };
  const actor = useActor(S02_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 6)} name="pop" vol={0.34} />
      <Sfx at={c(6, 4)} name="tick" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S03 · 分类寻址
// ==========================================================================
const S03_BEATS: Beat[] = [
  { at: 0, x: 1300, y: FOOT, mode: "stay" },
  { at: 1, x: 1290, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1310, y: FOOT, mode: "hop" },
];

const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 500, dur: 28 },
  { at: 1, z: 1.08, x: 900, y: 300, dur: 26 },
  { at: 4, z: 1.06, x: 900, y: 560, dur: 26 },
  { at: 6, z: 1.1, x: 900, y: 470, dur: 28 },
];

const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 1, x: 800, y: 300, dur: 22 },
  { at: 6, x: 1080, y: 400, dur: 22 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "class",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(8), 8]], 0),
    done: pick(f, [[c(1), 5], [c(6), 6]], 4),
    status: pick(
      f,
      [
        [c(1), "CLASS A · 0 · /8"],
        [c(2), "CLASS B · 10 · /16"],
        [c(3), "CLASS C · 110 · /24"],
        [c(4), "CLASS D / E · 1110 / 1111"],
        [c(6), "WASTE · 6 万个主机位 vs 254 台"],
      ],
      "CLASSFUL",
    ),
  };
  const actor = useActor(S03_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 4)} name="tick" vol={0.3} />
      <Sfx at={c(6, 6)} name="pop" vol={0.3} />
      <Sfx at={c(8, 6)} name="whoosh" vol={0.22} />
    </>
  );
};

// ==========================================================================
// S04 · CIDR 与子网掩码
// ==========================================================================
const S04_BEATS: Beat[] = [
  { at: 0, x: 1000, y: FOOT, mode: "stay" },
  { at: 3, x: 1060, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1150, y: FOOT, mode: "walk", dur: 18 },
];

const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.05, x: 950, y: 340, dur: 28 },
  { at: 2, z: 1.1, x: 900, y: 300, dur: 24 },
  { at: 4, z: 1.1, x: 900, y: 420, dur: 24 },
  { at: 6, z: 1.04, x: 960, y: 520, dur: 28 },
];

const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 3, x: 1000, y: 330, dur: 22 },
  { at: 6, x: 1180, y: 530, dur: 22 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "cidr",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(1), 7], [c(2), 8]], 6),
    status: pick(
      f,
      [
        [c(1), "PREFIX · /24 · 前 24 位网络"],
        [c(3), "MASK · 11111111 11111111 11111111 00000000"],
        [c(4), "AND · 192.168.1.0"],
        [c(6), "/25 128 · /26 192 · /27 224"],
      ],
      "CIDR",
    ),
  };
  const actor = useActor(S04_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 4)} name="pop" vol={0.32} />
      <Sfx at={c(6, 6)} name="pop" vol={0.34} />
      <Sfx at={c(7, 6)} name="chime" vol={0.24} />
    </>
  );
};
