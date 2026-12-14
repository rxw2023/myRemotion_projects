// 《进程图版》的零件箱：卡片、节点、折线箭头、时间轴、甘特条、代码行。
//
// 全部吃 1920×1080 全帧坐标，全部"被刻出来"（Cut/Edge/Tone），没有淡入。
// 只服务于 CpProc，不动 shared/cp 里已有的东西。

import React from "react";
import { useCurrentFrame } from "remotion";
import { SvgLabel } from "./plate";
import { Cut, Edge, Pt, Tone, arcPts, clamp01, curve, ellipsePts, polar, rectPts } from "./ink";
import { F, P } from "./tokens";

/** 本片代码字体：等宽，才像终端里的伪代码 */
export const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

// ==================== 幕内抬头 ====================

/** 小号图版号 + 中文标题 + 拉丁副题（压在图版框上部，内容从 y≈250 起） */
export const Head: React.FC<{ no: string; title: string; sub: string; at?: number }> = ({ no, title, sub, at = 0 }) => (
  <>
    <SvgLabel text={no} x={960} y={128} at={at} size={16} fill={P.inkSoft} anchor="middle" tracking={5} />
    <SvgLabel text={title} x={960} y={176} at={at + 4} size={50} font={F.cn} anchor="middle" tracking={8} />
    <SvgLabel text={sub} x={960} y={212} at={at + 10} size={20} font={F.roman} fill={P.inkSoft} anchor="middle" italic tracking={2} />
  </>
);

// ==================== 卡片 / 节点 ====================

export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  /** 卡内左上角的刻字（走 SVG 层，短标签） */
  title?: string;
  sub?: string;
  fill?: boolean;
  spacing?: number;
  angle?: number;
  tone?: string;
  children?: React.ReactNode;
}> = ({ x, y, w, h, at, title, sub, fill = false, spacing = 11, angle = 52, tone, children }) => {
  const shape = rectPts(x, y, w, h);
  return (
    <g>
      <Edge shape={shape} w={2.4} at={at} dur={20} double />
      {fill ? <Tone shape={shape} at={at + 6} spacing={spacing} angle={angle} width={1.1} flat color={tone} /> : null}
      {title ? <SvgLabel text={title} x={x + 16} y={y + 32} at={at + 6} size={21} font={F.cn} tracking={2} halo={fill} /> : null}
      {sub ? <SvgLabel text={sub} x={x + 16} y={y + 58} at={at + 9} size={14} font={F.roman} fill={P.inkSoft} italic halo={fill} /> : null}
      {children}
    </g>
  );
};

/** 圆节点：外环 + 内环 + 中文标签，状态图/资源图通用 */
export const Node: React.FC<{
  cx: number;
  cy: number;
  r: number;
  at: number;
  label: string;
  sub?: string;
  labelSize?: number;
  tone?: string;
}> = ({ cx, cy, r, at, label, sub, labelSize = 24, tone }) => (
  <g>
    {tone ? <Tone shape={ellipsePts(cx, cy, r, r, 60)} at={at + 6} spacing={9} angle={52} width={1} /> : null}
    <Cut s={{ pts: ellipsePts(cx, cy, r, r, 72), w: 2.6, at, dur: 16, opt: { swell: 0.2 } }} />
    {r > 44 ? <Cut s={{ pts: ellipsePts(cx, cy, r - 5, r - 5, 60), w: 0.8, at: at + 4, dur: 14 }} /> : null}
    <SvgLabel text={label} x={cx} y={cy + (sub ? 0 : labelSize * 0.34)} at={at + 7} size={labelSize} font={F.cn} anchor="middle" tracking={1} />
    {sub ? <SvgLabel text={sub} x={cx} y={cy + labelSize * 0.86} at={at + 10} size={13} font={F.roman} fill={P.inkSoft} anchor="middle" italic /> : null}
  </g>
);

/** 编号小圆章（I / II / 1 / 2） */
export const Badge: React.FC<{ cx: number; cy: number; r?: number; at: number; text: string }> = ({ cx, cy, r = 16, at, text }) => (
  <g>
    <Cut s={{ pts: ellipsePts(cx, cy, r, r, 36), w: 1.8, at, dur: 10 }} />
    <SvgLabel text={text} x={cx} y={cy + r * 0.36} at={at + 3} size={r * 0.95} font={F.roman} anchor="middle" />
  </g>
);

// ==================== 箭头 ====================

