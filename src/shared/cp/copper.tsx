// 铜与钢：需要"制作过程"出镜时才用。
// 铜不是一块棕色 —— 它是抛光过的暖金属：细密抛光痕、一道窗户的反射、刻槽里一暗一亮。

import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { Pt, clamp01, ribbon } from "./ink";

/** 一块铜：暖色渐变 + 抛光细纹 + 斜向窗光 */
export const CopperField: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0 未抛光 → 1 镜面 */
  polish?: number;
  at?: number;
}> = ({ x, y, w, h, polish = 1, at = 0 }) => {
  const uid = useId().replace(/:/g, "");
  const f = useCurrentFrame();
  const p = at ? clamp01((f - at) / 20) : 1;
  return (
    <g>
      <defs>
        <linearGradient id={`cu-${uid}`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#E9BC83" />
          <stop offset="34%" stopColor="#C08A50" />
          <stop offset="62%" stopColor="#9A6633" />
          <stop offset="86%" stopColor="#B87C43" />
          <stop offset="100%" stopColor="#7A4A22" />
        </linearGradient>
        <linearGradient id={`cw-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="44%" stopColor="#FFF6E2" stopOpacity="0.34" />
          <stop offset="56%" stopColor="#FFF6E2" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <pattern id={`cp-${uid}`} width="6" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 1.5H6" stroke="#FFF3DC" strokeOpacity="0.07" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#cu-${uid})`} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#cp-${uid})`} opacity={0.8 * p} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#cw-${uid})`} opacity={polish} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="rgba(60,34,14,0.35)" strokeWidth={1.4} />
    </g>
  );
};

/** 刻槽：暗槽 + 朝光一侧的毛刺（burr） */
export const Groove: React.FC<{ pts: readonly Pt[]; w?: number; at: number; dur?: number; seed?: number }> = ({
  pts,
  w = 2.6,
  at,
  dur = 16,
}) => {
  const f = useCurrentFrame();
  const p = clamp01((f - at) / dur);
  if (p <= 0) return null;
  const dark = ribbon(pts, w, p, { taperIn: 0.06, taperOut: 0.1 });
  const burr = ribbon(
    pts.map(([x, y]) => [x, y - w * 0.62] as Pt),
    w * 0.34,
    p,
    { taperIn: 0.06, taperOut: 0.12 },
  );
  return (
    <g>
      <path d={dark} fill="rgba(46,24,8,0.72)" />
      <path d={burr} fill="rgba(255,232,190,0.55)" />
    </g>
  );
};

/**
 * 雕刀：菱形钢杆、斜刃、蘑菇柄。
 * 尖端落在 (x,y)，刀身沿 angle 方向向后伸。风格里的硬规矩是刀身偏线不超过 15°。
 */
export const Burin: React.FC<{
  x: number;
  y: number;
  angle?: number;
  scale?: number;
  at?: number;
}> = ({ x, y, angle = -8, scale = 1, at = 0 }) => {
  const uid = useId().replace(/:/g, "");
  const f = useCurrentFrame();
  const p = at ? clamp01((f - at) / 12) : 1;
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={p}>
      <defs>
        <linearGradient id={`st-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2F4F6" />
          <stop offset="38%" stopColor="#B9C1C8" />
          <stop offset="62%" stopColor="#6E7880" />
          <stop offset="100%" stopColor="#3B4248" />
        </linearGradient>
        <linearGradient id={`hd-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A5A32" />
          <stop offset="46%" stopColor="#5C3418" />
          <stop offset="100%" stopColor="#2E1808" />
        </linearGradient>
      </defs>
      {/* 杆身（菱形侧面） */}
      <path d="M2 -1.2 L30 -10 L172 -7.5 L172 7.5 L30 10 L2 1.2 Z" fill={`url(#st-${uid})`} />
      {/* 刀刃斜面 */}
      <path d="M0 0 L30 -10 L34 -2 L6 0 Z" fill="#E6EAEE" opacity={0.9} />
      <path d="M0 0 L30 10 L34 2 L6 0 Z" fill="#5E686F" opacity={0.75} />
      {/* 中央脊线 */}
      <path d="M4 0 L170 0" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={0.9} />
      {/* 柄 */}
      <path
        d="M168 -8 C196 -13 208 -9 210 -4 C212 2 208 9 194 10 L168 8 Z"
        fill={`url(#hd-${uid})`}
      />
      <ellipse cx={206} cy={1} rx={7} ry={11} fill={`url(#hd-${uid})`} />
      <ellipse cx={204} cy={-3} rx={3.4} ry={4} fill="#C08A50" opacity={0.45} />
    </g>
  );
};

/** 切屑：一条越卷越细的亮边丝带，跟在刀尖前面 */
export const Swarf: React.FC<{ x: number; y: number; angle?: number; at?: number; scale?: number }> = ({
  x,
  y,
  angle = 0,
  at = 0,
  scale = 1,
}) => {
  const f = useCurrentFrame();
  const p = clamp01((f - at) / 14);
  if (p <= 0) return null;
  const pts: Pt[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const r = 2 + t * 13;
    const a = t * Math.PI * 2.9;
    pts.push([t * 30 + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.72 - t * 4]);
  }
  const d = ribbon(pts, 2.4, p, { taperIn: 0.05, taperOut: 0.55 });
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d={d} fill="rgba(255,240,210,0.85)" />
      <path d={d} fill="none" stroke="rgba(150,102,52,0.5)" strokeWidth={0.35} />
    </g>
  );
};
