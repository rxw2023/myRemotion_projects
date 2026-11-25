import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { C, pick } from "../shared/ls/tokens";
import { Callout, Captions, Chapter, Desktop, Sfx } from "../shared/ls/ui";
import { IOApp, IOState } from "./app";

// ==========================================================================
// I/O 篇的几何：吉祥物只站在真元素的上沿
// ==========================================================================
export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;

const PATH_BUS = 355;
const PATH_IFACE = 470;
const PATH_EXT = 731;
const PATH_DEV = 788;
const FOOT_IFACE = 900;
const FOOT_PORT = 900;

// ==========================================================================
// S00 · 总线的两头
// ==========================================================================
const S00_BEATS: Beat[] = [
  { at: 0, x: 700, y: on(PATH_BUS), mode: "stay" },
  { at: 1, x: 830, y: on(PATH_BUS), mode: "walk", dur: 44 },
  { at: 2, x: 900, y: on(PATH_IFACE), mode: "hop" },
  { at: 3, x: 720, y: on(PATH_BUS), mode: "hop" },
  { at: 3, offset: 120, x: 640, y: on(PATH_EXT), mode: "hop" },
  { at: 4, x: 780, y: on(PATH_IFACE), mode: "hop" },
  { at: 4, offset: 80, x: 1000, y: on(PATH_IFACE), mode: "walk", dur: 40 },
  { at: 5, x: 620, y: on(PATH_DEV), mode: "hop" },
];

const S00_SHOTS: Shot[] = [
  { at: 0, z: 1.1, x: 960, y: 540, dur: 30 },
  { at: 1, z: 1.22, x: 950, y: 480, dur: 30 },
  { at: 2, z: 1.5, x: 870, y: 570, dur: 28 },
  { at: 3, z: 1.26, x: 890, y: 430, dur: 26 },
  { at: 3, offset: 110, z: 1.32, x: 890, y: 730, dur: 26 },
  { at: 4, z: 1.86, x: 880, y: 585, dur: 30 },
  { at: 5, z: 1.22, x: 900, y: 640, dur: 32 },
];

