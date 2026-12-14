import React from "react";
import { C, F, STAGE } from "./tokens";

export const CX = STAGE.x + 24;
export const CW = STAGE.w - 48;
export const HEAD_Y = STAGE.y + 14;
export const FLOOR = 900;

export const Head: React.FC<{ title: string; sub: string; badge?: React.ReactNode }> = ({ title, sub, badge }) => (
  <div style={{ position: "absolute", left: CX, top: HEAD_Y, display: "flex", alignItems: "baseline", gap: 10 }}>
    <div style={{ fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {badge}
  </div>
);

export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  sub?: string;
  tone?: string;
  hot?: boolean;
  dim?: boolean;
}> = ({ x, y, w, h, name, sub, tone = C.data, hot, dim }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      borderRadius: 9,
      background: hot ? `${tone}12` : "#fff",
      border: `1.5px solid ${hot ? tone : C.line2}`,
      boxShadow: hot ? `0 8px 20px ${tone}22` : "0 1px 2px rgba(24,39,61,0.05)",
      opacity: dim ? 0.4 : 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
    }}
  >
    <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{name}</div>
    {sub ? <div style={{ fontFamily: F.mono, fontSize: 10, color: hot ? tone : C.ink4 }}>{sub}</div> : null}
  </div>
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
      background: hot ? `${tone}0C` : dim ? "#F8FAFD" : "#fff",
      border: `1.5px solid ${hot ? tone : C.line2}`,
      borderRadius: 10,
      boxShadow: hot ? `0 8px 22px ${tone}22` : "0 1px 2px rgba(24,39,61,0.05)",
      opacity: dim ? 0.58 : 1,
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
  headH?: number;
}> = ({ x, y, w, cols, head, rows, hot = -1, fs = 12, rowH = 34, tone = C.data, headH = 28 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ display: "flex", height: headH, borderBottom: `1.5px solid ${C.line2}` }}>
      {head.map((h, i) => (
        <div key={i} style={{ width: `${cols[i] * 100}%`, fontFamily: F.ui, fontSize: 10.5, fontWeight: 800, letterSpacing: 0.6, color: C.ink4, display: "flex", alignItems: "center" }}>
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
      height: 32,
      borderRadius: 6,
      background: hot ? tone : "#F7F9FC",
      border: `1px solid ${hot ? tone : C.line}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.mono,
      fontSize: 11.5,
      fontWeight: 700,
      color: hot ? "#fff" : C.ink3,
    }}
  >
    {text}
  </div>
);

/** 编号 + 一句话的小行 */
export const Step: React.FC<{ x: number; y: number; w: number; no: number; title: string; desc?: string; hot?: boolean; tone?: string; h?: number }> = ({
  x,
  y,
  w,
  no,
  title,
  desc,
  hot,
  tone = C.data,
  h = 56,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      borderRadius: 8,
      background: hot ? `${tone}0C` : "#fff",
      border: `1.5px solid ${hot ? tone : C.line}`,
      display: "flex",
      alignItems: "center",
      gap: 12,
      paddingLeft: 12,
      paddingRight: 10,
    }}
  >
    <div style={{ width: 20, height: 20, borderRadius: 10, background: hot ? tone : "#E6ECF5", color: hot ? "#fff" : C.ink4, fontFamily: F.mono, fontSize: 10.5, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {no}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: hot ? 700 : 600, color: C.ink }}>{title}</div>
      {desc ? <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{desc}</div> : null}
    </div>
  </div>
);
