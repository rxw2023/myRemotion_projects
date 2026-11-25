import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { C, pick } from "../shared/ls/tokens";
import { Captions, Chapter, Desktop, Sfx } from "../shared/ls/ui";
import { AppState, BusApp, EMPTY } from "./app";
import { Callout } from "./parts";

export { EMPTY };

// ==========================================================================
// 几何真源：吉祥物站在"某个 UI 元素的上沿"，坐标只在这里算一次
// ==========================================================================
export const M_H = 105; // 鲸鱼娘：cell 5 × 21 格
export const M_W = 70;
export const LANE = { addr: 350, data: 520, ctrl: 690 };
/** 站在某条水平线上沿 */
export const on = (edgeY: number) => edgeY - M_H;
/** 站在某条泳道（line 中心）的上沿 */
export const onLane = (y: number) => y - 28 - M_H;

// ==========================================================================
// S00 · 冷开场：一台还没连上设备的分析仪
// ==========================================================================
const S00_BEATS: Beat[] = [
  { at: 0, x: 952, y: EMPTY.btn.y - 40, mode: "stay" },
  { at: 2, offset: 40, x: 952, y: onLane(LANE.data), mode: "hop", dur: 20 },
  { at: 3, x: 780, y: onLane(LANE.addr), mode: "hop" },
  { at: 3, offset: 56, x: 1010, y: onLane(LANE.data), mode: "hop" },
  { at: 3, offset: 128, x: 830, y: onLane(LANE.ctrl), mode: "hop" },
  { at: 4, x: 880, y: onLane(LANE.ctrl), mode: "stay", pose: "arms" },
  { at: 5, x: 700, y: on(862), mode: "hop" },
];

const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.0, x: 960, y: 540 },
  { at: 1, z: 1.85, x: 952, y: 545, dur: 34 },
  { at: 2, z: 1.95, x: 935, y: 512, dur: 22 },
  { at: 3, z: 1.62, x: 930, y: 520, dur: 30 },
  { at: 4, z: 2.15, x: 880, y: 570, dur: 30 },
  { at: 5, z: 1.06, x: 960, y: 540, dur: 40 },
];

const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1560, y: 880 },
  { at: 1, x: 1180, y: 640, dur: 30 },
  { at: 2, x: EMPTY.btn.x + 120, y: EMPTY.btn.y + 24, dur: 28, click: true },
  { at: 3, x: 1330, y: 800, dur: 26 },
  { at: 5, x: 1420, y: 900, dur: 30 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);

  const born = f >= c(2, 34);
  const state: AppState = {
    view: "signals",
    empty: !born,
    hl: pick(
      f,
      [
        [c(3), ["addr"] as AppState["hl"]],
        [c(3, 56), ["addr", "data"] as AppState["hl"]],
        [c(3, 128), ["addr", "data", "ctrl"] as AppState["hl"]],
      ],
      [],
    ),
    device: pick(f, [[c(2, 34), 0], [c(3, 56), 1]], -1),
    toast: f >= c(5, 6) ? { title: "这一章的三把尺子", chips: ["多宽", "多快", "谁先上"] } : undefined,
    status: born ? "已连接 · 3 组信号线" : "IDLE · 未连接",
  };

  const actor = useActor(S00_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>
        <div style={{ opacity: born ? 1 : 0 }}>
          <Actor state={actor} cell={5} shape="whale" />
        </div>
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>

      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 30)} name="click" vol={0.5} />
      <Sfx at={c(2, 34)} name="pop" vol={0.45} />
      <Sfx at={c(2, 52)} name="land" vol={0.4} />
      <Sfx at={c(3, 26)} name="jump" vol={0.3} />
      <Sfx at={c(3, 82)} name="jump" vol={0.26} />
      <Sfx at={c(5)} name="chime" vol={0.35} />
    </>
  );
};

// ==========================================================================
// S01 · 三条线
// ==========================================================================
const S01_BEATS: Beat[] = [
  { at: 0, x: 690, y: onLane(LANE.data), mode: "stay" },
  { at: 0, offset: 24, x: 1040, y: onLane(LANE.data), mode: "walk", dur: 62 },
  { at: 1, x: 1000, y: onLane(LANE.data), mode: "stay", pose: "arms" },
  { at: 2, x: 940, y: onLane(LANE.addr), mode: "hop" },
  { at: 3, x: 700, y: onLane(LANE.addr), mode: "walk", dur: 46, look: "u" },
  { at: 4, x: 880, y: onLane(LANE.addr), mode: "walk", dur: 40, look: "u" },
  { at: 5, x: 1090, y: onLane(LANE.addr), mode: "hop" },
  { at: 6, x: 900, y: onLane(LANE.ctrl), mode: "hop" },
  { at: 7, x: 720, y: onLane(LANE.ctrl), mode: "walk", dur: 30 },
];

const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.78, x: 830, y: 500, dur: 30 },
  { at: 1, z: 1.96, x: 1010, y: 470, dur: 26 },
  { at: 2, z: 1.8, x: 940, y: 340, dur: 30 },
  { at: 3, z: 2.12, x: 760, y: 330, dur: 26 },
  { at: 4, z: 1.55, x: 920, y: 372, dur: 30 },
  { at: 5, z: 1.95, x: 1560, y: 372, dur: 30 },
  { at: 6, z: 1.82, x: 940, y: 650, dur: 30 },
  { at: 7, z: 1.22, x: 960, y: 560, dur: 36 },
];

