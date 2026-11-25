import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { C, pick } from "../shared/ls/tokens";
import { Callout, Captions, Chapter, Desktop, Sfx } from "../shared/ls/ui";
import { IOApp, IOState } from "./app";
import { on } from "./scenes-a";

const FOOT_MODES = 900;
const FOOT_TIMING = 900;
const FOOT_BUS = 900;

// ==========================================================================
// S03 · 四种方式：一条线，四个位置
// ==========================================================================
const S03_BEATS: Beat[] = [
  { at: 0, x: 620, y: on(FOOT_MODES), mode: "stay" },
  { at: 3, x: 720, y: on(FOOT_MODES), mode: "hop" },
  { at: 4, x: 840, y: on(FOOT_MODES), mode: "hop" },
  { at: 5, x: 960, y: on(FOOT_MODES), mode: "hop" },
  { at: 6, x: 1080, y: on(FOOT_MODES), mode: "hop" },
  { at: 7, x: 1180, y: on(FOOT_MODES), mode: "walk", dur: 26 },
];

const S03_SHOTS: Shot[] = [
  { at: 0, z: 1.12, x: 960, y: 540, dur: 30 },
  { at: 1, z: 1.2, x: 950, y: 560, dur: 26 },
  { at: 2, z: 1.28, x: 940, y: 570, dur: 26 },
  { at: 3, z: 1.32, x: 820, y: 600, dur: 26 },
  { at: 4, z: 1.32, x: 820, y: 600, dur: 22 },
  { at: 5, z: 1.32, x: 820, y: 600, dur: 22 },
  { at: 6, z: 1.32, x: 820, y: 600, dur: 22 },
  { at: 7, z: 1.14, x: 960, y: 550, dur: 32 },
];

const S03_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 880 },
  { at: 5, x: 1220, y: 600, dur: 24 },
  { at: 7, x: 1400, y: 880, dur: 24 },
];

