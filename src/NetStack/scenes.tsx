import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { NetStackApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 《计算机网络概述》· s00 ~ s09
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
    status: [[0, "这一集：整个网络的骨架"], [2, "三件事：分层 / 设备 / 协议"], [4, "设备看它看得懂什么"], [6, "这一章是全书的地图"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 960, y: 500, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 780, y: 300, dur: 22 }, { at: 6, x: 900, y: 520, dur: 22 }],
    sfx: [[2, "tick", 0.28], [5, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s01",
    view: "seven",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    done: [[0, 0], [5, 2]],
    status: [[0, "物链网输会示用"], [2, "下三层：通信子网"], [4, "上三层：资源子网"], [5, "传输层承上启下"], [7, "会话 / 表示"], [8, "应用层协议最多"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 940, y: 480, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 780, y: 260, dur: 22 }, { at: 5, x: 900, y: 500, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3]],
  },
  {
    id: "s02",
    view: "funcs",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[0, 2], [7, 3]],
    status: [[0, "每层一句话"], [1, "物理层：透明传比特"], [2, "链路层：把链路变可靠"], [3, "网络层：路由选择"], [4, "传输层：端到端"], [5, "会话层：检查点"], [6, "表示层：编码压缩加密"], [7, "应用层：协议最多"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.04, x: 940, y: 460, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 700, y: 560, dur: 22 }, { at: 5, x: 760, y: 380, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s03",
    view: "e2e",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]],
    done: [[0, 3], [6, 4]],
    status: [[0, "点到点 vs 端到端"], [1, "点到点：相邻节点"], [3, "端到端：两个进程"], [4, "链路层是点到点"], [5, "传输层是端到端"], [6, "只有传输层起才叫端到端"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 940, y: 440, dur: 26 }, { at: 6, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 700, y: 270, dur: 22 }, { at: 3, x: 700, y: 400, dur: 22 }],
    sfx: [[1, "tick", 0.28], [3, "pop", 0.3]],
  },
  {
    id: "s04",
    view: "models",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[0, 4], [7, 5]],
    status: [[0, "OSI 7 / 五层 5 / TCP-IP 4"], [1, "TCP/IP 只有四层"], [3, "网络接口层合并物理+链路"], [4, "应用层合并会话+表示+应用"], [5, "五层是折中"], [6, "七层考试、四层工程、五层学习"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.04, x: 980, y: 460, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 1250, y: 300, dur: 22 }, { at: 4, x: 900, y: 420, dur: 22 }],
    sfx: [[2, "tick", 0.28], [4, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s05",
    view: "pdu",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    done: [[0, 5], [5, 6], [7, 7]],
    status: [[0, "每层数据都有自己的名字"], [2, "传输层：报文段"], [3, "网络层：分组"], [4, "链路层：帧"], [5, "往下加首部 = 封装"], [7, "英文名：segment / packet / frame / bit"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 470, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 720, y: 300, dur: 22 }, { at: 5, x: 1150, y: 320, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3]],
  },
  {
    id: "s06",
    view: "domains",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    done: [[0, 7], [4, 8], [8, 9]],
    status: [[0, "设备的层次看能不能划边界"], [2, "冲突域：同时发就撞"], [3, "集线器不隔离冲突域"], [4, "广播域：广播能传到"], [6, "路由器拦广播"], [8, "交换机隔冲突、路由器隔广播"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.04, x: 960, y: 460, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 700, y: 300, dur: 22 }, { at: 4, x: 700, y: 520, dur: 22 }],
    sfx: [[2, "tick", 0.28], [4, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s07",
    view: "devices",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]],
    done: [[0, 9], [4, 10], [7, 11]],
    status: [[0, "五个设备排一张表"], [1, "物理层设备：两个域都不隔离"], [3, "路由器两个都隔离"], [5, "交换机 = 多端口网桥"], [7, "看懂到哪一层，就属于哪一层"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 960, y: 420, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 800, y: 260, dur: 22 }, { at: 5, x: 800, y: 600, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3]],
  },
  {
    id: "s08",
    view: "protos",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9]],
    done: [[0, 11], [1, 12], [6, 13], [9, 14], [10, 15]],
    status: [[0, "协议：语法 / 语义 / 时序"], [2, "应用层六个端口"], [7, "传输层：TCP / UDP"], [8, "网络层：IP / ICMP"], [9, "链路层：ARP / PPP / HDLC"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 920, y: 440, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 250, dur: 22 }, { at: 4, x: 800, y: 430, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3], [9, "chime", 0.22]],
  },
  {
    id: "s09",
    view: "sum",
    step: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    done: [[0, 16]],
    status: [[0, "四句话收口"], [1, "分层"], [2, "数据"], [3, "设备"], [4, "协议"], [7, "剩下传输层与应用层"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 940, y: 480, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 260, dur: 22 }, { at: 6, x: 800, y: 660, dur: 22 }],
    sfx: [[1, "tick", 0.28], [6, "pop", 0.3], [8, "chime", 0.24]],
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
      <Audio src={staticFile(`net-stack/${c.id}.wav`)} />
      <Camera shots={c.shots} cues={list}>
        <Desktop>
          <NetStackApp s={s} />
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
