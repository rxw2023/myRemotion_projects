import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { PhySwitchApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 物理层第 2 集《交换》· s00 ~ s06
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
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[0, 0]],
    status: [[0, "从一端到另一端，中间要交换"], [3, "电路交换：先建路"], [4, "报文交换：整条转"], [5, "分组交换：切开走"], [7, "差别落在时间上"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 960, y: 500, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 780, y: 300, dur: 22 }, { at: 6, x: 900, y: 520, dur: 22 }],
    sfx: [[2, "tick", 0.28], [5, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s01",
    view: "circuit",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[7, 1]],
    status: [[0, "电路交换 = 打电话"], [1, "三阶段"], [2, "沿途预留资源"], [3, "建立后不再选路"], [5, "稳定、时延低"], [6, "浪费 + 建立贵"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.06, x: 940, y: 480, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 240, dur: 22 }, { at: 4, x: 800, y: 440, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3]],
  },
  {
    id: "s02",
    view: "packet",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]],
    done: [[4, 2], [8, 3]],
    status: [[0, "报文：整条一站一站转"], [1, "收完 → 存下 → 查址 → 再发"], [3, "存储转发"], [5, "报文变大，缓存和时延都涨"], [6, "分组：切开 + 首部"], [9, "报文 vs 分组"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 420, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 780, y: 280, dur: 22 }, { at: 6, x: 800, y: 470, dur: 22 }],
    sfx: [[1, "tick", 0.28], [6, "pop", 0.3], [9, "chime", 0.22]],
  },
  {
    id: "s03",
    view: "spacetime",
    step: [[0, 0], [1, 0], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 6], [8, 6]],
    done: [[4, 4]],
    status: [[0, "一张图：横轴距离、纵轴时间"], [2, "电路：一条直线贯到底"], [3, "报文：楼梯最宽"], [4, "分组：楼梯最密"], [5, "竖直 = 传输，斜线 = 传播"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.04, x: 1000, y: 460, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 760, y: 300, dur: 22 }, { at: 5, x: 900, y: 560, dur: 22 }],
    sfx: [[2, "tick", 0.28], [4, "pop", 0.3], [6, "chime", 0.22]],
  },
  {
    id: "s04",
    view: "calc",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]],
    done: [[7, 5]],
    status: [[0, "考的就是算时间"], [1, "电路：建立 + 数据量/B"], [2, "分组：n 个分组的流水线"], [4, "不用等前面的到终点"], [6, "瓶颈按最慢链路算"], [8, "发送看量，传播看距离"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 460, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 240, dur: 22 }, { at: 6, x: 800, y: 520, dur: 22 }],
    sfx: [[1, "tick", 0.28], [6, "pop", 0.3]],
  },
  {
    id: "s05",
    view: "vc",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    done: [[7, 6]],
    status: [[0, "分组交换内部还分两种"], [1, "数据报：无连接、独立选路"], [3, "虚电路：先建逻辑通路"], [4, "只是逻辑上的一条路"], [6, "IP 是数据报，ATM 是虚电路"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 960, y: 440, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 1100, y: 300, dur: 22 }, { at: 5, x: 800, y: 540, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s06",
    view: "dev",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]],
    done: [[3, 7], [5, 8], [7, 9], [9, 10]],
    status: [[0, "物理层设备只管电信号"], [2, "集线器：一进全出"], [4, "中继器：放大整形"], [6, "网卡：数字 ↔ 信号"], [8, "三种介质"], [9, "物理层收口"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 440, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 760, y: 280, dur: 22 }, { at: 6, x: 1180, y: 480, dur: 22 }],
    sfx: [[2, "tick", 0.28], [6, "pop", 0.3], [9, "chime", 0.24]],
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
      <Audio src={staticFile(`phy-switch/${c.id}.wav`)} />
      <Camera shots={c.shots} cues={list}>
        <Desktop>
          <PhySwitchApp s={s} />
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
