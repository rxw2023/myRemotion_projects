import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { PhySignalApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 物理层第 1 集《信号》· s00 ~ s08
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
    view: "iface",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[4, 1]],
    status: [[0, "物理层：只认电平和光"], [3, "四类接口特性"], [6, "四样都要对得上"], [7, "这一集的路线：量 → 算 → 换"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1270, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.07, x: 990, y: 520, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 820, y: 280, dur: 24 }, { at: 6, x: 900, y: 520, dur: 24 }],
    sfx: [[2, "tick", 0.28], [7, "chime", 0.22]],
  },
  {
    id: "s01",
    view: "symbol",
    step: [[0, 0], [1, 1], [3, 3], [4, 3], [5, 4], [6, 5], [7, 6], [8, 7], [9, 8]],
    done: [[0, 1], [3, 2], [8, 3], [9, 4]],
    status: [[0, "先给信号一把尺子"], [1, "四个名词"], [3, "码元 = 一个脉冲"], [5, "四档振幅 → 2 bit"], [8, "波特 ≠ 比特"], [9, "比特率 = 波特率 × log₂V"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.08, x: 930, y: 520, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 1180, y: 300, dur: 22 }, { at: 6, x: 760, y: 420, dur: 22 }],
    sfx: [[1, "tick", 0.28], [6, "pop", 0.3]],
  },
  {
    id: "s02",
    view: "rate",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [7, 6]],
    done: [[0, 4], [4, 5], [6, 6]],
    status: [[0, "带宽有两个意思"], [1, "通信里：频率范围 Hz"], [2, "网络里：速率 bit/s"], [4, "吞吐量 ≤ 带宽"], [7, "单位：10³ 还是 2¹⁰"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 2, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.07, x: 980, y: 520, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 250, dur: 22 }, { at: 4, x: 900, y: 400, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3]],
  },
  {
    id: "s03",
    view: "delay",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 4], [6, 6], [7, 7], [8, 8]],
    done: [[0, 6], [5, 7], [8, 8]],
    status: [[0, "总时延 = 四段之和"], [1, "发送时延"], [2, "传播时延"], [4, "处理 + 排队"], [7, "时延带宽积"], [8, "以比特为单位的链路长度"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.07, x: 960, y: 500, dur: 26 }, { at: 8, z: 1.02, x: 960, y: 560, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 700, y: 240, dur: 22 }, { at: 6, x: 800, y: 530, dur: 22 }],
    sfx: [[1, "pop", 0.3], [6, "tick", 0.28]],
  },
  {
    id: "s04",
    view: "nyquist",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [5, 5], [6, 6], [7, 7]],
    done: [[0, 8], [4, 9], [6, 10]],
    status: [[0, "两条定理，先看无噪声"], [2, "C = 2W · log₂V"], [3, "2W 是波特率上限"], [6, "3kHz + 四电平 = 12 kbps"], [7, "只跟 W 和 V 有关"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 940, y: 480, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 900, y: 240, dur: 22 }, { at: 6, x: 800, y: 560, dur: 22 }],
    sfx: [[2, "tick", 0.28], [6, "chime", 0.22]],
  },
  {
    id: "s05",
    view: "shannon",
    step: [[0, 0], [1, 1], [3, 3], [4, 5], [6, 6], [7, 8], [9, 9]],
    done: [[0, 10], [3, 11], [7, 12], [9, 13]],
    status: [[0, "有噪声：香农"], [1, "C = W · log₂(1+S/N)"], [3, "跟电平数无关"], [5, "dB 换回比值"], [8, "3kHz + 30dB ≈ 30 kbps"], [9, "都给就取小的"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.07, x: 950, y: 500, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 880, y: 250, dur: 22 }, { at: 5, x: 760, y: 430, dur: 22 }],
    sfx: [[2, "tick", 0.28], [5, "pop", 0.3]],
  },
  {
    id: "s06",
    view: "encode",
    step: [[0, 0], [2, 3], [3, 4], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10], [11, 11]],
    done: [[0, 13], [4, 14], [5, 15], [7, 16], [8, 17], [10, 18]],
    status: [[0, "比特怎么变成波形"], [2, "五种编码并排"], [4, "RZ：后半回零"], [6, "NRZI：0 变 1 不变"], [8, "曼彻斯特：中间必跳"], [9, "差分：0 不变 1 变"], [11, "波特率翻倍，换自同步"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1284, y: FOOT, mode: "walk", dur: 16 }, { at: 11, x: 1300, y: FOOT, mode: "walk", dur: 14 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 940, y: 470, dur: 26 }, { at: 8, z: 1.02, x: 960, y: 520, dur: 26 }, { at: 11, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 780, y: 300, dur: 22 }, { at: 8, x: 900, y: 520, dur: 22 }, { at: 10, x: 800, y: 680, dur: 22 }],
    sfx: [[2, "tick", 0.28], [5, "pop", 0.3], [8, "tick", 0.28], [10, "pop", 0.26]],
  },
  {
    id: "s07",
    view: "mod",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 6]],
    done: [[0, 18], [4, 19], [6, 20]],
    status: [[0, "调制：把数字搬到载波上"], [1, "ASK 调幅度"], [2, "FSK 调频率"], [3, "PSK 调相位"], [5, "16QAM = 4 bit / 码元"], [7, "看大小 / 疏密 / 正反"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.06, x: 980, y: 500, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 800, y: 300, dur: 22 }, { at: 5, x: 1230, y: 470, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "chime", 0.22]],
  },
  {
    id: "s08",
    view: "sum",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 5], [5, 6], [7, 7], [8, 8], [9, 9]],
    done: [[0, 20]],
    status: [[0, "三句话收口"], [1, "量指标"], [2, "算极限"], [3, "换波形"], [5, "三个易错点"], [9, "下一集：交换方式与设备"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 960, y: 500, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 250, dur: 22 }, { at: 5, x: 800, y: 560, dur: 22 }, { at: 8, x: 1230, y: 600, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3], [9, "chime", 0.24]],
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
      <Audio src={staticFile(`phy-signal/${c.id}.wav`)} />
      <Camera shots={c.shots} cues={list}>
        <Desktop>
          <PhySignalApp s={s} />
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