/** 折线箭头：先横后竖（或先竖后横），版画里的引线都这么走 */
export const Elbow: React.FC<{
  from: Pt;
  to: Pt;
  at: number;
  /** "h" 先横后竖；"v" 先竖后横 */
  first?: "h" | "v";
  w?: number;
  label?: string;
  labelSize?: number;
  dash?: boolean;
}> = ({ from, to, at, first = "h", w = 1.7, label, labelSize = 17, dash = false }) => {
  const mid: Pt = first === "h" ? [to[0], from[1]] : [from[0], to[1]];
  const pts: Pt[] = dash ? [from, mid, to] : curve([from, mid, to], false, 6);
  const ang = (Math.atan2(to[1] - mid[1], to[0] - mid[0]) * 180) / Math.PI;
  const head = 9;
  return (
    <g>
      <Cut s={{ pts, w, at, dur: 14, opt: { taperIn: 0.06, taperOut: 0.1 } }} />
      <Cut s={{ pts: [polar(to[0], to[1], head, ang + 155), to, polar(to[0], to[1], head, ang - 155)], w: w * 1.05, at: at + 13, dur: 5 }} />
      {label ? (
        <SvgLabel
          text={label}
          x={(from[0] + mid[0]) / 2}
          y={(from[1] + mid[1]) / 2 - 10}
          at={at + 8}
          size={labelSize}
          font={F.cnKai}
          fill={P.inkSoft}
          anchor="middle"
        />
      ) : null}
    </g>
  );
};

/** 弧线箭头：状态转换的环、循环队列都用它 */
export const ArcArrow: React.FC<{
  cx: number;
  cy: number;
  r: number;
  a0: number;
  a1: number;
  at: number;
  w?: number;
  label?: string;
  labelR?: number;
  labelSize?: number;
  head?: boolean;
}> = ({ cx, cy, r, a0, a1, at, w = 1.6, label, labelR, labelSize = 15, head = true }) => {
  const pts = arcPts(cx, cy, r, a0, a1, 28);
  const end = pts[pts.length - 1];
  const prev = pts[pts.length - 3];
  const ang = (Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180) / Math.PI;
  const h = 12;
  const lr = labelR ?? r + 16;
  const am = (a0 + a1) / 2;
  const lp = polar(cx, cy, lr, am);
  return (
    <g>
      <Cut s={{ pts, w, at, dur: 12, opt: { taperIn: 0.05, taperOut: 0.12 } }} />
      {head ? (
        <Cut s={{ pts: [polar(end[0], end[1], h, ang + 152), end, polar(end[0], end[1], h, ang - 152)], w: w * 1.5, at: at + 10, dur: 4 }} />
      ) : null}
      {label ? (
        <SvgLabel text={label} x={lp[0]} y={lp[1] + 4} at={at + 8} size={labelSize} font={F.cnKai} fill={P.inkSoft} anchor="middle" />
      ) : null}
    </g>
  );
};

// ==================== 时间轴 / 甘特 ====================

/** 横向时间轴：基线 + 刻度 + 数字 + 右端 "t" */
export const Axis: React.FC<{
  x: number;
  y: number;
  w: number;
  at: number;
  ticks: number[];
  labels?: string[];
  unit?: string;
  labelSize?: number;
}> = ({ x, y, w, at, ticks, labels, unit = "t", labelSize = 16 }) => {
  const max = Math.max(...ticks);
  const px = (v: number) => x + (v / max) * w;
  return (
    <g>
      <Cut s={{ pts: [[x - 12, y], [x + w + 26, y]], w: 2, at, dur: 20, opt: { swell: 0.25 } }} />
      <Cut s={{ pts: [polar(x + w + 26, y, 9, -152), [x + w + 26, y], polar(x + w + 26, y, 9, 152)], w: 2.1, at: at + 18, dur: 5 }} />
      {ticks.map((t, i) => (
        <g key={i}>
          <Cut s={{ pts: [[px(t), y - 7], [px(t), y + 7]], w: 1.1, at: at + 4 + i * 1.2, dur: 5 }} />
          <SvgLabel text={labels ? labels[i] : String(t)} x={px(t)} y={y + 30} at={at + 8 + i * 1.2} size={labelSize} anchor="middle" fill={P.inkSoft} />
        </g>
      ))}
      <SvgLabel text={unit} x={x + w + 44} y={y + 5} at={at + 20} size={18} italic fill={P.inkSoft} />
    </g>
  );
};

