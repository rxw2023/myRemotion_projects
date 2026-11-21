import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF, dither } from "../shared/px/tokens";
import { st } from "../shared/px/ui";

// ==========================================================================
// 多处理机专用零件
//
// 全片的坐标只有两条轴：指令流（1 / 多）× 数据流（1 / 多）。
// Quad 就是这张坐标纸，四个格子是弗林四类；后面每一场都是把它放大。
// ==========================================================================

export interface QuadCell {
  k: string;
  zh: string;
  c: string;
}

/** 2×2 弗林矩阵：横轴指令流，纵轴数据流 */
export const Quad: React.FC<{
  x: number;
  y: number;
  cw?: number;
  ch?: number;
  cells: QuadCell[];
  delay?: number;
  /** 高亮第几格（0=SISD 1=SIMD 2=MISD 3=MIMD） */
  active?: number;
  /** 只显示到第几格（用于逐个出现） */
  reveal?: number;
  size?: number;
}> = ({ x, y, cw = 230, ch = 140, cells, delay = 0, active = -1, reveal = 4, size = 26 }) => {
  const f = useCurrentFrame();
  const gap = 8;
  return (
    <>
      {/* 轴标签 */}
      <div
        style={{
          position: "absolute",
          left: x - 96,
          top: y,
          width: 84,
          height: ch * 2 + gap,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-around",
          alignItems: "flex-end",
          fontFamily: PF.cn,
          fontSize: 14,
          color: P.sub,
          opacity: st(f, delay - 8),
        }}
      >
        <span>数据流 · 单</span>
        <span>数据流 · 多</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y + ch * 2 + gap + 14,
          width: cw * 2 + gap,
          display: "flex",
          justifyContent: "space-around",
          fontFamily: PF.cn,
          fontSize: 14,
          color: P.sub,
          opacity: st(f, delay - 8),
        }}
      >
        <span>指令流 · 单</span>
        <span>指令流 · 多</span>
      </div>

      {cells.map((c, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const on = st(f, delay + i * 8);
        const isActive = active === i;
        if (i >= reveal) return null;
        return (
          <React.Fragment key={c.k}>
            <div
              style={{
                position: "absolute",
                left: x + col * (cw + gap),
                top: y + row * (ch + gap),
                width: cw,
                height: ch,
                border: `${isActive ? 3 : 2}px solid ${on ? c.c : P.line2}`,
                background: on ? `${c.c}${isActive ? "26" : "10"}` : undefined,
                ...(on ? {} : dither("rgba(18,32,43,0.06)", 4)),
                opacity: on ? 1 : 0.4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span style={{ fontFamily: PF.mono, fontSize: size, fontWeight: 700, color: c.c, letterSpacing: 2 }}>{c.k}</span>
              <span style={{ fontFamily: PF.cn, fontSize: 14, color: P.sub, letterSpacing: 0.5 }}>{c.zh}</span>
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** 一个处理单元：左边进指令，右边进出数据 */
export const PU: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  color?: string;
  delay?: number;
  /** 上面一条"指令"箭头 */
  instr?: boolean;
  /** 右边一块数据 */
  data?: boolean;
  dim?: boolean;
}> = ({ x, y, w = 120, h = 84, label = "PU", color = P.cyan, delay = 0, instr = true, data = true, dim = false }) => {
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
          border: `2px solid ${on ? color : P.line2}`,
          background: on && !dim ? `${color}1A` : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: PF.mono,
          fontSize: 17,
          color: on ? color : P.faint,
          opacity: on ? (dim ? 0.55 : 1) : 0.3,
        }}
      >
        {label}
      </div>
      {instr ? (
        <>
          <div style={{ position: "absolute", left: x - 26, top: y + h / 2 - 1, width: 24, height: 2, background: on ? P.ink2 : P.line2 }} />
          <div style={{ position: "absolute", left: x - 4, top: y + h / 2 - 5, width: 0, height: 0, borderTop: "4px solid transparent", borderBottom: "4px solid transparent", borderLeft: `7px solid ${on ? P.ink2 : P.line2}` }} />
        </>
      ) : null}
      {data ? (
        <div
          style={{
            position: "absolute",
            left: x + w + 12,
            top: y + h / 2 - 13,
            width: 26,
            height: 26,
            border: `2px solid ${on ? P.amber : P.line2}`,
            background: on ? P.amberDim : undefined,
            opacity: on ? 1 : 0.3,
          }}
        />
      ) : null}
    </>
  );
};

/** 2×2 数据方块，用来做矩阵加法的例子 */
export const Matrix2: React.FC<{
  x: number;
  y: number;
  cell?: number;
  delay?: number;
  filled?: number[];
  color?: string;
  label?: string;
}> = ({ x, y, cell = 44, delay = 0, filled = [], color = P.green, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const on = filled.indexOf(i) >= 0 && st(f, delay + i * 4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + col * (cell + 4),
              top: y + row * (cell + 4),
              width: cell,
              height: cell,
              border: `2px solid ${on ? color : P.line}`,
              background: on ? `${color}26` : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 14,
              color: on ? color : P.faint,
              opacity: st(f, delay) ? 1 : 0,
            }}
          >
            {on ? "✓" : ""}
          </div>
        );
      })}
      {label ? (
        <div style={{ position: "absolute", left: x, top: y + cell * 2 + 12, width: cell * 2 + 4, textAlign: "center", fontFamily: PF.mono, fontSize: 12, color: P.faint }}>
          {label}
        </div>
      ) : null}
    </>
  );
};

/** 芯片：一块 die 里放几个核 */
export const Chip: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  cores?: number;
  delay?: number;
  label?: string;
}> = ({ x, y, w = 420, h = 260, cores = 4, delay = 0, label = "DIE" }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  const cols = cores > 2 ? 2 : cores;
  const rows = Math.ceil(cores / cols);
  const cw = (w - 24 * 2 - 12 * (cols - 1)) / cols;
  const chh = (h - 24 * 2 - 12 * (rows - 1)) / rows;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          border: `2px solid ${on ? P.ink : P.line2}`,
          background: on ? P.paper2 : "transparent",
          opacity: on ? 1 : 0.3,
        }}
      >
        <span style={{ position: "absolute", left: 10, top: 6, fontFamily: PF.mono, fontSize: 11, letterSpacing: 2, color: P.faint }}>{label}</span>
      </div>
      {Array.from({ length: cores }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + 24 + col * (cw + 12),
              top: y + 24 + row * (chh + 12),
              width: cw,
              height: chh,
              border: `2px solid ${st(f, delay + 6 + i * 5) ? P.cyan : P.line2}`,
              background: st(f, delay + 6 + i * 5) ? P.cyanDim : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 15,
              color: P.cyan,
              opacity: st(f, delay + 6 + i * 5),
            }}
          >
            CORE {i}
          </div>
        );
      })}
    </>
  );
};
