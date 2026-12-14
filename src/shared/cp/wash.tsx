// 手工上色：透明水彩，落在纸上、压在墨下。
//
// 五件事让它像水彩而不是色块：
//   1. 从落笔的那一点晕开（scale 由 0 起）；
//   2. 边缘不闭合 —— 两块偏心斑叠在一起，轮廓自然抖；
//   3. 湿边：最外一圈颜色反而更深（水被推到边上）；
//   4. 低透明、乘上去，纸的帘纹还看得见；
//   5. 落笔有先后，不是整片同时出现。

import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { P } from "./tokens";
import { Pt, clamp01 } from "./ink";

export interface WashProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  at: number;
  dur?: number;
  rotate?: number;
  opacity?: number;
  blur?: number;
  /** 从哪一点开始晕（默认圆心偏左上，像笔尖落纸） */
  from?: Pt;
}

export const Wash: React.FC<WashProps> = ({
  cx,
  cy,
  rx,
  ry,
  color,
  at,
  dur = 26,
  rotate = -8,
  opacity = 0.5,
  blur = 10,
  from,
}) => {
  const f = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const p = clamp01((f - at) / dur);
  if (p <= 0) return null;
  const e = 1 - Math.pow(1 - p, 2.2);
  const s = 0.12 + 0.88 * e;
  const fx = from ? (from[0] - cx) * (1 - e) : 0;
  const fy = from ? (from[1] - cy) * (1 - e) : 0;
  const alpha = opacity * Math.min(1, p * 3.2);

  return (
    <g style={{ mixBlendMode: "multiply" }}>
      <defs>
        <radialGradient id={`wg-${uid}`}>
          <stop offset="0%" stopColor={color} stopOpacity={0.88} />
          <stop offset="55%" stopColor={color} stopOpacity={0.62} />
          <stop offset="88%" stopColor={color} stopOpacity={0.44} />
          <stop offset="97%" stopColor={color} stopOpacity={0.5} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <filter id={`wf-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <filter id={`wt-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={blur * 0.28} />
        </filter>
      </defs>

      <g
        transform={`translate(${cx + fx} ${cy + fy}) rotate(${rotate}) scale(${s})`}
        opacity={alpha}
        filter={`url(#wf-${uid})`}
      >
        {/* 主斑与偏心副斑叠出的不规则轮廓 */}
        <ellipse rx={rx} ry={ry} fill={`url(#wg-${uid})`} />
        <ellipse cx={rx * 0.16} cy={-ry * 0.12} rx={rx * 0.92} ry={ry * 0.9} fill={`url(#wg-${uid})`} opacity={0.72} />
        <ellipse cx={-rx * 0.14} cy={ry * 0.16} rx={rx * 0.74} ry={ry * 0.86} fill={`url(#wg-${uid})`} opacity={0.5} />
      </g>

      {/* 湿边：水退到边界留下的那一圈深色 */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.97}
        ry={ry * 0.97}
        transform={`rotate(${rotate} ${cx} ${cy})`}
        fill="none"
        stroke={color}
        strokeOpacity={0.13 * Math.min(1, Math.max(0, (p - 0.55) / 0.35))}
        strokeWidth={1.3}
        filter={`url(#wt-${uid})`}
      />
    </g>
  );
};

/** 一整片地色（天空、海面那类），横向铺开，边缘用羽化遮罩 */
export const WashBand: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  at: number;
  dur?: number;
  opacity?: number;
}> = ({ x, y, w, h, color, at, dur = 40, opacity = 0.32 }) => {
  const f = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const p = clamp01((f - at) / dur);
  if (p <= 0) return null;
  return (
    <g style={{ mixBlendMode: "multiply" }} opacity={opacity * Math.min(1, p * 2.6)}>
      <defs>
        <linearGradient id={`wb-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="22%" stopColor={color} stopOpacity="0.9" />
          <stop offset="78%" stopColor={color} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id={`wbf-${uid}`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      <rect
        x={x}
        y={y}
        width={w * p}
        height={h}
        fill={`url(#wb-${uid})`}
        filter={`url(#wbf-${uid})`}
        style={{ mixBlendMode: "multiply" }}
      />
    </g>
  );
};

/** 一小块"上过色"的记号，用来强调某个器官/部件 */
export const WashDot: React.FC<{ cx: number; cy: number; r: number; color: string; at: number }> = ({
  cx,
  cy,
  r,
  color,
  at,
}) => (
  <Wash cx={cx} cy={cy} rx={r} ry={r * 0.86} color={color} at={at} dur={18} opacity={0.58} blur={6} rotate={12} />
);

export const WASH = { ochre: P.ochre, indigo: P.indigo, rose: P.rose, olive: P.olive, verdigris: P.verdigris, madder: P.madder } as const;