/** 一段甘特条：hatch 填充（不同角度 = 不同进程），顶上刻名字 */
export const Bar: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  angle?: number;
  label?: string;
  opacity?: number;
}> = ({ x, y, w, h, at, angle = 52, label }) => {
  const shape = rectPts(x, y, w, h);
  return (
    <g>
      <Tone shape={shape} at={at} spacing={7} angle={angle} width={1.2} flat />
      <Edge shape={shape} w={1.8} at={at - 2} dur={12} />
      {label ? <SvgLabel text={label} x={x + w / 2} y={y + h / 2 + 7} at={at + 8} size={17} font={F.roman} anchor="middle" /> : null}
    </g>
  );
};

// ==================== 伪代码 ====================

export const CodeLine: React.FC<{
  x: number;
  y: number;
  at: number;
  text: string;
  size?: number;
  color?: string;
  /** 行号/缩进已经写在 text 里 */
  bold?: boolean;
}> = ({ x, y, at, text, size = 21, color = P.ink }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <text x={x} y={y} fontFamily={MONO} fontSize={size} fill={color} fontWeight={400} letterSpacing={0.4}>
      {text}
    </text>
  );
};

/** 小标签（图内）：中文用宋体，短词用拉丁 */
export const Tag: React.FC<{
  x: number;
  y: number;
  at: number;
  text: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  kai?: boolean;
  color?: string;
  halo?: boolean;
}> = ({ x, y, at, text, size = 19, anchor = "start", kai = false, color = P.ink, halo = false }) => (
  <SvgLabel text={text} x={x} y={y} at={at} size={size} font={kai ? F.cnKai : F.cn} anchor={anchor} tracking={1} fill={color} halo={halo} />
);

/** 一个大数字（指标、初值、计数器） */
export const Num: React.FC<{ x: number; y: number; at: number; text: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({
  x,
  y,
  at,
  text,
  size = 40,
  anchor = "middle",
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={F.roman}
      fontSize={size}
      fill={P.ink}
      opacity={clamp01((f - at) / 2)}
    >
      {text}
    </text>
  );
};

/** 磁盘：一叠盘片，程序躺在这里 */
export const Disk: React.FC<{ cx: number; cy: number; r: number; at: number }> = ({ cx, cy, r, at }) => (
  <g>
    {[-1, 0, 1].map((i) => (
      <Cut key={i} s={{ pts: ellipsePts(cx, cy + i * r * 0.26, r, r * 0.13, 48), w: 2, at: at + (i + 1) * 2, dur: 12 }} />
    ))}
    <Cut s={{ pts: [[cx - r, cy - r * 0.26], [cx - r, cy + r * 0.26]], w: 2, at: at + 2, dur: 10 }} />
    <Cut s={{ pts: [[cx + r, cy - r * 0.26], [cx + r, cy + r * 0.26]], w: 2, at: at + 3, dur: 10 }} />
    <Cut s={{ pts: [[cx, cy - r * 0.26], [cx, cy + r * 0.26]], w: 1.2, at: at + 9, dur: 8 }} />
  </g>
);

/** 印章：一个双线圆 + 弧排文字（收口用） */
export const Seal: React.FC<{ cx: number; cy: number; r: number; at: number; text: string }> = ({ cx, cy, r, at, text }) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <g>
      <Cut s={{ pts: ellipsePts(cx, cy, r, r, 90), w: 2.4, at, dur: 18, opt: { swell: 0.15 } }} />
      <Cut s={{ pts: ellipsePts(cx, cy, r - 6, r - 6, 80), w: 0.8, at: at + 4, dur: 16 }} />
      {chars.map((c, i) => {
        const a = -170 + (i / Math.max(1, chars.length - 1)) * 160;
        const p = polar(cx, cy, r - 22, a);
        return f < at + 8 + i * 1.6 ? null : (
          <text
            key={i}
            x={p[0]}
            y={p[1]}
            textAnchor="middle"
            fontFamily={F.cn}
            fontSize={20}
            fill={P.ink}
            transform={`rotate(${a + 90} ${p[0]} ${p[1]})`}
          >
            {c}
          </text>
        );
      })}
      <SvgLabel text="408" x={cx} y={cy + 10} at={at + 20} size={26} font={F.roman} anchor="middle" tracking={4} />
    </g>
  );
};

// ==================== 内存章节通用件 ====================

export type BlockKind = "free" | "used" | "os" | "hot";