export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s03");
  const c = (i: number, o = 0) => at(i, o);

  const state: IOState = {
    view: "modes",
    row: pick(f, [[c(3), 0], [c(4), 1], [c(5), 2], [c(6), 3]], -1),
    status: pick(
      f,
      [
        [c(0), "MODE · 4 TYPES"],
        [c(3), "POLL · 等 + 搬"],
        [c(4), "IRQ · 不等 + 搬"],
        [c(5), "DMA · 不等 + 不搬"],
        [c(6), "CHANNEL · 连启动都不管"],
      ],
      "MODE",
    ),
  };

  const actor = useActor(S03_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s03.wav")} />
      <Camera shots={S03_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S03_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="03" label="四种方式" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(3, 6)} name="tick" vol={0.4} />
      <Sfx at={c(4, 6)} name="tick" vol={0.4} />
      <Sfx at={c(5, 6)} name="tick" vol={0.4} />
      <Sfx at={c(6, 6)} name="tick" vol={0.4} />
      <Sfx at={c(7, 10)} name="chime" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S04 · 查询 vs 中断：同一条轴上换填法
// ==========================================================================
const S04_BEATS: Beat[] = [
  { at: 0, x: 700, y: on(FOOT_TIMING), mode: "stay" },
  { at: 1, x: 760, y: on(FOOT_TIMING), mode: "walk", dur: 24 },
  { at: 2, x: 820, y: on(FOOT_TIMING), mode: "stay" },
  { at: 3, x: 880, y: on(FOOT_TIMING), mode: "hop" },
  { at: 4, x: 900, y: on(FOOT_TIMING), mode: "hop", pose: "arms" },
  { at: 5, x: 960, y: on(FOOT_TIMING), mode: "walk", dur: 24 },
  { at: 6, x: 1020, y: on(FOOT_TIMING), mode: "stay", look: "u" },
  { at: 7, x: 1080, y: on(FOOT_TIMING), mode: "hop", look: "u" },
];

const S04_SHOTS: Shot[] = [
  { at: 0, z: 1.2, x: 960, y: 560, dur: 30 },
  { at: 1, z: 1.34, x: 880, y: 600, dur: 26 },
  { at: 2, z: 1.38, x: 880, y: 600, dur: 22 },
  { at: 3, z: 1.3, x: 900, y: 590, dur: 24 },
  { at: 4, z: 1.34, x: 900, y: 600, dur: 26 },
  { at: 5, z: 1.38, x: 900, y: 600, dur: 24 },
  { at: 6, z: 1.3, x: 900, y: 590, dur: 24 },
  { at: 7, z: 1.2, x: 960, y: 560, dur: 30 },
];

const S04_CURSOR: CursorCue[] = [
  { at: 0, x: 1480, y: 900 },
  { at: 2, x: 1180, y: 300, dur: 22 },
  { at: 5, x: 1180, y: 320, dur: 24 },
  { at: 7, x: 1400, y: 880, dur: 24 },
];

export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s04");
  const c = (i: number, o = 0) => at(i, o);

  const irq = f >= c(4, 10);
  const state: IOState = {
    view: "timing",
    mode: irq ? "irq" : "poll",
    step: pick(f, [[c(1), 0], [c(2), 1], [c(3), 2], [c(5), 1], [c(6), 2], [c(7), 3]], -1) as number,
    play: Math.min(1, Math.max(0, (f - c(0)) / (c(3) - c(0)))),
    status: irq ? "IRQ · 设备就绪才打断" : "POLL · 反复读状态端口",
  };

  const actor = useActor(S04_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s04.wav")} />
      <Camera shots={S04_SHOTS} cues={list}>
        <Desktop grade={irq ? 0.28 : 0}>
          <IOApp s={state} />
        </Desktop>
        {f >= c(3, 20) && f < c(4, 10) ? (
          <Callout x={964} y={470} w={300} title="代价" tone={C.warn} arrow="u">
            CPU 的时间几乎全在轮询里烧掉
          </Callout>
        ) : null}
        {f >= c(6, 20) && f < c(7, 10) ? (
          <Callout x={964} y={470} w={320} title="省掉的是什么" tone={C.ctrl} arrow="u">
            省掉等待，没省掉搬运；一次中断只搬一个单位
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S04_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="04" label="等与搬" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(0, 10)} name="pop" vol={0.3} />
      <Sfx at={c(4, 10)} name="click" vol={0.45} />
      <Sfx at={c(4, 14)} name="whoosh" vol={0.3} />
      <Sfx at={c(7, 10)} name="chime" vol={0.28} />
    </>
  );
};

// ==========================================================================
// S05 · DMA
// ==========================================================================
const S05_BEATS: Beat[] = [
  { at: 0, x: 700, y: on(FOOT_TIMING), mode: "stay" },
  { at: 1, x: 760, y: on(FOOT_TIMING), mode: "walk", dur: 24 },
  { at: 2, x: 840, y: on(FOOT_TIMING), mode: "hop" },
  { at: 3, x: 900, y: on(FOOT_TIMING), mode: "hop" },
  { at: 4, x: 960, y: on(FOOT_TIMING), mode: "hop" },
  { at: 5, x: 1020, y: on(FOOT_TIMING), mode: "hop" },
  { at: 6, x: 760, y: on(FOOT_TIMING), mode: "hop", look: "u" },
  { at: 7, x: 900, y: on(FOOT_TIMING), mode: "walk", dur: 30, look: "u" },
  { at: 8, x: 1040, y: on(FOOT_TIMING), mode: "hop", look: "u" },
  { at: 9, x: 1120, y: on(FOOT_TIMING), mode: "stay", pose: "arms" },
];

const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.1, x: 960, y: 540, dur: 30 },
  { at: 1, z: 1.24, x: 950, y: 570, dur: 26 },
  { at: 2, z: 1.36, x: 1120, y: 600, dur: 26 },
  { at: 3, z: 1.4, x: 1150, y: 600, dur: 22 },
  { at: 4, z: 1.4, x: 1150, y: 600, dur: 20 },
  { at: 5, z: 1.36, x: 1120, y: 600, dur: 22 },
  { at: 6, z: 1.3, x: 900, y: 600, dur: 26 },
  { at: 7, z: 1.34, x: 900, y: 590, dur: 26 },
  { at: 8, z: 1.3, x: 950, y: 600, dur: 24 },
  { at: 9, z: 1.1, x: 960, y: 540, dur: 32 },
];

