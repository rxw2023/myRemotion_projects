// 408 四门科目 · 铜版画合集封面
//
// 一套四张，共用同一套版式：版号 + 中文标题 + 拉丁副题 + 短 rule +
// 主图 + 圆形放大框 + 关键词条 + 版记。
// 不变的是框，变的是每门课的"物"：树、机、环、球。

import React from "react";
import { CutText, Sheet } from "../shared/cp/plate";
import { Cut, Edge, Pt, Tone, curve, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";

export interface CoverProps {
  /** COLLECTIO I */
  no: string;
  /** 数据结构 */
  title: string;
  /** Structurae Datorum */
  sub: string;
  /** 底部关键词 */
  keywords: string;
  /** 主图（SVG 元素） */
  art: React.ReactNode;
  /** 图内 HTML 标注 */
  labels?: React.ReactNode;
}

/** 统一封面版式。四张只有 art 不同。 */
export const Cover: React.FC<CoverProps> = ({ no, title, sub, keywords, art, labels }) => (
  <Sheet
    overlay={
      <>
        <CutText text={no} x={960} y={108} at={0} size={16} tracking={7} anchor="middle" color={P.inkSoft} />
        <CutText text={title} x={960} y={166} at={8} size={66} tracking={12} anchor="middle" />
        <CutText text={sub} x={960} y={214} at={20} size={19} anchor="middle" italic color={P.inkSoft} />
        <Cut
          s={{ pts: [[830, 240], [1090, 240]], w: 2.2, at: 26, dur: 22, opt: { swell: 0.3 } }}
        />
        <CutText text={keywords} x={960} y={928} at={96} per={1.5} size={17} tracking={4} anchor="middle" font={F.cnKai} color={P.inkSoft} />
      </>
    }
  >
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {art}
      </svg>
      <div style={{ position: "absolute", inset: 0 }}>{labels}</div>
    </div>
  </Sheet>
);

// ==================== 共用零件 ====================

/** 圆形放大框：双环 + 内留白 + 斜体编号 */
export const CoverRoundel: React.FC<{
  cx: number;
  cy: number;
  r: number;
  n: string;
  at?: number;
  label?: string;
  sci?: string;
  children?: React.ReactNode;
}> = ({ cx, cy, r, n, at = 0, label, sci, children }) => (
  <g>
    <circle cx={cx} cy={cy} r={r + 2} fill={P.paperLight} opacity={0.94} />
    <clipPath id={`cr-${n.replace(/[^a-z0-9]/gi, "")}`}>
      <circle cx={cx} cy={cy} r={r - 5} />
    </clipPath>
    <Cut s={{ pts: ellipsePts(cx, cy, r, r, 110), w: 2.4, at: at + 4, dur: 18, opt: { swell: 0.2 } }} />
    <Cut s={{ pts: ellipsePts(cx, cy, r - 6, r - 6, 110), w: 0.8, at: at + 8, dur: 18, opt: { swell: 0.15 } }} />
    <g clipPath={`url(#cr-${n.replace(/[^a-z0-9]/gi, "")})`}>{children}</g>
    <text x={cx - r * 0.7} y={cy - r * 0.68} fontFamily={F.italic} fontStyle="italic" fontSize={17} fill={P.ink}>
      {n}
    </text>
    {label ? (
      <text x={cx} y={cy + r + 22} textAnchor="middle" fontFamily={F.roman} fontSize={14} letterSpacing={2.4} fill={P.ink}>
        {label}
      </text>
    ) : null}
    {sci ? (
      <text x={cx} y={cy + r + 40} textAnchor="middle" fontFamily={F.italic} fontStyle="italic" fontSize={13} fill={P.inkSoft}>
        {sci}
      </text>
    ) : null}
  </g>
);

/** 引线：点 → 折 → 标注 */
export const CoverLeader: React.FC<{ from: Pt; to: Pt; at?: number; bend?: number; text?: string; anchor?: "start" | "end" }> = ({
  from,
  to,
  at = 0,
  bend = 0.45,
  text,
  anchor = "start",
}) => {
  const mx = from[0] + (to[0] - from[0]) * bend;
  const my = from[1] + (to[1] - from[1]) * bend;
  return (
    <g>
      <Cut s={{ pts: [[from[0], from[1]], [mx, my], [to[0], to[1]]], w: 1, at, dur: 14, opt: { taperIn: 0.2, taperOut: 0.35 } }} />
      <Cut s={{ pts: ellipsePts(from[0], from[1], 2.4, 2.4, 16), w: 1.5, at, dur: 6 }} />
      {text ? (
        <text
          x={to[0] + (anchor === "end" ? -6 : 6)}
          y={to[1] + 4}
          textAnchor={anchor}
          fontFamily={F.cnKai}
          fontSize={15}
          fill={P.ink}
        >
          {text}
        </text>
      ) : null}
    </g>
  );
};

/** 版记（右下） */
export const CoverColophon: React.FC<{ text: string }> = ({ text }) => (
  <text x={1822} y={978} textAnchor="end" fontFamily={F.italic} fontStyle="italic" fontSize={13} fill={P.inkFaint}>
    {text}
  </text>
);

/** 一棵树：节点 + 边 + 根须，数据结构那张的主图 */
export function makeTree(): { nodes: { x: number; y: number; r: number }[]; edges: [number, number][] } {
  const nodes = [
    { x: 900, y: 792, r: 24 },
    { x: 742, y: 654, r: 21 },
    { x: 1058, y: 654, r: 21 },
    { x: 600, y: 514, r: 18 },
    { x: 800, y: 514, r: 18 },
    { x: 1000, y: 514, r: 18 },
    { x: 1200, y: 514, r: 18 },
    { x: 540, y: 386, r: 13 },
    { x: 660, y: 386, r: 13 },
    { x: 750, y: 386, r: 13 },
    { x: 860, y: 386, r: 13 },
    { x: 1140, y: 386, r: 13 },
    { x: 1250, y: 386, r: 13 },
  ];
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
    [3, 7],
    [3, 8],
    [4, 9],
    [4, 10],
    [6, 11],
    [6, 12],
  ];
  return { nodes, edges };
}

