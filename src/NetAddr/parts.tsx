// ==========================================================================
// PacketLab · 共用零件
//
// 这一集的视觉只有一个真源：一条 32 位的带子（宽 912px）。
// 拆地址、盖掩码、对折子网、画首部、算偏移，全在同一把尺子上做，
// 观众是靠"格子对齐"认出这还是同一个地址的。
// ==========================================================================

import React from "react";
import { C, F, STAGE } from "../shared/ls/tokens";

export const CX = STAGE.x + 24; // 496
export const CW = STAGE.w - 48; // 912
export const HEAD_Y = STAGE.y + 14; // 168
export const FLOOR = 900; // 吉祥物落脚线
export const BIT_GAP = 12;

/** 第 i 位的左边距（八位一组，组间留缝） */
export const bitLeft = (i: number, w = CW, h?: number) => {
  const cw = (w - BIT_GAP * 3) / 32;
  return i * cw + Math.floor(i / 8) * BIT_GAP + (h ?? 0);
};

export const Head: React.FC<{ title: string; sub: string; badge?: React.ReactNode }> = ({ title, sub, badge }) => (
  <div style={{ position: "absolute", left: CX, top: HEAD_Y, display: "flex", alignItems: "baseline", gap: 10 }}>
    <div style={{ fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {badge}
  </div>
);

/** 32 位带子 */
export const Bits: React.FC<{
  x: number;
  y: number;
  bits: string;
  w?: number;
  h?: number;
  hot?: [number, number] | null;
  tone?: string;
  fs?: number;
  dim?: boolean;
}> = ({ x, y, bits, w = CW, h = 46, hot, tone = C.data, fs = 13, dim }) => {
  const cw = (w - BIT_GAP * 3) / 32;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: dim ? 0.55 : 1 }}>
      {bits.split("").map((b, i) => {
        const on = !!hot && i >= hot[0] && i < hot[1];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: bitLeft(i, w),
              top: 0,
              width: cw - 2,
              height: h,
              boxSizing: "border-box",
              background: on ? `${tone}1C` : "#FAFBFD",
              border: `1px solid ${on ? `${tone}66` : C.line}`,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: fs,
              color: on ? tone : C.ink4,
            }}
          >
            {b}
          </div>
        );
      })}
    </div>
  );
};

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
    {title ? <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{title}</div> : null}
    {sub ? (
      <div style={{ marginTop: 3, fontFamily: F.mono, fontSize: 10, color: hot ? tone : C.ink4, letterSpacing: 0.2 }}>{sub}</div>
    ) : null}
    {children}
  </div>
);

/** 结论条 / 条件清单 */
export const Note: React.FC<{ x: number; y: number; w: number; tone?: string; title: string; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  tone = C.data,
  title,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      boxSizing: "border-box",
      borderLeft: `3px solid ${tone}`,
      background: `${tone}0A`,
      borderRadius: "0 6px 6px 0",
      padding: "9px 12px",
    }}
  >
    <div style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, color: tone, textTransform: "uppercase" }}>{title}</div>
    <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 13.5, lineHeight: 1.45, color: C.ink2 }}>{children}</div>
  </div>
);

/** 小表 */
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
        <div
          key={i}
          style={{
            width: `${cols[i] * 100}%`,
            fontFamily: F.ui,
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: 0.8,
            color: C.ink4,
            display: "flex",
            alignItems: "center",
          }}
        >
          {h}
        </div>
      ))}
    </div>
    {rows.map((r, ri) => (
      <div
        key={ri}
        style={{
          display: "flex",
          height: rowH,
          alignItems: "center",
          background: ri === hot ? `${tone}10` : "transparent",
          borderBottom: `1px solid ${C.line}`,
          borderRadius: ri === hot ? 5 : 0,
        }}
      >
        {r.map((cell, ci) => (
          <div
            key={ci}
            style={{
              width: `${cols[ci] * 100}%`,
              fontFamily: F.mono,
              fontSize: fs,
              color: ri === hot ? C.ink : C.ink2,
              fontWeight: ri === hot ? 700 : 500,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            {cell}
          </div>
        ))}
      </div>
    ))}
  </div>
);

/** 连线（树、流程） */
export const Lines: React.FC<{ pts: [number, number, number, number][]; color?: string; w?: number; dash?: boolean }> = ({
  pts,
  color = C.line2,
  w = 2,
  dash,
}) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
    {pts.map((p, i) => (
      <line
        key={i}
        x1={p[0]}
        y1={p[1]}
        x2={p[2]}
        y2={p[3]}
        stroke={color}
        strokeWidth={w}
        strokeDasharray={dash ? "6 6" : undefined}
        strokeLinecap="round"
      />
    ))}
  </svg>
);

/** 前缀小牌 */
export const Chip: React.FC<{ x: number; y: number; text: string; tone?: string; hot?: boolean; w?: number }> = ({
  x,
  y,
  text,
  tone = C.data,
  hot,
  w = 96,
}) => (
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
