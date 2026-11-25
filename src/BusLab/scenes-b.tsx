import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { C, pick } from "../shared/ls/tokens";
import { Captions, Chapter, Desktop, Sfx } from "../shared/ls/ui";
import { AppState, BusApp } from "./app";
import { Callout } from "./parts";
import { on } from "./scenes-a";

// ==========================================================================
// S03 · 总线事务：镜头跟着"拍子"走
// ==========================================================================
const TX_X0 = 690;
const TX_SLOT = 168;
const TX_GRID_TOP = 286;
const TX_BRACKET = 640;

const S03_BEATS: Beat[] = [
  { at: 0, x: 700, y: on(TX_GRID_TOP), mode: "stay" },
  { at: 1, x: 560, y: on(730), mode: "hop" },
  { at: 2, x: 700 + 6, y: on(TX_GRID_TOP), mode: "hop" },
  { at: 3, x: 700, y: on(TX_GRID_TOP), mode: "stay", pose: "arms" },
  { at: 4, x: (fr: number) => TX_X0 + TX_SLOT + Math.min(300, Math.max(0, (fr - 600) * 2.2)), y: on(384), mode: "ride" },
  { at: 5, x: 1090, y: on(552), mode: "hop" },
  { at: 6, x: 1260, y: on(TX_GRID_TOP), mode: "hop" },
  { at: 7, x: 760, y: on(TX_BRACKET), mode: "walk", dur: 40 },
  { at: 8, x: 1160, y: on(TX_BRACKET), mode: "walk", dur: 30, look: "u" },
];

const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.28, x: 960, y: 500, dur: 28 },
  { at: 1, z: 1.5, x: 900, y: 620, dur: 28 },
  { at: 2, z: 1.78, x: 780, y: 430, dur: 26 },
  { at: 3, z: 1.96, x: 770, y: 400, dur: 22 },
  { at: 4, z: 1.7, x: 880, y: 470, dur: 26 },
  { at: 5, z: 1.84, x: 1110, y: 470, dur: 26 },
  { at: 6, z: 1.6, x: 1250, y: 450, dur: 26 },
  { at: 7, z: 1.52, x: 990, y: 600, dur: 30 },
  { at: 8, z: 1.3, x: 990, y: 560, dur: 32 },
];

const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1300, y: 860 },
  { at: 2, x: 1220, y: 300, dur: 24 },
  { at: 7, x: 1360, y: 700, dur: 26 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);

  const state: AppState = {
    view: "tx",
    txPhase: pick(f, [[c(2), 0], [c(4), 1], [c(5), 2], [c(6), 3]], -1),
    status: pick(
      f,
      [
        [c(0), "TRANSACTION #0117 · 4 PHASES"],
        [c(2), "T1 REQUEST · 申请总线使用权"],
        [c(3), "ARBITRATION · 2 REQUESTER"],
        [c(4), "T2 ADDRESSING · A[0x00A4]"],
        [c(5), "T3 TRANSFER · RD / D[0x3F]"],
        [c(6), "T4 TERMINATION · 释放总线"],
        [c(7), "BUS CYCLE = 4 T"],
      ],
      "IDLE",
    ),
  };

  const actor = useActor(S03_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>

        {/* 仲裁器：第三句才出现 */}
        {f >= c(3, 8) && f < c(4, 10) ? (
          <Callout x={1080} y={676} w={320} title="仲裁器 ARB" tone={C.warn} arrow="u">
            同时申请时，由它决定谁先上
          </Callout>
        ) : null}

        {f >= c(8, 10) ? (
          <div style={{ position: "absolute", left: 960, top: 700, display: "flex", gap: 10 }}>
            <span style={{ padding: "6px 12px", borderRadius: 6, background: C.dataBg, color: C.data, fontFamily: "monospace", fontSize: 12.5 }}>事务 = 过程</span>
            <span style={{ padding: "6px 12px", borderRadius: 6, background: C.ctrlBg, color: C.ctrl, fontFamily: "monospace", fontSize: 12.5 }}>周期 = 时间</span>
          </div>
        ) : null}

        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="03" label="四拍" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 6)} name="jump" vol={0.34} />
      <Sfx at={c(3, 8)} name="pop" vol={0.4} />
      <Sfx at={c(4, 6)} name="tick" vol={0.4} />
      <Sfx at={c(5, 6)} name="tick" vol={0.4} />
      <Sfx at={c(6, 6)} name="tick" vol={0.4} />
      <Sfx at={c(7, 20)} name="chime" vol={0.28} />
    </>
  );
};

// ==========================================================================
// S04 · 定时：拨一下开关，整部片子的状态都变
// ==========================================================================
const TOGGLE_TOP = 690;

