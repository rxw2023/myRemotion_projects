// ==========================================================================
// FrameLab · 共用零件
//
// 这一集只有一条尺子：一条横向的"带子"（字符或比特）。
// 计数法在带子上量长度，定界法在带子上插 FLAG，
// 填充法在带子里插 0，违规法把边界画进波形，CRC 把带子当多项式去除。
// ==========================================================================

import React from "react";
import { C, F, STAGE } from "../shared/ls/tokens";

export const CX = STAGE.x + 24; // 496
export const CW = STAGE.w - 48; // 912
export const HEAD_Y = STAGE.y + 14;
export const FLOOR = 900;

export const Head: React.FC<{ title: string; sub: string; badge?: React.ReactNode }> = ({ title, sub, badge }) => (
  <div style={{ position: "absolute", left: CX, top: HEAD_Y, display: "flex", alignItems: "baseline", gap: 10 }}>
    <div style={{ fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {badge}
  </div>
);

/** 等宽格子带：values 里每个元素一格，可单独高亮 */
export const Cells: React.FC<{
  x: number;
  y: number;
  values: string[];
  cellW?: number;
  gap?: number;
  h?: number;
  hot?: number[];
  tone?: string;
  fs?: number;
  dim?: boolean;
  op?: number;
}> = ({ x, y, values, cellW = 44, gap = 4, h = 48, hot = [], tone = C.data, fs = 15, dim, op }) => (
  <div style={{ position: "absolute", left: x, top: y, height: h, display: "flex", gap, opacity: dim ? 0.42 : op ?? 1 }}>
    {values.map((v, i) => {
      const on = hot.indexOf(i) !== -1;
      return (
        <div
          key={i}
          style={{
            width: cellW,
            height: h,
            boxSizing: "border-box",
            borderRadius: 4,
            background: on ? `${tone}1C` : "#FAFBFD",
            border: `1px solid ${on ? `${tone}77` : C.line}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F.mono,
            fontSize: fs,
            fontWeight: on ? 700 : 500,
            color: on ? tone : C.ink3,
            whiteSpace: "nowrap",
          }}
        >
          {v}
        </div>
      );
    })}
  </div>
);

/** 比特串（每格一位，可按区间高亮） */
export const BitString: React.FC<{
  x: number;
  y: number;
  bits: string;
  cellW?: number;
  hot?: number[];
  tone?: string;
  dim?: boolean;
}> = ({ x, y, bits, cellW = 22, hot = [], tone = C.data, dim }) => (
  <Cells x={x} y={y} values={bits.split("")} cellW={cellW} gap={2} h={40} hot={hot} tone={tone} fs={13} dim={dim} />
);

export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  sub?: string;
  tone?: string;
  hot?: boolean;
  dim?: boolean;
  children?: React.ReactNode;
}> = ({ x, y, w, h, title, sub, tone = C.data, hot, dim, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      background: hot ? `${tone}0C` : "#fff",
      border: `1.5px solid ${hot ? tone : C.line2}`,
      borderRadius: 10,
      boxShadow: hot ? `0 8px 22px ${tone}22` : "0 1px 2px rgba(24,39,61,0.05)",
      opacity: dim ? 0.4 : 1,
      padding: "12px 14px",
    }}
  >
    {title ? <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{title}</div> : null}
    {sub ? <div style={{ marginTop: 3, fontFamily: F.mono, fontSize: 10, color: hot ? tone : C.ink4 }}>{sub}</div> : null}
    {children}
  </div>
);

export const Note: React.FC<{ x: number; y: number; w: number; tone?: string; title: string; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  tone = C.data,
  title,
  children,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, boxSizing: "border-box", borderLeft: `3px solid ${tone}`, background: `${tone}0A`, borderRadius: "0 6px 6px 0", padding: "9px 12px" }}>
    <div style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, color: tone, textTransform: "uppercase" }}>{title}</div>
    <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 13.5, lineHeight: 1.45, color: C.ink2 }}>{children}</div>
  </div>
);

export const Tbl: React.FC<{
  x: number;
  y: number;
  w: number;
  cols: number[];
  head: string[];
  rows: React.ReactNode[][];
  hot?: number;
  fs?: number;
  rowH?: number;
  tone?: string;
}> = ({ x, y, w, cols, head, rows, hot = -1, fs = 12, rowH = 36, tone = C.data }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ display: "flex", height: 28, borderBottom: `1.5px solid ${C.line2}` }}>
      {head.map((h, i) => (
        <div key={i} style={{ width: `${cols[i] * 100}%`, fontFamily: F.ui, fontSize: 10.5, fontWeight: 800, letterSpacing: 0.8, color: C.ink4, display: "flex", alignItems: "center" }}>
          {h}
        </div>
      ))}
    </div>
    {rows.map((r, ri) => (
      <div key={ri} style={{ display: "flex", height: rowH, alignItems: "center", background: ri === hot ? `${tone}10` : "transparent", borderBottom: `1px solid ${C.line}`, borderRadius: ri === hot ? 5 : 0 }}>
        {r.map((cell, ci) => (
          <div key={ci} style={{ width: `${cols[ci] * 100}%`, fontFamily: F.mono, fontSize: fs, color: ri === hot ? C.ink : C.ink2, fontWeight: ri === hot ? 700 : 500, whiteSpace: "nowrap", overflow: "hidden" }}>
            {cell}
          </div>
        ))}
      </div>
    ))}
  </div>
);

export const Lines: React.FC<{ pts: [number, number, number, number][]; color?: string; w?: number; dash?: boolean }> = ({ pts, color = C.line2, w = 2, dash }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
    {pts.map((p, i) => (
      <line key={i} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke={color} strokeWidth={w} strokeDasharray={dash ? "6 6" : undefined} strokeLinecap="round" />
    ))}
  </svg>
);

export const Chip: React.FC<{ x: number; y: number; text: string; tone?: string; hot?: boolean; w?: number }> = ({ x, y, text, tone = C.data, hot, w = 96 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: 40,
      borderRadius: 7,
      background: hot ? tone : "#fff",
      border: `1.5px solid ${hot ? tone : C.line2}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.mono,
      fontSize: 13,
      fontWeight: 700,
      color: hot ? "#fff" : C.ink2,
    }}
  >
    {text}
  </div>
);

// --------------------------------------------------------------------------
// 曼彻斯特波形
//
// 一个比特周期里：1 = 高→低（中间下降沿），0 = 低→高（中间上升沿）。
// 高-高 / 低-低 在合法编码里不会出现，正好拿来当帧边界。
// --------------------------------------------------------------------------
export type WaveSeg = { k: "0" | "1" | "HH" | "LL"; label?: string };

const segLevels = (k: WaveSeg["k"]): [number, number] => {
  const HI = 0;
  const LO = 1;
  if (k === "1") return [HI, LO];
  if (k === "0") return [LO, HI];
  if (k === "HH") return [HI, HI];
  return [LO, LO];
};

export const Wave: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  segs: WaveSeg[];
  hot?: number[];
  tone?: string;
}> = ({ x, y, w, h = 130, segs, hot = [], tone = C.data }) => {
  const pw = w / segs.length;
  const yHi = y + 14;
  const yLo = y + h - 26;
  const pts: string[] = [];
  segs.forEach((s, i) => {
    const [l1, l2] = segLevels(s.k);
    const yy = (l: number) => (l === 0 ? yHi : yLo);
    const t0 = x + i * pw;
    if (i === 0) pts.push(`${t0},${yy(l1)}`);
    else pts.push(`${t0},${yy(l1)}`);
    pts.push(`${t0 + pw / 2},${yy(l1)}`);
    pts.push(`${t0 + pw / 2},${yy(l2)}`);
    pts.push(`${t0 + pw},${yy(l2)}`);
  });
  const color = (i: number) => (hot.indexOf(i) !== -1 ? C.warn : tone);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
        {segs.map((s, i) => {
          const [l1, l2] = segLevels(s.k);
          const yy = (l: number) => (l === 0 ? yHi : yLo);
          const t0 = x + i * pw;
          return (
            <polyline
              key={i}
              points={`${t0},${yy(l1)} ${t0 + pw / 2},${yy(l1)} ${t0 + pw / 2},${yy(l2)} ${t0 + pw},${yy(l2)}`}
              fill="none"
              stroke={color(i)}
              strokeWidth={3.5}
              strokeLinecap="square"
            />
          );
        })}
        {segs.map((_, i) => (
          <line key={`g${i}`} x1={x + i * pw} y1={y + 6} x2={x + i * pw} y2={y + h - 18} stroke={C.line} strokeWidth={1} strokeDasharray="4 5" />
        ))}
      </svg>
      {segs.map((s, i) => (
        <div
          key={`l${i}`}
          style={{
            position: "absolute",
            left: x + i * pw,
            top: y + h - 14,
            width: pw,
            textAlign: "center",
            fontFamily: F.mono,
            fontSize: 12,
            fontWeight: hot.indexOf(i) !== -1 ? 700 : 500,
            color: hot.indexOf(i) !== -1 ? C.warn : C.ink4,
          }}
        >
          {s.label ?? s.k}
        </div>
      ))}
    </>
  );
};
