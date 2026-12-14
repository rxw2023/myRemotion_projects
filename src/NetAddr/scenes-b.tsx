import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetApp } from "./app";
import { NS } from "./state";
import { on } from "./scenes-a";

// ==========================================================================
// 第 3 集《地址》· s05 ~ s09
// ==========================================================================

const FOOT = on(900);

// ==========================================================================
// S05 · 子网划分（VLSM → FLSM）
// ==========================================================================
const S05_BEATS: Beat[] = [
  { at: 0, x: 1320, y: FOOT, mode: "stay" },
  { at: 5, x: 1300, y: FOOT, mode: "hop", look: "u" },
  { at: 9, x: 1330, y: FOOT, mode: "walk", dur: 18, look: "u" },
];

const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 960, y: 540, dur: 28 },
  { at: 1, z: 1.08, x: 820, y: 380, dur: 26 },
  { at: 3, z: 1.06, x: 900, y: 620, dur: 26 },
  { at: 5, z: 1.05, x: 880, y: 380, dur: 26 },
  { at: 7, z: 1.06, x: 1000, y: 600, dur: 26 },
  { at: 9, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 3, x: 1000, y: 620, dur: 22 },
  { at: 5, x: 780, y: 360, dur: 22 },
  { at: 7, x: 1060, y: 620, dur: 22 },
  { at: 9, x: 1420, y: 880, dur: 22 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "subnet",
    mode: pick<"vlsm" | "flsm">(f, [[c(9), "flsm"]], "vlsm"),
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6], [c(7), 7], [c(8), 8], [c(9), 9], [c(10), 10]], 0),
    done: pick(f, [[c(1), 9], [c(6), 10], [c(9), 11]], 8),
    status: pick(
      f,
      [
        [c(1), "SUBNET · 从主机位借位"],
        [c(3), "NEED · 100 / 50 / 25 / 14"],
        [c(5), "VLSM · 二叉树，每层减半"],
        [c(8), "RECLAIM · 128+64+32+32 = 256"],
        [c(9), "FLSM · 全 /26，64 个一块"],
      ],
      "SUBNET",
    ),
  };
  const actor = useActor(S05_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(4, 6)} name="pop" vol={0.3} />
      <Sfx at={c(5, 6)} name="whoosh" vol={0.24} />
      <Sfx at={c(6, 6)} name="tick" vol={0.3} />
      <Sfx at={c(7, 6)} name="tick" vol={0.3} />
      <Sfx at={c(8, 6)} name="chime" vol={0.26} />
      <Sfx at={c(9, 6)} name="whoosh" vol={0.26} />
    </>
  );
};

// ==========================================================================
// S06 · 子网聚合
// ==========================================================================
const S06_BEATS: Beat[] = [
  { at: 0, x: 1300, y: FOOT, mode: "stay" },
  { at: 2, x: 1280, y: FOOT, mode: "hop", look: "u" },
  { at: 5, x: 1300, y: FOOT, mode: "walk", dur: 14 },
];

const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.03, x: 960, y: 600, dur: 28 },
  { at: 2, z: 1.08, x: 960, y: 400, dur: 28 },
  { at: 5, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 2, x: 900, y: 300, dur: 24 },
  { at: 4, x: 760, y: 730, dur: 22 },
  { at: 6, x: 1420, y: 860, dur: 22 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "agg",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5]], 0),
    done: pick(f, [[c(2), 12]], 11),
    status: pick(
      f,
      [
        [c(1), "SOURCES · /23 + /24 + /24"],
        [c(2), "AGGREGATE · 192.168.0.0/22"],
        [c(3), "CONDITION 1 · 地址对齐"],
        [c(4), "CONDITION 2 · 掩码变短"],
        [c(5), "ROUTE TABLE · 3 → 1"],
      ],
      "AGGREGATE",
    ),
  };
  const actor = useActor(S06_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 6)} name="pop" vol={0.32} />
      <Sfx at={c(3, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 4)} name="tick" vol={0.3} />
      <Sfx at={c(5, 6)} name="chime" vol={0.24} />
    </>
  );
};

// ==========================================================================
// S07 · IPv4 首部
// ==========================================================================
const S07_BEATS: Beat[] = [
  { at: 0, x: 1300, y: FOOT, mode: "stay" },
  { at: 4, x: 1290, y: FOOT, mode: "hop", look: "u" },
  { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16, look: "u" },
];

const S07_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 420, dur: 28 },
  { at: 1, z: 1.08, x: 860, y: 260, dur: 26 },
  { at: 4, z: 1.08, x: 860, y: 400, dur: 26 },
  { at: 7, z: 1.08, x: 860, y: 560, dur: 26 },
  { at: 10, z: 1.04, x: 900, y: 640, dur: 28 },
];

const S07_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 1, x: 780, y: 260, dur: 22 },
  { at: 7, x: 900, y: 560, dur: 22 },
  { at: 10, x: 760, y: 700, dur: 22 },
];