// 这一幕她不进卡片：卡里全是字。她守着下面的开关 —— 这章的"因"在这里。
const S04_BEATS: Beat[] = [
  { at: 0, x: 580, y: on(TOGGLE_TOP), mode: "stay" },
  { at: 1, x: 540, y: on(TOGGLE_TOP), mode: "walk", dur: 24 },
  { at: 2, x: 560, y: on(TOGGLE_TOP), mode: "hop", dur: 18 },
  { at: 2, offset: 40, x: 560, y: on(TOGGLE_TOP), mode: "hop", dur: 16 },
  { at: 2, offset: 80, x: 560, y: on(TOGGLE_TOP), mode: "hop", dur: 16 },
  { at: 3, x: 620, y: on(TOGGLE_TOP), mode: "walk", dur: 26 },
  { at: 4, x: 620, y: on(TOGGLE_TOP), mode: "stay", look: "u" },
  { at: 5, x: 560, y: on(TOGGLE_TOP), mode: "stay" },
  { at: 6, x: 596, y: on(TOGGLE_TOP), mode: "hop", dur: 22 },
  { at: 7, x: 720, y: on(TOGGLE_TOP), mode: "walk", dur: 30, look: "u" },
  { at: 8, x: 780, y: on(TOGGLE_TOP), mode: "stay", look: "u" },
  { at: 9, x: 560, y: on(TOGGLE_TOP), mode: "hop", pose: "arms" },
];

const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.3, x: 940, y: 490, dur: 30 },
  { at: 1, z: 1.44, x: 780, y: 460, dur: 28 },
  { at: 2, z: 1.6, x: 720, y: 440, dur: 26 },
  { at: 3, z: 1.54, x: 780, y: 480, dur: 24 },
  { at: 4, z: 1.7, x: 880, y: 470, dur: 20 },
  { at: 5, z: 1.42, x: 820, y: 460, dur: 26 },
  { at: 6, z: 1.3, x: 980, y: 520, dur: 34 },
  { at: 7, z: 1.55, x: 1150, y: 470, dur: 28 },
  { at: 8, z: 1.5, x: 1160, y: 500, dur: 26 },
  { at: 9, z: 1.2, x: 960, y: 480, dur: 34 },
];

const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1340, y: 880 },
  { at: 1, x: 800, y: 470, dur: 26 },
  { at: 3, x: 900, y: 460, dur: 22 },
  { at: 6, x: 596, y: 712, dur: 24, click: true },
  { at: 8, x: 1320, y: 520, dur: 24 },
  { at: 9, x: 1380, y: 860, dur: 26 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);

  const async = f >= c(6, 12);
  const grade = interpolate(f, [c(6, 12), c(6, 60), c(9) - 20, c(9) + 20], [0, 0.62, 0.62, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const state: AppState = {
    view: "timing",
    timing: async ? "async" : "sync",
    wait: f >= c(3, 20) && !async,
    status: pick(
      f,
      [
        [c(0), "TIMING · 4 SLOT"],
        [c(1), "SYNC · CLK 100MHz"],
        [c(3), "SYNC · WAIT STATE INSERTED"],
        [c(6), "ASYNC · REQ / ACK"],
        [c(8), "ASYNC · 全互锁 FULL INTERLOCK"],
      ],
      "TIMING",
    ),
  };

  const actor = useActor(S04_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop grade={grade}>
          <BusApp s={state} />
        </Desktop>

        {/* 边沿标注：讲"上升沿"时点到具体的拍子 */}
        {f >= c(2, 10) && !async ? (
          <>
            <div style={{ position: "absolute", left: 556, top: 300, fontFamily: "monospace", fontSize: 11, color: C.data }}>↑ T1 发地址</div>
            <div style={{ position: "absolute", left: 906, top: 300, fontFamily: "monospace", fontSize: 11, color: C.data }}>↑ T3 取数据</div>
          </>
        ) : null}

        {f >= c(8, 10) ? (
          <Callout x={1010} y={630} w={390} title="三种撤销方式" tone={C.ctrl} arrow="u">
            不互锁 → 半互锁 → 全互锁：越往后越可靠，也越慢
          </Callout>
        ) : null}

        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="04" label="时钟还是握手" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 6)} name="pop" vol={0.36} />
      <Sfx at={c(3, 20)} name="tick" vol={0.45} />
      <Sfx at={c(6, 12)} name="click" vol={0.5} />
      <Sfx at={c(6, 16)} name="whoosh" vol={0.36} />
      <Sfx at={c(8, 10)} name="pop" vol={0.36} />
      <Sfx at={c(9)} name="chime" vol={0.3} />
    </>
  );
};
