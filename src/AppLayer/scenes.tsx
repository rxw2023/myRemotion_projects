import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { pick } from "../shared/ls/tokens";
import { Captions, Desktop, Sfx } from "../shared/ls/ui";
import { AppLayerApp } from "./app";
import { NS } from "./state";

// ==========================================================================
// 《应用层》· s00 ~ s10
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

const seq = (n: number): [number, number][] => Array.from({ length: n }, (_, i) => [i, i] as [number, number]);

const SCENES: Cfg[] = [
  {
    id: "s00",
    view: "map",
    step: seq(8),
    done: [[0, 0]],
    status: [[0, "应用层：协议最多的一层"], [3, "四块：模型 / 域名 / 应用 / WWW"], [5, "三个经典应用"], [7, "这一集的地图"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 960, y: 500, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 26 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 760, y: 280, dur: 22 }, { at: 6, x: 900, y: 520, dur: 22 }],
    sfx: [[2, "tick", 0.28], [5, "pop", 0.3], [7, "chime", 0.22]],
  },
  {
    id: "s01",
    view: "cs",
    step: seq(9),
    done: [[0, 0], [8, 2]],
    status: [[0, "C/S：客户端请求，服务器响应"], [2, "服务器是瓶颈也是单点"], [4, "P2P：节点对等"], [6, "可扩展，但难管理"], [8, "C/S 靠中心，P2P 靠人多"]],
    beats: [{ at: 0, x: 1290, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.06, x: 950, y: 480, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 700, y: 300, dur: 22 }, { at: 4, x: 1180, y: 300, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s02",
    view: "dns",
    step: seq(10),
    done: [[0, 2], [4, 3], [9, 4]],
    status: [[0, "域名从右往左越来越具体"], [4, "四类域名服务器"], [5, "根只指路"], [7, "权威才存记录"], [8, "本地替你跑腿"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 5, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 9, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 5, z: 1.05, x: 960, y: 460, dur: 26 }, { at: 9, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 700, y: 260, dur: 22 }, { at: 5, x: 1060, y: 300, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3], [9, "chime", 0.22]],
  },
  {
    id: "s03",
    view: "resolve",
    step: seq(9),
    done: [[0, 4], [8, 5]],
    status: [[0, "递归 vs 迭代"], [1, "递归：我只问一次"], [2, "迭代：你给我线索"], [4, "实际：主机到本地递归"], [7, "全递归会累死根服务器"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.04, x: 960, y: 460, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 800, y: 300, dur: 22 }, { at: 5, x: 1000, y: 380, dur: 22 }],
    sfx: [[2, "tick", 0.28], [4, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s04",
    view: "dnscache",
    step: seq(7),
    done: [[0, 5], [6, 6]],
    status: [[0, "三层缓存"], [3, "TTL 决定存活多久"], [5, "过期就重新解析"], [6, "换 IP 的生效延迟"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 3, x: 1266, y: FOOT, mode: "hop" }, { at: 6, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 960, y: 470, dur: 26 }, { at: 6, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 280, dur: 22 }, { at: 4, x: 900, y: 420, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3]],
  },
  {
    id: "s05",
    view: "ftp",
    step: seq(9),
    done: [[0, 6], [4, 7], [8, 8]],
    status: [[0, "FTP 用两条 TCP 连接"], [1, "控制连接 21，一直开着"], [2, "数据连接按需建立"], [4, "主动 / 被动看谁先连"], [7, "ASCII / 二进制"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 430, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 800, y: 280, dur: 22 }, { at: 5, x: 1260, y: 320, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s06",
    view: "mail",
    step: seq(9),
    done: [[0, 9], [4, 10], [8, 11]],
    status: [[0, "邮件系统三个部分"], [2, "UA：写、看、存"], [3, "服务器：收、存、转"], [4, "SMTP 25 推"], [5, "POP3 110 拉"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.04, x: 960, y: 460, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 780, y: 280, dur: 22 }, { at: 5, x: 1180, y: 560, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s07",
    view: "format",
    step: seq(8),
    done: [[0, 11], [3, 12], [7, 13]],
    status: [[0, "信封 / 首部 / 主体"], [2, "To、From 必有"], [4, "MIME 扩展三样能力"], [7, "中文和附件都靠它"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 7, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.05, x: 940, y: 460, dur: 26 }, { at: 7, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 720, y: 300, dur: 22 }, { at: 4, x: 800, y: 540, dur: 22 }],
    sfx: [[1, "tick", 0.28], [4, "pop", 0.3]],
  },
  {
    id: "s08",
    view: "http",
    step: seq(9),
    done: [[0, 13], [1, 14], [2, 15], [6, 16]],
    status: [[0, "URL / HTTP / HTML"], [2, "HTTP 无状态"], [4, "靠 Cookie 补"], [5, "五个方法"], [6, "三个状态码"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.05, x: 940, y: 440, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 760, y: 240, dur: 22 }, { at: 6, x: 900, y: 480, dur: 22 }],
    sfx: [[1, "tick", 0.28], [6, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s09",
    view: "conn",
    step: seq(9),
    done: [[0, 16], [5, 17], [8, 18]],
    status: [[0, "短连接：一次一个 TCP"], [2, "长连接：一条跑到黑"], [3, "1.0 默认短，1.1 默认长"], [5, "流水线：不等响应"], [8, "队头阻塞"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop", look: "u" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 3, z: 1.04, x: 960, y: 460, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 2, x: 780, y: 300, dur: 22 }, { at: 6, x: 1100, y: 340, dur: 22 }],
    sfx: [[2, "tick", 0.28], [6, "pop", 0.3], [8, "chime", 0.22]],
  },
  {
    id: "s10",
    view: "cookie",
    step: seq(9),
    done: [[0, 18], [4, 19]],
    status: [[0, "Set-Cookie 下发"], [2, "Cookie 首部回带"], [3, "服务器认得你了"], [4, "应用层收口"], [8, "五层全部讲完"]],
    beats: [{ at: 0, x: 1300, y: FOOT, mode: "stay" }, { at: 4, x: 1266, y: FOOT, mode: "hop" }, { at: 8, x: 1300, y: FOOT, mode: "walk", dur: 16 }],
    shots: [{ at: 0, z: 1.0, x: 960, y: 540, dur: 28 }, { at: 4, z: 1.04, x: 940, y: 500, dur: 26 }, { at: 8, z: 1.0, x: 960, y: 540, dur: 24 }],
    cursor: [{ at: 0, x: 1500, y: 860 }, { at: 1, x: 720, y: 260, dur: 22 }, { at: 5, x: 800, y: 560, dur: 22 }],
    sfx: [[1, "tick", 0.28], [5, "pop", 0.3], [8, "chime", 0.24]],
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
      <Audio src={staticFile(`app-layer/${c.id}.wav`)} />
      <Camera shots={c.shots} cues={list}>
        <Desktop>
          <AppLayerApp s={s} />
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