export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s07");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "header",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(6), 6], [c(7), 7], [c(8), 8], [c(9), 9], [c(10), 10]], 0),
    done: pick(f, [[c(0), 13], [c(2), 14], [c(7), 15]], 12),
    status: pick(
      f,
      [
        [c(0), "HEADER · 20 B fixed"],
        [c(1), "ROW 1 · 版本 / IHL / TOS / 总长"],
        [c(2), "IHL · 值 5 × 4B = 20B"],
        [c(3), "TOTAL LENGTH · 16 bit ≤ 65535"],
        [c(4), "ROW 2 · 标识 / 标志 / 偏移"],
        [c(7), "PROTOCOL · 6 TCP · 17 UDP"],
        [c(10), "DF / MF"],
      ],
      "HEADER",
    ),
  };
  const actor = useActor(S07_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s07.wav")} />
      <Camera shots={S07_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S07_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 4)} name="tick" vol={0.3} />
      <Sfx at={c(6, 4)} name="tick" vol={0.3} />
      <Sfx at={c(7, 4)} name="pop" vol={0.3} />
      <Sfx at={c(8, 4)} name="tick" vol={0.3} />
      <Sfx at={c(10, 6)} name="pop" vol={0.32} />
    </>
  );
};

// ==========================================================================
// S08 · 分片
// ==========================================================================
const S08_BEATS: Beat[] = [
  { at: 0, x: 1150, y: FOOT, mode: "stay" },
  { at: 2, x: 1120, y: FOOT, mode: "hop", look: "u" },
  { at: 5, x: 1190, y: FOOT, mode: "walk", dur: 16, look: "u" },
];

const S08_SHOTS: Shot[] = [
  { at: 0, z: 1.03, x: 900, y: 260, dur: 28 },
  { at: 2, z: 1.06, x: 900, y: 380, dur: 26 },
  { at: 4, z: 1.05, x: 960, y: 520, dur: 26 },
  { at: 9, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S08_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 2, x: 800, y: 240, dur: 22 },
  { at: 5, x: 1000, y: 400, dur: 22 },
  { at: 9, x: 760, y: 730, dur: 22 },
];

export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s08");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "frag",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6], [c(7), 7], [c(8), 8], [c(9), 9]], 0),
    done: pick(f, [[c(0), 16], [c(4), 17], [c(5), 18], [c(6), 19]], 15),
    status: pick(
      f,
      [
        [c(1), "MTU · 1500 B（帧的数据部分）"],
        [c(3), "FRAGMENTS · 1480 / 1480 / 1020"],
        [c(6), "OFFSET · 0 / 185 / 370"],
        [c(8), "MF · 1 / 1 / 0"],
        [c(9), "8 的倍数 · 否则偏移写不进去"],
      ],
      "FRAGMENT",
    ),
  };
  const actor = useActor(S08_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s08.wav")} />
      <Camera shots={S08_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S08_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="whoosh" vol={0.26} />
      <Sfx at={c(4, 6)} name="tick" vol={0.3} />
      <Sfx at={c(6, 6)} name="pop" vol={0.3} />
      <Sfx at={c(9, 6)} name="chime" vol={0.24} />
    </>
  );
};

// ==========================================================================
// S09 · 校验和与 TTL
// ==========================================================================
const S09_BEATS: Beat[] = [
  { at: 0, x: 1250, y: FOOT, mode: "stay" },
  { at: 3, x: 1200, y: FOOT, mode: "hop", look: "u" },
  { at: 5, x: 1260, y: FOOT, mode: "walk", dur: 14 },
];

const S09_SHOTS: Shot[] = [
  { at: 0, z: 1.03, x: 960, y: 300, dur: 28 },
  { at: 2, z: 1.06, x: 960, y: 340, dur: 26 },
  { at: 4, z: 1.04, x: 900, y: 480, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 28 },
];

const S09_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 870 },
  { at: 2, x: 1150, y: 300, dur: 22 },
  { at: 4, x: 700, y: 420, dur: 22 },
  { at: 7, x: 1430, y: 860, dur: 22 },
];

export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s09");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "ttl",
    step: pick(f, [[c(0), 0], [c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5]], 0),
    done: pick(f, [[c(0), 20], [c(3), 21]], 19),
    status: pick(
      f,
      [
        [c(0), "CHECKSUM · 仅首部"],
        [c(1), "SENDER · 算一次，填进去"],
        [c(2), "ROUTER · TTL 变了，必须重算"],
        [c(3), "TTL · 逐跳 −1，归零丢弃"],
        [c(5), "TTL INIT · 32 / 64 / 128 / 255"],
      ],
      "TTL",
    ),
  };
  const actor = useActor(S09_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-addr/s09.wav")} />
      <Camera shots={S09_SHOTS} cues={list}>
        <Desktop>
          <NetApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S09_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 6)} name="pop" vol={0.34} />
      <Sfx at={c(5, 6)} name="chime" vol={0.24} />
    </>
  );
};