const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1300, y: 860 },
  { at: 2, x: 1240, y: 380, dur: 24 },
  { at: 5, x: 1420, y: 420, dur: 24 },
  { at: 6, x: 1240, y: 700, dur: 24 },
  { at: 7, x: 1300, y: 840, dur: 24 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);

  const state: AppState = {
    view: "signals",
    hl: pick(
      f,
      [
        [c(0), ["data"] as AppState["hl"]],
        [c(2), ["addr"] as AppState["hl"]],
        [c(6), ["ctrl"] as AppState["hl"]],
        [c(7), ["addr", "data", "ctrl"] as AppState["hl"]],
      ],
      ["data"] as AppState["hl"],
    ),
    addrBits: pick(f, [[c(4), 32], [c(5, 8), 20], [c(5, 104), 32]], 32),
    dataBits: 32,
    mux: f >= c(7, 96),
    device: pick(f, [[c(0), 0], [c(2), 1], [c(6), 0]], 0),
    status: pick(
      f,
      [
        [c(0), "D[31:0] 双向 · 32 位 / 拍"],
        [c(2), "A[31:0] 单向 · 主设备发出"],
        [c(4), "寻址空间 = 2^n"],
        [c(6), "C[15:0] RD / WR / INT / CLK / RST"],
      ],
      "IDLE",
    ),
  };

  const actor = useActor(S01_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>

        {/* 2 的 n 次方：讲到才出现 */}
        {f >= c(4, 10) ? (
          <Callout x={880} y={392} w={330} title="寻址空间" tone={C.addr} arrow="d">
            地址线 n 根 → <b style={{ fontFamily: "inherit" }}>2ⁿ</b> 个编址单元
          </Callout>
        ) : null}
        {f >= c(5, 20) ? (
          <div style={{ position: "absolute", left: 880, top: 470, display: "flex", gap: 8 }}>
            <span style={{ padding: "5px 10px", borderRadius: 6, background: C.addrBg, color: C.addr, fontFamily: "monospace", fontSize: 12.5 }}>20 根 = 1 MB</span>
            <span style={{ padding: "5px 10px", borderRadius: 6, background: C.addr, color: "#fff", fontFamily: "monospace", fontSize: 12.5 }}>32 根 = 4 GB</span>
          </div>
        ) : null}

        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="01" label="三条线" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 8)} name="jump" vol={0.34} />
      <Sfx at={c(4, 10)} name="pop" vol={0.4} />
      <Sfx at={c(5, 20)} name="chime" vol={0.3} />
      <Sfx at={c(6, 6)} name="jump" vol={0.34} />
      <Sfx at={c(7, 96)} name="whoosh" vol={0.24} />
    </>
  );
};

// ==========================================================================
// S02 · 拓扑
// ==========================================================================
const BUS_SINGLE = 470;
const BUS_MULTI_HI = 372;
const BRIDGE_TOP = 452;

// ride 需要"跟着线走"，用函数坐标最直接
const S02_BEATS_FIXED: Beat[] = [
  { at: 0, x: 700, y: on(BUS_SINGLE), mode: "stay" },
  { at: 1, x: (fr: number) => 700 + Math.min(320, Math.max(0, (fr - 100) * 1.6)), y: on(BUS_SINGLE), mode: "ride" },
  { at: 2, x: 1020, y: on(BUS_SINGLE), mode: "stay" },
  { at: 3, x: 1005, y: on(560), mode: "hop" },
  { at: 4, x: 820, y: on(BUS_MULTI_HI), mode: "hop" },
  { at: 5, x: 1165, y: on(BRIDGE_TOP), mode: "hop" },
  { at: 6, x: 600, y: on(252), mode: "hop" },
  { at: 7, x: 560, y: on(390), mode: "hop" },
];

const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.11, x: 960, y: 540, dur: 26 },
  { at: 1, z: 1.42, x: 900, y: 520, dur: 30 },
  { at: 2, z: 1.62, x: 980, y: 520, dur: 26 },
  { at: 3, z: 1.6, x: 1040, y: 600, dur: 26 },
  { at: 4, z: 1.42, x: 940, y: 480, dur: 30 },
  { at: 5, z: 1.95, x: 1165, y: 520, dur: 28 },
  { at: 6, z: 1.34, x: 850, y: 470, dur: 30 },
  { at: 7, z: 1.16, x: 900, y: 520, dur: 32 },
];

const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1320, y: 860 },
  { at: 2, x: 1080, y: 640, dur: 24 },
  { at: 4, x: 1240, y: 760, dur: 26 },
  { at: 7, x: 1400, y: 880, dur: 26 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);

  const state: AppState = {
    view: "topology",
    topology: pick<"single" | "multi" | "layered">(
      f,
      [
        [c(0), "single"],
        [c(4), "multi"],
        [c(6), "layered"],
      ],
      "single",
    ),
    device: pick(f, [[c(1), 0], [c(2), 1], [c(3), 2], [c(4), -1]], -1),
    status: pick(
      f,
      [
        [c(0), "TOPOLOGY · 4 DEVICE"],
        [c(3), "BUS BUSY · CPU → 主存，显卡请求排队"],
        [c(4), "TOPOLOGY · 2 BUS + BRIDGE"],
        [c(6), "TOPOLOGY · LAYERED / DMI"],
      ],
      "TOPOLOGY",
    ),
  };

  const actor = useActor(S02_BEATS_FIXED, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>

        {f >= c(7, 20) ? (
          <Callout x={700} y={250} w={330} title="分层规律" tone={C.data} arrow="u">
            越快的东西离 CPU 越近，中间过的桥越少
          </Callout>
        ) : null}

        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="02" label="谁的线" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 4)} name="tick" vol={0.4} />
      <Sfx at={c(4, 10)} name="whoosh" vol={0.34} />
      <Sfx at={c(6, 6)} name="whoosh" vol={0.3} />
      <Sfx at={c(7, 20)} name="pop" vol={0.35} />
    </>
  );
};
