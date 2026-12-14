import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { DllFinalApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 数据链路层第 2 集《收口》· s00 ~ s10
// ==========================================================================

export const M_H = 105;
export const on = (edgeY: number) => edgeY - M_H;
const FOOT = on(900);

type Cfg = {
  id: string;
  view: NS["view"];
  step: [number, number][];
  done: [number, number][];
  status: [number, string][];
  beats: Beat[];
  shots: Shot[];
  cursor: CursorCue[];
  sfx: [number, "tick" | "pop" | "chime" | "whoosh", number][];
};

const SCENES: Cfg[] = [
  {
    id: "s00",
    view: "map",
    step: [[2, 2], [4, 5], [6, 6], [7, 7]],
    done: [[0, 0]],
    status: [[1, "PART 2 · 剩下的四类问题"], [2, "纠错 / 可靠 / 抢占 / 真实链路"], [7, "先看海明码"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1270, y: FOOT, mode: "hop" }, { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 420, dur: 28 }, { at: 3, z: 1.03, x: 960, y: 420, dur: 26 }, { at: 6, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 800, y: 260, dur: 24 }, { at: 6, x: 1420, y: 860, dur: 24 }],
    sfx: [[2, "tick", 0.28], [6, "chime", 0.22]],
  },
  {
    id: "s01",
    view: "hamming",
    step: [[1, 1], [3, 3], [4, 4], [7, 7], [8, 8]],
    done: [[0, 0], [8, 1], [9, 2]],
    status: [[0, "HAMMING · 纠一位"], [2, "2^r ≥ k+r+1"], [7, "p1 p2 p3 = 0 1 0"], [8, "码字 0110011"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 300, dur: 28 }, { at: 4, z: 1.04, x: 880, y: 360, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 760, y: 250, dur: 22 }, { at: 8, x: 900, y: 520, dur: 22 }],
    sfx: [[4, "tick", 0.28], [8, "pop", 0.3]],
  },
  {
    id: "s02",
    view: "dist",
    step: [[1, 1], [5, 5], [6, 6], [7, 7]],
    done: [[0, 2], [6, 3], [7, 4]],
    status: [[0, "错误模式 = 出错位置"], [1, "010 → 第 2 位错"], [5, "海明距离 = 不同的位数"], [6, "检错 d−1"], [7, "纠错 ⌊(d−1)/2⌋"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1270, y: FOOT, mode: "hop" }, { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 880, y: 300, dur: 28 }, { at: 5, z: 1.03, x: 900, y: 440, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 780, y: 250, dur: 22 }, { at: 6, x: 800, y: 470, dur: 22 }],
    sfx: [[1, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s03",
    view: "stop",
    step: [[1, 1], [3, 3], [4, 4], [6, 6], [8, 8]],
    done: [[0, 4], [1, 5], [8, 6]],
    status: [[0, "ARQ · 发 / 等 / 超时重传"], [3, "ACK n = 期望 n"], [6, "出错不回 ACK"], [8, "带宽空着"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1270, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 880, y: 300, dur: 28 }, { at: 4, z: 1.02, x: 880, y: 420, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 760, y: 320, dur: 22 }, { at: 6, x: 760, y: 540, dur: 22 }],
    sfx: [[3, "tick", 0.28], [6, "pop", 0.28]],
  },
  {
    id: "s04",
    view: "window",
    step: [[1, 1], [3, 3], [5, 5], [6, 6], [8, 8]],
    done: [[0, 6], [5, 7], [7, 8]],
    status: [[0, "连续 ARQ · 多个帧在路上"], [3, "GBN 回退重传"], [6, "SR 只补丢的那帧"], [8, "回退 vs 挑补"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 880, y: 280, dur: 28 }, { at: 4, z: 1.02, x: 880, y: 380, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 900, y: 280, dur: 22 }, { at: 6, x: 900, y: 400, dur: 22 }],
    sfx: [[3, "pop", 0.3], [6, "tick", 0.28]],
  },
  {
    id: "s05",
    view: "compare",
    step: [[1, 1], [4, 4], [5, 5], [7, 7], [8, 8], [9, 9]],
    done: [[0, 8], [4, 10], [6, 11], [8, 12]],
    status: [[0, "三张表"], [4, "GBN 为什么减一"], [5, "SR 为什么减半"], [7, "停等 U = T/(T+RTT)"], [8, "连续 U = W·T/(T+RTT)"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 280, dur: 28 }, { at: 6, z: 1.02, x: 900, y: 430, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 4, x: 900, y: 300, dur: 22 }, { at: 7, x: 800, y: 520, dur: 22 }],
    sfx: [[4, "tick", 0.28], [7, "pop", 0.3]],
  },
  {
    id: "s06",
    view: "mux",
    step: [[1, 1], [3, 3], [4, 4], [5, 5], [6, 6], [8, 8]],
    done: [[0, 12], [2, 13], [3, 14], [8, 15]],
    status: [[0, "共享介质 · 一人发全网听"], [3, "FDM / TDM / WDM"], [5, "CDM · 分码片"], [8, "内积读结果"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 260, dur: 28 }, { at: 5, z: 1.02, x: 900, y: 400, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 760, y: 340, dur: 22 }, { at: 6, x: 900, y: 500, dur: 22 }],
    sfx: [[3, "tick", 0.28], [6, "pop", 0.3]],
  },
  {
    id: "s07",
    view: "rand",
    step: [[1, 1], [2, 2], [3, 3], [5, 5], [6, 6]],
    done: [[0, 15], [3, 16], [6, 17]],
    status: [[0, "随机访问 · 想发就发"], [2, "纯 ALOHA 18.4%"], [3, "时隙 ALOHA 36.8%"], [5, "CSMA 先听再发"], [6, "三种坚持"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1270, y: FOOT, mode: "hop" }, { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 290, dur: 28 }, { at: 4, z: 1.02, x: 900, y: 420, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 760, y: 260, dur: 22 }, { at: 6, x: 800, y: 430, dur: 22 }],
    sfx: [[2, "pop", 0.3], [6, "tick", 0.28]],
  },
  {
    id: "s08",
    view: "cd",
    step: [[1, 1], [3, 3], [4, 4], [6, 6], [9, 9]],
    done: [[0, 17], [6, 18], [8, 19], [9, 20]],
    status: [[0, "边发边听"], [3, "二进制指数退避"], [4, "k ≤ 10 · 16 次放弃"], [6, "T发 ≥ 2Tp"], [9, "最小帧 64 B"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop", look: "u" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 240, dur: 28 }, { at: 4, z: 1.02, x: 880, y: 360, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 760, y: 350, dur: 22 }, { at: 6, x: 800, y: 500, dur: 22 }],
    sfx: [[3, "tick", 0.28], [6, "pop", 0.3], [9, "chime", 0.22]],
  },
  {
    id: "s09",
    view: "ca",
    step: [[1, 1], [2, 2], [4, 4], [6, 6], [8, 8], [9, 9]],
    done: [[0, 20], [3, 21], [6, 22], [8, 23], [9, 24]],
    status: [[0, "无线不能照搬 CD"], [2, "隐藏站 A ↔ C"], [4, "DIFS → 退避 → DATA → ACK"], [6, "RTS/CTS 与 NAV"], [9, "SIFS < PIFS < DIFS"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop", look: "u" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 240, dur: 28 }, { at: 4, z: 1.02, x: 880, y: 330, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 1180, y: 230, dur: 22 }, { at: 6, x: 800, y: 400, dur: 22 }],
    sfx: [[2, "pop", 0.3], [6, "tick", 0.28], [9, "chime", 0.22]],
  },
  {
    id: "s10",
    view: "lan",
    step: [[1, 1], [4, 4], [5, 5], [7, 7], [8, 8], [9, 9]],
    done: [[0, 24], [4, 30], [6, 32], [8, 33], [9, 34]],
    status: [[0, "以太网帧"], [4, "四种介质"], [5, "交换机转发表"], [7, "三种交换方式"], [9, "VLAN / HDLC / PPP"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1270, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.02, x: 900, y: 240, dur: 28 }, { at: 4, z: 1.02, x: 900, y: 340, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 3, x: 760, y: 230, dur: 22 }, { at: 6, x: 900, y: 450, dur: 22 }],
    sfx: [[2, "tick", 0.28], [7, "pop", 0.3], [10, "chime", 0.24]],
  },
];

const Scene: React.FC<{ c: Cfg }> = ({ c }) => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues(c.id);
  const cd = (i: number, o = 0) => at(i, o);
  const s: NS = {
    view: c.view,
    step: pick(f, c.step.map(([i, v]) => [cd(i), v] as [number, number]), 0),
    done: pick(f, c.done.map(([i, v]) => [cd(i), v] as [number, number]), 0),
    status: pick(f, c.status.map(([i, t]) => [cd(i), t] as [number, string]), ""),
  };
  const actor = useActor(c.beats, list);
  return (
    <>
      <Audio src={staticFile(`dll-final/${c.id}.wav`)} />
      <Camera shots={c.shots} cues={list}>
        <Desktop>
          <DllFinalApp s={s} />
        </Desktop>
        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={c.cursor} cuesList={list} />
      </Camera>
      <Captions text={cur(f)?.text ?? ""} />
      {c.sfx.map(([i, name, vol]) => (
        <Sfx key={`${i}-${name}`} at={cd(i, 4)} name={name} vol={vol} />
      ))}
    </>
  );
};

export const S00 = () => <Scene c={SCENES[0]} />;
export const S01 = () => <Scene c={SCENES[1]} />;
export const S02 = () => <Scene c={SCENES[2]} />;
export const S03 = () => <Scene c={SCENES[3]} />;
export const S04 = () => <Scene c={SCENES[4]} />;
export const S05 = () => <Scene c={SCENES[5]} />;
export const S06 = () => <Scene c={SCENES[6]} />;
export const S07 = () => <Scene c={SCENES[7]} />;
export const S08 = () => <Scene c={SCENES[8]} />;
export const S09 = () => <Scene c={SCENES[9]} />;
export const S10 = () => <Scene c={SCENES[10]} />;