const S00_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 880 },
  { at: 2, x: 1120, y: 600, dur: 26 },
  { at: 4, x: 1240, y: 520, dur: 24 },
  { at: 5, x: 1420, y: 900, dur: 26 },
];

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s00");
  const c = (i: number, o = 0) => at(i, o);

  const state: IOState = {
    view: "path",
    hl: pick(
      f,
      [
        [c(2), ["host", "ext"] as IOState["hl"]],
        [c(3), ["bus"] as IOState["hl"]],
        [c(3, 120), ["dev"] as IOState["hl"]],
        [c(4), ["host"] as IOState["hl"]],
        [c(4, 80), ["ext"] as IOState["hl"]],
        [c(5), ["host", "ext", "dev"] as IOState["hl"]],
      ],
      [],
    ),
    device: pick(f, [[c(3, 130), 0], [c(4), 1], [c(5), 0]], -1),
    status: pick(
      f,
      [
        [c(0), "IDLE · 4 DEVICE"],
        [c(2), "IFACE 0x60 · 已连接"],
        [c(3), "BUS PCIe · DMI"],
        [c(4), "IFACE · 主机侧 / 外设侧"],
      ],
      "IDLE",
    ),
  };

  const actor = useActor(S00_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s00.wav")} />
      <Camera shots={S00_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        {f >= c(4, 40) ? (
          <Callout x={560} y={300} w={300} title="同一个实体" tone={C.warn} arrow="u">
            接口讲“接在哪”，控制器讲“管什么”
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S00_CURSOR} cuesList={list} />
      </Camera>

      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 6)} name="jump" vol={0.32} />
      <Sfx at={c(3, 8)} name="whoosh" vol={0.26} />
      <Sfx at={c(4, 8)} name="pop" vol={0.32} />
      <Sfx at={c(5, 6)} name="jump" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S01 · 接口的五个功能
// ==========================================================================
const S01_BEATS: Beat[] = [
  { at: 0, x: 620, y: on(FOOT_IFACE), mode: "stay" },
  { at: 1, x: 700, y: on(FOOT_IFACE), mode: "hop" },
  { at: 2, x: 800, y: on(FOOT_IFACE), mode: "hop" },
  { at: 3, x: 900, y: on(FOOT_IFACE), mode: "hop" },
  { at: 4, x: 1000, y: on(FOOT_IFACE), mode: "hop" },
  { at: 5, x: 1100, y: on(FOOT_IFACE), mode: "hop" },
  { at: 6, x: 1180, y: on(FOOT_IFACE), mode: "walk", dur: 26, pose: "arms" },
];

const S01_SHOTS: Shot[] = [
  { at: 0, z: 1.18, x: 960, y: 560, dur: 30 },
  { at: 1, z: 1.34, x: 800, y: 570, dur: 28 },
  { at: 2, z: 1.34, x: 800, y: 590, dur: 26 },
  { at: 3, z: 1.34, x: 820, y: 600, dur: 26 },
  { at: 4, z: 1.34, x: 1000, y: 600, dur: 26 },
  { at: 5, z: 1.3, x: 900, y: 600, dur: 28 },
  { at: 6, z: 1.14, x: 960, y: 560, dur: 32 },
];

const S01_CURSOR: CursorCue[] = [
  { at: 0, x: 1500, y: 880 },
  { at: 1, x: 1100, y: 300, dur: 24 },
  { at: 4, x: 1250, y: 380, dur: 24 },
  { at: 6, x: 1400, y: 880, dur: 26 },
];

export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s01");
  const c = (i: number, o = 0) => at(i, o);

  const state: IOState = {
    view: "iface",
    fn: pick(f, [[c(1), 0], [c(2), 1], [c(3), 2], [c(4), 3], [c(5), 4]], -1),
    reg: pick(f, [[c(1), 0], [c(3), 2], [c(4), 1]], -1),
    status: pick(
      f,
      [
        [c(0), "IFACE FUNCTIONS · 5"],
        [c(1), "BUFFER · 速度匹配"],
        [c(2), "CONVERT · 串并 / 数模"],
        [c(3), "TIMING · 命令 → 动作序列"],
        [c(4), "STATUS · SR 只读"],
        [c(5), "CHANNEL · 两条通路"],
      ],
      "IFACE",
    ),
  };

  const actor = useActor(S01_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s01.wav")} />
      <Camera shots={S01_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        {f >= c(4, 20) && f < c(5, 10) ? (
          <Callout x={1120} y={252 - 96} w={280} title="状态寄存器" tone={C.warn} arrow="d">
            CPU 只读它，就知道设备忙不忙
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S01_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="01" label="五件事" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 6)} name="tick" vol={0.4} />
      <Sfx at={c(2, 6)} name="tick" vol={0.4} />
      <Sfx at={c(3, 6)} name="tick" vol={0.4} />
      <Sfx at={c(4, 6)} name="tick" vol={0.4} />
      <Sfx at={c(5, 6)} name="tick" vol={0.4} />
      <Sfx at={c(6, 8)} name="chime" vol={0.3} />
    </>
  );
};

// ==========================================================================
// S02 · 端口与编址
// ==========================================================================
const S02_BEATS: Beat[] = [
  { at: 0, x: 620, y: on(FOOT_PORT), mode: "stay" },
  { at: 1, x: 660, y: on(FOOT_PORT), mode: "hop" },
  { at: 2, x: 720, y: on(FOOT_PORT), mode: "hop" },
  { at: 3, x: 780, y: on(FOOT_PORT), mode: "hop" },
  { at: 4, x: 860, y: on(FOOT_PORT), mode: "walk", dur: 26 },
  { at: 5, x: 980, y: on(FOOT_PORT), mode: "walk", dur: 30, look: "u" },
  { at: 7, x: 1080, y: on(FOOT_PORT), mode: "hop", look: "u" },
  { at: 9, x: 1180, y: on(FOOT_PORT), mode: "walk", dur: 26 },
];

const S02_SHOTS: Shot[] = [
  { at: 0, z: 1.18, x: 960, y: 560, dur: 30 },
  { at: 1, z: 1.36, x: 760, y: 580, dur: 26 },
  { at: 2, z: 1.36, x: 760, y: 580, dur: 24 },
  { at: 3, z: 1.36, x: 760, y: 580, dur: 24 },
  { at: 4, z: 1.28, x: 920, y: 570, dur: 28 },
  { at: 5, z: 1.4, x: 1120, y: 570, dur: 30 },
  { at: 6, z: 1.42, x: 1120, y: 580, dur: 24 },
  { at: 7, z: 1.4, x: 1120, y: 570, dur: 28 },
  { at: 8, z: 1.42, x: 1120, y: 580, dur: 24 },
  { at: 9, z: 1.18, x: 960, y: 560, dur: 30 },
];

const S02_CURSOR: CursorCue[] = [
  { at: 0, x: 1480, y: 880 },
  { at: 2, x: 860, y: 380, dur: 22 },
  { at: 5, x: 1240, y: 330, dur: 26 },
  { at: 7, x: 1240, y: 500, dur: 26 },
  { at: 9, x: 1420, y: 900, dur: 24 },
];

export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s02");
  const c = (i: number, o = 0) => at(i, o);

  const state: IOState = {
    view: "port",
    ports: pick(f, [[c(1), 0], [c(2), 1], [c(3), 2]], -1),
    addr: pick<"mmio" | "pmio" | null>(f, [[c(5), "mmio"], [c(7), "pmio"]], null),
    status: pick(
      f,
      [
        [c(0), "PORT · CPU 可见的寄存器"],
        [c(4), "ADDRESSING · MMIO / PMIO"],
        [c(5), "MMIO · 设备寄存器进内存空间"],
        [c(7), "PMIO · 独立 I/O 空间"],
      ],
      "PORT",
    ),
  };

  const actor = useActor(S02_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-io/s02.wav")} />
      <Camera shots={S02_SHOTS} cues={list}>
        <Desktop>
          <IOApp s={state} />
        </Desktop>
        {f >= c(6, 10) && f < c(7, 20) ? (
          <Callout x={960} y={392} w={330} title="一条普通指令" tone={C.data} arrow="u">
            MOV 就能读设备寄存器，因为它在内存地址空间里
          </Callout>
        ) : null}
        {f >= c(8, 10) && f < c(9, 10) ? (
          <Callout x={960} y={556} w={330} title="只能用专用指令" tone={C.warn} arrow="u">
            IN / OUT 访问 I/O 端口，普通内存地址用不了
          </Callout>
        ) : null}
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S02_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="02" label="端口与编址" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 6)} name="tick" vol={0.38} />
      <Sfx at={c(5, 8)} name="pop" vol={0.34} />
      <Sfx at={c(7, 8)} name="pop" vol={0.34} />
      <Sfx at={c(9, 6)} name="chime" vol={0.28} />
    </>
  );
};