const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1480, y: 900 },
  { at: 2, x: 1260, y: 440, dur: 22 },
  { at: 6, x: 1200, y: 300, dur: 22 },
  { at: 9, x: 1420, y: 880, dur: 26 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);

  const state: IOState = {
    view: "timing",
    mode: "dma",
    step: pick(f, [[c(6), 0], [c(7), 1], [c(8), 3]], -1) as number,
    reg: pick(f, [[c(2), 0], [c(3), 1], [c(4), 2], [c(5), 3]], -1) as number,
    play: Math.min(1, Math.max(0, (f - c(6)) / (c(9) - c(6) + 40))),
    status: pick(
      f,
      [
        [c(0), "DMA · 控制器接管搬运"],
        [c(2), "DR · 数据寄存器"],
        [c(3), "MAR · 地址自动加"],
        [c(4), "DC · 计数自动减"],
        [c(5), "CR · 方向 / 方式 / 状态"],
        [c(6), "PHASE 1 · 预处理"],
        [c(7), "PHASE 2 · 传输"],
        [c(8), "PHASE 3 · 后处理"],
      ],
      "DMA",
    ),
  };

  const actor = useActor(S05_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        {f >= c(9, 10) ? (
          <Callout x={560} y={520} w={360} title="块传输的真意" tone={C.ok} arrow="u">
            CPU 只配置一次，控制器连续搬 —— 不是一拍搬完
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="05" label="DMA" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 8)} name="pop" vol={0.34} />
      <Sfx at={c(2, 6)} name="tick" vol={0.38} />
      <Sfx at={c(3, 6)} name="tick" vol={0.38} />
      <Sfx at={c(4, 6)} name="tick" vol={0.38} />
      <Sfx at={c(6, 6)} name="click" vol={0.4} />
      <Sfx at={c(8, 6)} name="chime" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S06 · 抢总线 / 通道 / 收口
// ==========================================================================
const S06_BEATS: Beat[] = [
  { at: 0, x: 640, y: on(FOOT_BUS), mode: "stay" },
  { at: 1, x: 700, y: on(FOOT_BUS), mode: "hop" },
  { at: 2, x: 760, y: on(FOOT_BUS), mode: "hop" },
  { at: 3, x: 820, y: on(FOOT_BUS), mode: "hop" },
  { at: 4, x: 900, y: on(FOOT_BUS), mode: "walk", dur: 24 },
  { at: 5, x: 780, y: on(FOOT_TIMING), mode: "hop" },
  { at: 6, x: 900, y: on(FOOT_TIMING), mode: "walk", dur: 26 },
  { at: 7, x: 1020, y: on(FOOT_TIMING), mode: "hop" },
  { at: 8, x: 1100, y: on(FOOT_TIMING), mode: "stay", pose: "arms" },
  { at: 9, x: 1140, y: on(FOOT_TIMING), mode: "walk", dur: 30 },
];

const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.12, x: 960, y: 540, dur: 30 },
  { at: 1, z: 1.3, x: 820, y: 600, dur: 26 },
  { at: 2, z: 1.3, x: 820, y: 600, dur: 24 },
  { at: 3, z: 1.3, x: 820, y: 600, dur: 24 },
  { at: 4, z: 1.26, x: 900, y: 590, dur: 26 },
  { at: 5, z: 1.24, x: 900, y: 600, dur: 28 },
  { at: 6, z: 1.3, x: 950, y: 600, dur: 26 },
  { at: 7, z: 1.32, x: 1000, y: 600, dur: 24 },
  { at: 8, z: 1.18, x: 960, y: 560, dur: 28 },
  { at: 9, z: 1.06, x: 960, y: 540, dur: 36 },
];

const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 900 },
  { at: 4, x: 1200, y: 800, dur: 22 },
  { at: 6, x: 1240, y: 400, dur: 24 },
  { at: 9, x: 1440, y: 900, dur: 30 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);

  const chan = f >= c(5, 20);
  const state: IOState = chan
    ? {
        view: "timing",
        mode: "chan",
        step: pick(f, [[c(5), 0], [c(6), 1], [c(7), 2]], -1) as number,
        play: Math.min(1, Math.max(0, (f - c(5)) / 420)),
        status: "CHANNEL · 一台 I/O 处理机",
      }
    : {
        view: "bus",
        row: pick(f, [[c(1), 0], [c(2), 1], [c(3), 2], [c(4), 2]], -1),
        status: pick(
          f,
          [
            [c(0), "ARB · 3 METHODS"],
            [c(1), "BUS MASTERING"],
            [c(2), "CYCLE STEALING"],
            [c(3), "TIME DIVISION"],
            [c(4), "PRIORITY · DMA > CPU"],
          ],
          "ARB",
        ),
      };

  const actor = useActor(S06_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        {f >= c(7, 10) && f < c(8, 10) ? (
          <Callout x={560} y={470} w={330} title="差在哪" tone={C.ctrl} arrow="u">
            DMA 只会搬数，通道会执行指令
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="06" label="抢总线 · 通道" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 6)} name="tick" vol={0.38} />
      <Sfx at={c(2, 6)} name="tick" vol={0.38} />
      <Sfx at={c(3, 6)} name="tick" vol={0.38} />
      <Sfx at={c(5, 10)} name="whoosh" vol={0.3} />
      <Sfx at={c(7, 10)} name="pop" vol={0.32} />
      <Sfx at={c(9, 8)} name="chime" vol={0.3} />
    </>
  );
};
