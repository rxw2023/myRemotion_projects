import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF, dither } from "../shared/px/tokens";
import { st } from "../shared/px/ui";

// ==========================================================================
// 流水线专用零件：时空图、条形时序、公式卡
//
// 全片的图只有一张：横轴周期、纵轴指令、格子里是阶段。
// 冒险不是另一套图，就是这张图上"撞了"或"空着"的格子。
// ==========================================================================

export const STAGE = {
  IF: P.cyan,
  ID: P.indigo,
  EX: P.magenta,
  MEM: P.amberInk,
  WB: P.green,
} as const;

export type Stage = keyof typeof STAGE;

export const STAGE_ZH: Record<Stage, string> = {
  IF: "取指",
  ID: "译码",
  EX: "执行",
  MEM: "访存",
  WB: "写回",
};

/** 一格：正常阶段 / 气泡 / 空 */
export type Cell = Stage | "bubble" | null;

export interface GridRow {
  label: string;
  cells: Cell[];
}

/** 时空图：一行一条指令，一列一个周期 */
export const PipeGrid: React.FC<{
  x: number;
  y: number;
  rows: GridRow[];
  cw?: number;
  ch?: number;
  gap?: number;
  delay?: number;
  stagger?: number;
  size?: number;
  /** 要标出来的格子 */
  marks?: { r: number; c: number; color?: string; label?: string }[];
  /** 顶部周期刻度 */
  head?: boolean;
  markDelay?: number;
}> = ({ x, y, rows, cw = 74, ch = 56, gap = 4, delay = 0, stagger = 7, size = 18, marks = [], head = true, markDelay }) => {
  const f = useCurrentFrame();
  const cols = Math.max(...rows.map((r) => r.cells.length));

  return (
    <>
      {head ? (
        <div style={{ position: "absolute", left: x, top: y - 26, display: "flex", gap: 4 }}>
          {Array.from({ length: cols }, (_, c) => (
            <div
              key={c}
              style={{
                width: cw,
                textAlign: "center",
                fontFamily: PF.mono,
                fontSize: 12,
                letterSpacing: 1,
                color: P.faint,
                opacity: st(f, delay - 8),
              }}
            >
              C{c + 1}
            </div>
          ))}
        </div>
      ) : null}

      {rows.map((row, r) => (
        <React.Fragment key={row.label}>
          <div
            style={{
              position: "absolute",
              left: x - 78,
              top: y + r * (ch + gap) + ch / 2 - 11,
              width: 66,
              textAlign: "right",
              fontFamily: PF.mono,
              fontSize: 17,
              color: P.ink2,
              opacity: st(f, delay + r * stagger),
            }}
          >
            {row.label}
          </div>
          {row.cells.map((cell, c) => {
            const on = st(f, delay + r * stagger + c * 3);
            const isBubble = cell === "bubble";
            const color = cell && !isBubble ? STAGE[cell] : P.line;
            const mark = marks.find((m) => m.r === r && m.c === c);
            return (
              <div
                key={c}
                style={{
                  position: "absolute",
                  left: x + c * (cw + gap),
                  top: y + r * (ch + gap),
                  width: cw,
                  height: ch,
                  border: `${mark ? 3 : 2}px solid ${mark ? (mark.color ?? P.magenta) : cell ? color : P.line2}`,
                  background: isBubble
                    ? undefined
                    : cell
                      ? `${color}1A`
                      : "transparent",
                  ...(isBubble ? dither("rgba(222,63,115,0.35)", 4) : {}),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: PF.mono,
                  fontSize: size,
                  color: cell ? color : P.faint,
                  opacity: on,
                }}
              >
                {isBubble ? "" : cell ?? ""}
              </div>
            );
          })}
        </React.Fragment>
      ))}

      {marks.map((m, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + m.c * (cw + gap) + cw / 2 - 40,
            top: y + m.r * (ch + gap) - 28,
            width: 80,
            textAlign: "center",
            fontFamily: PF.cn,
            fontSize: 13,
            color: m.color ?? P.magenta,
            opacity: st(f, markDelay ?? delay + 30),
            whiteSpace: "nowrap",
          }}
        >
          {m.label}
        </div>
      ))}
    </>
  );
};

/** 条形时序：用来对比单周期 / 多周期 / 流水线 */
export const Bars: React.FC<{
  x: number;
  y: number;
  rows: { label: string; cells: { w: number; text?: string; color?: string; dim?: boolean; dashed?: boolean }[] }[];
  delay?: number;
  stagger?: number;
  rowH?: number;
  size?: number;
  labelW?: number;
}> = ({ x, y, rows, delay = 0, stagger = 8, rowH = 46, size = 13, labelW = 96 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((row, r) => {
        let acc = 0;
        return (
          <React.Fragment key={row.label}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: y + r * (rowH + 22) + 8,
                width: labelW - 8,
                textAlign: "right",
                fontFamily: PF.cn,
                fontSize: 15,
                color: P.ink2,
                opacity: st(f, delay + r * stagger),
              }}
            >
              {row.label}
            </div>
            {row.cells.map((c, i) => {
              const left = x + labelW + acc;
              acc += c.w;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left,
                    top: y + r * (rowH + 22),
                    width: c.w,
                    height: rowH,
                    border: `2px solid ${c.dashed ? P.line : c.color ?? P.cyan}`,
                    background: c.dim
                      ? undefined
                      : c.color
                        ? `${c.color}1A`
                        : "transparent",
                    ...(c.dim ? dither("rgba(18,32,43,0.08)", 4) : {}),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: PF.mono,
                    fontSize: size,
                    color: c.color ?? P.sub,
                    opacity: st(f, delay + r * stagger + i * 2),
                  }}
                >
                  {c.text}
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** 公式卡：标题 + 一行大式子 + 一句解释 */
export const Formula: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  tag: string;
  main: string;
  sub?: string;
  color?: string;
  delay?: number;
  size?: number;
}> = ({ x, y, w, h = 150, tag, main, sub, color = P.ink, delay = 0, size = 34 }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          border: `2px solid ${on ? P.line : "transparent"}`,
          background: P.panel,
          opacity: on,
        }}
      />
      <div style={{ position: "absolute", left: x + 20, top: y + 14, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.faint, opacity: on }}>
        {tag}
      </div>
      <div
        style={{
          position: "absolute",
          left: x + 20,
          top: y + 38,
          fontFamily: PF.mono,
          fontSize: size,
          color,
          opacity: on,
          whiteSpace: "nowrap",
        }}
      >
        {main}
      </div>
      {sub ? (
        <div style={{ position: "absolute", left: x + 20, top: y + 38 + size + 14, fontFamily: PF.cn, fontSize: 15, color: P.sub, opacity: on }}>
          {sub}
        </div>
      ) : null}
    </>
  );
};