/** 内存条：按比例切块的横条，used 填斜线、free 留白、os 填密线 */
export const MemBar: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  segs: readonly { ratio: number; label?: string; kind?: BlockKind }[];
  /** 逐块出现的时间间隔 */
  stagger?: number;
}> = ({ x, y, w, h, at, segs, stagger = 5 }) => {
  let acc = 0;
  return (
    <g>
      {segs.map((s, i) => {
        const bx = x + acc * w;
        const bw = s.ratio * w;
        acc += s.ratio;
        const kind = s.kind ?? "free";
        const shape = rectPts(bx, y, bw, h);
        const t0 = at + i * stagger;
        return (
          <g key={i}>
            {kind === "used" ? <Tone shape={shape} at={t0} spacing={9} angle={52} width={1.1} flat /> : null}
            {kind === "os" ? <Tone shape={shape} at={t0} spacing={5} angle={-44} width={1.3} flat /> : null}
            {kind === "hot" ? <Tone shape={shape} at={t0} spacing={7} angle={8} width={1.2} flat /> : null}
            <Edge shape={shape} w={1.8} at={t0} dur={10} />
            {s.label && bw > s.label.length * 15 + 10 ? (
              <SvgLabel text={s.label} x={bx + bw / 2} y={y + h / 2 + 6} at={t0 + 6} size={15} anchor="middle" halo />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** 等宽列小表：列头 + 行，用来画页表 / 段表 / 分区说明表 */
export const Table: React.FC<{
  x: number;
  y: number;
  colW: readonly number[];
  head: readonly string[];
  rows: readonly (readonly string[])[];
  at: number;
  rowH?: number;
  headH?: number;
  size?: number;
  /** 逐行出现 */
  stagger?: number;
  mark?: readonly (number | undefined)[];
}> = ({ x, y, colW, head, rows, at, rowH = 40, headH = 38, size = 16, stagger = 6, mark = [] }) => {
  const totalW = colW.reduce((a, b) => a + b, 0);
  const cx = (i: number) => x + colW.slice(0, i).reduce((a, b) => a + b, 0) + colW[i] / 2;
  return (
    <g>
      <Edge shape={rectPts(x, y, totalW, headH + rows.length * rowH)} w={1.9} at={at} dur={14} />
      {head.map((h, i) => (
        <SvgLabel key={i} text={h} x={cx(i)} y={y + headH * 0.66} at={at + 5 + i * 2} size={size - 2} anchor="middle" fill={P.inkSoft} />
      ))}
      <Cut s={{ pts: [[x, y + headH], [x + totalW, y + headH]], w: 1.1, at: at + 8, dur: 10 }} />
      {rows.map((r, ri) => {
        const ry = y + headH + ri * rowH;
        return (
          <g key={ri}>
            {ri > 0 ? <Cut s={{ pts: [[x, ry], [x + totalW, ry]], w: 0.7, at: at + 10 + ri * stagger - 3, dur: 8 }} /> : null}
            {r.map((c, ci) => (
              <SvgLabel
                key={ci}
                text={c}
                x={cx(ci)}
                y={ry + rowH * 0.66}
                at={at + 12 + ri * stagger + ci}
                size={size}
                anchor="middle"
                fill={mark.indexOf(ri) >= 0 ? P.madder : P.ink}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** 引用串：一排数字格，可标出命中的位置 */
export const RefRow: React.FC<{
  x: number;
  y: number;
  cell: number;
  vals: readonly string[];
  at: number;
  hits?: readonly number[];
  label?: string;
  /** 组间距：与页框组的步长对齐 */
  gap?: number;
}> = ({ x, y, cell, vals, at, hits = [], label, gap = 0 }) => (
  <g>
    {label ? <SvgLabel text={label} x={x - 16} y={y + cell * 0.68} at={at} size={16} anchor="end" fill={P.inkSoft} /> : null}
    {vals.map((v, i) => (
      <g key={i}>
        <Edge shape={rectPts(x + i * (cell + gap), y, cell, cell)} w={1.5} at={at + i * 3} dur={8} />
        <SvgLabel text={v} x={x + i * (cell + gap) + cell / 2} y={y + cell * 0.68} at={at + i * 3 + 3} size={18} anchor="middle" fill={hits.indexOf(i) >= 0 ? P.verdigris : P.ink} />
        {hits.indexOf(i) >= 0 ? <Cut s={{ pts: [[x + i * (cell + gap) + 6, y + cell - 6], [x + i * (cell + gap) + cell - 6, y + cell - 6]], w: 1.4, at: at + i * 3 + 6, dur: 5 }} /> : null}
      </g>
    ))}
  </g>
);
