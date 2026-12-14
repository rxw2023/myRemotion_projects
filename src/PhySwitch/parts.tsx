import React from "react";
import { C, F } from "../shared/ls/tokens";

// ==========================================================================
// 《物理层 · 交换》本集零件
//
// 核心是 SpaceTime：同一张"距离—时间"图上，三种交换各画一遍。
//   竖直段 = 传输（把比特推上链路），斜线段 = 传播（信号在路上跑）
//   电路：一条直线贯到底（不存储转发）
//   报文：楼梯，每级都很宽（整条报文收完才发）
//   分组：楼梯很密，前后重叠（流水线）
// ==========================================================================

/** 时空图的归一化参数：3 段链路、4 个节点 */
const N_JUMP = 3;
const T_PROP = 0.08; // 每跳传播
const T_UNIT = 0.07; // 一个分组的发送时延
const T_MSG = 0.2; // 整条报文的发送时延（= 4 个分组）
const T_SETUP = 0.18; // 电路建立
const T_MAX = 0.9;
const NPKT = 4;

type Pt = [number, number];

const seg = (a: Pt, b: Pt) => [a, b] as [Pt, Pt];

const shapes = (kind: "circuit" | "message" | "packet"): { pts: Pt[]; dash?: boolean }[] => {
  if (kind === "circuit") {
    return [
      // 建立：信令绕一圈，虚线
      { pts: [seg([0, 0], [1, T_SETUP])[0], seg([0, 0], [1, T_SETUP])[1]], dash: true },
      { pts: [[0, T_SETUP], [0, T_SETUP + T_UNIT]] },
      { pts: [[0, T_SETUP + T_UNIT], [1, T_SETUP + T_UNIT + N_JUMP * T_PROP]] },
    ];
  }
  if (kind === "message") {
    const out: { pts: Pt[] }[] = [];
    for (let j = 0; j < N_JUMP; j += 1) {
      const t = j * (T_MSG + T_PROP);
      out.push({ pts: [[j / N_JUMP, t], [j / N_JUMP, t + T_MSG]] });
      out.push({ pts: [[j / N_JUMP, t + T_MSG], [(j + 1) / N_JUMP, t + T_MSG + T_PROP]] });
    }
    return out;
  }
  const out: { pts: Pt[] }[] = [];
  for (let i = 0; i < NPKT; i += 1) {
    for (let j = 0; j < N_JUMP; j += 1) {
      const t0 = (i + j) * T_UNIT;
      out.push({ pts: [[j / N_JUMP, t0], [j / N_JUMP, t0 + T_UNIT]] });
      out.push({ pts: [[j / N_JUMP, t0 + T_UNIT], [(j + 1) / N_JUMP, t0 + T_UNIT + T_PROP]] });
    }
  }
  return out;
};