/** 协议栈：五层梯形，网络那张用 */
export const Stack: React.FC<{ x: number; y: number; w: number; n?: number; at?: number }> = ({ x, y, w, n = 5, at = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const inset = i * 10;
      return (
        <g key={i}>
          <Edge shape={rectPts(x + inset, y + i * 40, w - inset * 2, 36)} w={1.7} at={at + i * 4} dur={12} />
        </g>
      );
    })}
  </g>
);

/** 小方格阵列：页表 / 位图 / 矩阵 */
export const Grid: React.FC<{
  x: number;
  y: number;
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  at?: number;
  gap?: number;
}> = ({ x, y, cols, rows, cw, ch, at = 0, gap = 4 }) => (
  <g>
    {Array.from({ length: rows }).map((_, r) =>
      Array.from({ length: cols }).map((_, c) => (
        <Edge
          key={`${r}-${c}`}
          shape={rectPts(x + c * (cw + gap), y + r * (ch + gap), cw, ch)}
          w={1.3}
          at={at + (r * cols + c) * 1.6}
          dur={7}
        />
      )),
    )}
  </g>
);

/** 一根带箭头的折线（链路/调用） */
export const Link: React.FC<{ from: Pt; to: Pt; at?: number; w?: number; bend?: number; arrow?: boolean }> = ({
  from,
  to,
  at = 0,
  w = 2,
  bend = 0,
  arrow = true,
}) => {
  const mid: Pt = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + bend];
  const pts = curve([from, mid, to], false, 10);
  const ang = (Math.atan2(to[1] - mid[1], to[0] - mid[0]) * 180) / Math.PI;
  return (
    <g>
      <Cut s={{ pts, w, at, dur: 16, opt: { taperIn: 0.08, taperOut: 0.12 } }} />
      {arrow ? (
        <Cut
          s={{ pts: [polar(to[0], to[1], 11, ang + 150), to, polar(to[0], to[1], 11, ang - 150)], w: w * 1.05, at: at + 12, dur: 6 }}
        />
      ) : null}
    </g>
  );
};

/** 一块实心排线（不挖光），给"填充"用 */
export const Fill: React.FC<{ shape: readonly Pt[]; at?: number; spacing?: number; angle?: number; w?: number }> = ({
  shape,
  at = 0,
  spacing = 7,
  angle = 52,
  w = 1.1,
}) => <Tone shape={shape} at={at} spacing={spacing} angle={angle} width={w} flat />;
