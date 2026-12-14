import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetFinalApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 《网络层 · 收口》· s00 ~ s05
// ==========================================================================

export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;
const FOOT = on(900);

// --------------------------------------------------------------------------
// S00 · 全景
// --------------------------------------------------------------------------
const S00_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop" },
  { at: 6, x: 1310, y: FOOT, mode: "walk", dur: 16 },
];
const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 540, dur: 28 },
  { at: 2, z: 1.05, x: 900, y: 340, dur: 26 },
  { at: 4, z: 1.0, x: 960, y: 540, dur: 28 },
];
const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 900, y: 300, dur: 24 },
  { at: 6, x: 1420, y: 860, dur: 24 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "map",
    step: pick(f, [[c(2), 2], [c(4), 4], [c(6), 6]], 0),
    done: 0,
    status: pick(
      f,
      [
        [c(1), "PATH · 主机 → 交换机 → 路由器 → 服务器"],
        [c(3), "MAC · 每跳都换"],
        [c(4), "IP · 端到端不变"],
        [c(6), "ROADMAP · 六件事"],
      ],
      "PACKETLAB · READY",
    ),
  };
  const actor = useActor(S00_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 6)} name="pop" vol={0.3} />
      <Sfx at={c(6, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S01 · ARP
// --------------------------------------------------------------------------
const S01_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 2, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.03, x: 900, y: 320, dur: 28 },
  { at: 2, z: 1.06, x: 860, y: 280, dur: 26 },
  { at: 5, z: 1.02, x: 900, y: 480, dur: 26 },
  { at: 7, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 700, y: 250, dur: 22 },
  { at: 4, x: 1100, y: 210, dur: 22 },
  { at: 7, x: 1420, y: 860, dur: 22 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "arp",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(4), 4], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(0), 0], [c(4), 2], [c(7), 4]], 0),
    status: pick(
      f,
      [
        [c(0), "ARP · IP → MAC"],
        [c(2), "BROADCAST · 谁是 192.168.1.4"],
        [c(4), "UNICAST · 回自己的 MAC"],
        [c(5), "CACHE · 下次查表"],
        [c(7), "跨网段 · 问网关"],
      ],
      "ARP",
    ),
  };
  const actor = useActor(S01_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="whoosh" vol={0.24} />
      <Sfx at={c(2, 6)} name="tick" vol={0.3} />
      <Sfx at={c(4, 6)} name="pop" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S02 · DHCP
// --------------------------------------------------------------------------
const S02_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1310, y: FOOT, mode: "walk", dur: 16 },
];
const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 960, y: 460, dur: 28 },
  { at: 2, z: 1.06, x: 900, y: 340, dur: 26 },
  { at: 5, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 200, dur: 22 },
  { at: 5, x: 1200, y: 340, dur: 22 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "dhcp",
    step: pick(f, [[c(2), 2], [c(3), 3], [c(4), 4], [c(5), 5], [c(6), 6]], 0),
    done: pick(f, [[c(0), 4], [c(6), 5]], 4),
    status: pick(
      f,
      [
        [c(0), "DHCP · 自动拿地址"],
        [c(2), "DORA · 四个字母"],
        [c(3), "DISCOVER · 0.0.0.0 → 255.255.255.255"],
        [c(6), "ACK · 租约生效"],
      ],
      "DHCP",
    ),
  };
  const actor = useActor(S02_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(3, 4)} name="pop" vol={0.3} />
      <Sfx at={c(6, 6)} name="chime" vol={0.22} />
    </>
  );
};

// --------------------------------------------------------------------------
// S03 · ICMP
// --------------------------------------------------------------------------
const S03_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 2, x: 1270, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 880, y: 300, dur: 28 },
  { at: 2, z: 1.05, x: 860, y: 340, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 760, y: 300, dur: 22 },
  { at: 5, x: 1200, y: 300, dur: 22 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "icmp",
    step: pick(f, [[c(2), 2], [c(3), 3], [c(5), 5], [c(6), 6]], 0),
    done: pick(f, [[c(0), 5], [c(5), 7], [c(7), 8]], 5),
    status: pick(
      f,
      [
        [c(0), "ICMP · 出错了报一声"],
        [c(1), "封装在 IP 里，算网络层"],
        [c(2), "ERROR · 五类"],
        [c(5), "QUERY · 三类"],
        [c(6), "不该发的几种"],
      ],
      "ICMP",
    ),
  };
  const actor = useActor(S03_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 4)} name="tick" vol={0.3} />
      <Sfx at={c(5, 4)} name="pop" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S04 · ping / traceroute
// --------------------------------------------------------------------------
const S04_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 880, y: 380, dur: 28 },
  { at: 3, z: 1.05, x: 900, y: 380, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 800, y: 320, dur: 22 },
  { at: 5, x: 1200, y: 320, dur: 22 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "tools",
    step: pick(f, [[c(1), 1], [c(3), 3], [c(4), 4], [c(6), 6]], 0),
    done: pick(f, [[c(0), 8], [c(6), 10]], 8),
    status: pick(
      f,
      [
        [c(0), "TOOLS · ping / traceroute"],
        [c(1), "ECHO · 一来一回"],
        [c(4), "TTL · 从 1 递增"],
        [c(6), "PORT UNREACHABLE · 到了"],
      ],
      "TOOLS",
    ),
  };
  const actor = useActor(S04_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 4)} name="tick" vol={0.28} />
      <Sfx at={c(4, 4)} name="pop" vol={0.3} />
    </>
  );
};

// --------------------------------------------------------------------------
// S05 · 路由表与最长前缀
// --------------------------------------------------------------------------
const S05_BEATS: Beat[] = [
  { at: 0, x: 1290, y: FOOT, mode: "stay" },
  { at: 3, x: 1260, y: FOOT, mode: "hop", look: "u" },
  { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 },
];
const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 900, y: 280, dur: 28 },
  { at: 3, z: 1.05, x: 880, y: 460, dur: 26 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 26 },
];
const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 860 },
  { at: 2, x: 900, y: 240, dur: 22 },
  { at: 5, x: 760, y: 470, dur: 22 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: "rtable",
    step: pick(f, [[c(1), 1], [c(2), 2], [c(3), 3], [c(4), 4], [c(6), 6], [c(7), 7]], 0),
    done: pick(f, [[c(0), 10], [c(4), 12], [c(7), 13]], 10),
    status: pick(
      f,
      [
        [c(0), "ROUTE TABLE · 五项"],
        [c(2), "LOOKUP · 逐行比前缀"],
        [c(4), "LONGEST · 谁最长选谁"],
        [c(7), "DEFAULT · 0.0.0.0/0"],
      ],
      "RTABLE",
    ),
  };
  const actor = useActor(S05_BEATS, list);
  return (
    <>
      <Audio src={staticFile("net-final/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <NetFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 4)} name="tick" vol={0.3} />
      <Sfx at={c(4, 6)} name="pop" vol={0.32} />
    </>
  );
};