export const SpaceTime: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "circuit" | "message" | "packet";
  tone?: string;
  dim?: boolean;
  labels?: boolean;
  showAxes?: boolean;
}> = ({ x, y, w, h, kind, tone = C.data, dim, labels = true, showAxes = true }) => {
  const X = (d: number) => x + d * w;
  const Y = (t: number) => y + (t / T_MAX) * h;
  const list = shapes(kind);

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }} opacity={dim ? 0.35 : 1}>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={X(i / N_JUMP)} y1={y - 6} x2={X(i / N_JUMP)} y2={y + h + 6} stroke={C.line2} strokeWidth={1.2} strokeDasharray="4 5" />
      ))}
      {list.map((s, i) => (
        <polyline
          key={i}
          points={s.pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}
          fill="none"
          stroke={tone}
          strokeWidth={s.dash ? 1.6 : 2.4}
          strokeDasharray={s.dash ? "5 5" : undefined}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {showAxes ? (
        <>
          <line x1={x} y1={y + h + 14} x2={x + w} y2={y + h + 14} stroke={C.line2} strokeWidth={1} />
          <text x={x + w + 6} y={y + h + 18} fontFamily={F.mono} fontSize={9} fill={C.ink4}>
            距离
          </text>
          <line x1={x - 12} y1={y} x2={x - 12} y2={y + h} stroke={C.line2} strokeWidth={1} />
          <text x={x - 30} y={y - 4} fontFamily={F.mono} fontSize={9} fill={C.ink4}>
            时间
          </text>
        </>
      ) : null}
      {labels
        ? ["A", "B", "C", "D"].map((n, i) => (
            <text key={n} x={X(i / N_JUMP)} y={y + h + 30} fontFamily={F.mono} fontSize={10} fill={C.ink4} textAnchor="middle">
              {n}
            </text>
          ))
        : null}
    </svg>
  );
};

/** 三阶段条：建立 / 传输 / 释放 */
export const PhaseBar: React.FC<{ x: number; y: number; w: number; hot?: number }> = ({ x, y, w, hot = -1 }) => {
  const items = [
    { t: "连接建立", d: "预留资源", tone: C.warn, w: 0.28 },
    { t: "数据传输", d: "独占、连续", tone: C.data, w: 0.52 },
    { t: "连接释放", d: "归还资源", tone: C.ink4, w: 0.2 },
  ];
  let acc = 0;
  return (
    <>
      {items.map((it, i) => {
        const left = x + acc * w;
        const width = it.w * w;
        acc += it.w;
        return (
          <div
            key={it.t}
            style={{
              position: "absolute",
              left,
              top: y,
              width,
              height: 54,
              boxSizing: "border-box",
              background: i === hot ? it.tone : `${it.tone}18`,
              border: `1.5px solid ${it.tone}${i === hot ? "" : "55"}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: i === hot ? "#fff" : C.ink2 }}>{it.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 9.5, color: i === hot ? "rgba(255,255,255,0.85)" : C.ink4 }}>{it.d}</div>
          </div>
        );
      })}
    </>
  );
};

/** 报文 → 分组：一条长条被切成几块，每块加首部 */
export const SplitMsg: React.FC<{ x: number; y: number; w: number; n?: number; split?: boolean; tone?: string }> = ({
  x,
  y,
  w,
  n = 4,
  split,
  tone = C.data,
}) => {
  const cellW = split ? (w - (n - 1) * 10) / n : w;
  return (
    <>
      {split
        ? Array.from({ length: n }).map((_, i) => (
            <React.Fragment key={i}>
              <div
                style={{
                  position: "absolute",
                  left: x + i * (cellW + 10),
                  top: y,
                  width: cellW,
                  height: 46,
                  boxSizing: "border-box",
                  background: `${tone}14`,
                  border: `1.5px solid ${tone}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 10,
                  color: tone,
                }}
              >
                数据 {i + 1}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: x + i * (cellW + 10) - 0,
                  top: y - 18,
                  width: cellW,
                  height: 14,
                  background: `${C.ctrl}22`,
                  border: `1px solid ${C.ctrl}77`,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 8,
                  color: C.ctrl,
                }}
              >
                首部
              </div>
            </React.Fragment>
          ))
        : (
            <div
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: cellW,
                height: 46,
                boxSizing: "border-box",
                background: `${tone}14`,
                border: `1.5px solid ${tone}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 11,
                color: tone,
              }}
            >
              一整个报文（可能很大）
            </div>
          )}
    </>
  );
};

/** 公式块 */
export const Formula: React.FC<{ x: number; y: number; w?: number; text: string; sub?: string; tone?: string; hot?: boolean; size?: number }> = ({
  x,
  y,
  w,
  text,
  sub,
  tone = C.data,
  hot,
  size = 20,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      boxSizing: "border-box",
      padding: "14px 16px",
      borderRadius: 9,
      background: hot ? `${tone}0E` : "#FBFCFE",
      border: `1.5px solid ${hot ? tone : C.line}`,
    }}
  >
    <div style={{ fontFamily: F.mono, fontSize: size, fontWeight: 700, color: hot ? C.ink : C.ink2, letterSpacing: 0.2 }}>{text}</div>
    {sub ? <div style={{ marginTop: 7, fontFamily: F.ui, fontSize: 11.5, color: C.ink4, lineHeight: 1.5 }}>{sub}</div> : null}
  </div>
);
