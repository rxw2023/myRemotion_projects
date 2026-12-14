// 铜版画用的"器物"零件：机器、仪表、齿轮、环、镜头。
// 全部吃 1920×1080 全帧坐标，靠 Tone/Edge/Cut 上墨。

import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { P } from "./tokens";
import { Cut, Edge, Pt, Tone, arcPts, clamp01, curve, ellipsePts, polar, rectPts, roundRectPts } from "./ink";

// ==================== 镜头 ====================

export type CamKey = [frame: number, cx: number, cy: number, zoom: number];

/**
 * 放大镜式镜头：画面中心 (cx,cy)，倍率 z。
 * 只包内容，不包纸和版框 —— 纸是舞台，框是书页，不能跟着晃。
 */
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame();
  const cx = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateRight: "clamp" });
  const cy = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[2]), { extrapolateRight: "clamp" });
  const z = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[3]), { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  );
};

// ==================== 齿轮 ====================

export function gearPts(cx: number, cy: number, r: number, teeth: number, depth = 0.13, phase = 0): Pt[] {
  const n = teeth * 4;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + phase;
    const outer = i % 4 === 0 || i % 4 === 1;
    const rr = outer ? r : r * (1 - depth);
    pts.push(polar(cx, cy, rr, (a * 180) / Math.PI));
  }
  pts.push(pts[0]);
  return pts;
}

export const Gear: React.FC<{
  cx: number;
  cy: number;
  r: number;
  teeth?: number;
  at: number;
  /** 转动：每帧角度 */
  spin?: number;
  detail?: boolean;
}> = ({ cx, cy, r, teeth = 16, at, spin = 0, detail = true }) => {
  const f = useCurrentFrame();
  const rot = spin * Math.max(0, f - at);
  const base = useMemo(() => gearPts(0, 0, r, teeth), [r, teeth]);
  const pts = useMemo(() => base.map(([x, y]) => {
    const a = (rot * Math.PI) / 180;
    return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)] as Pt;
  }), [base, cx, cy, rot]);
  return (
    <g>
      <Edge shape={pts} w={2.4} at={at} dur={20} />
      <Cut s={{ pts: ellipsePts(cx, cy, r * 0.62, r * 0.62, 60), w: 1.5, at: at + 6, dur: 16 }} />
      {detail
        ? [0, 90, 180, 270].map((d, i) => (
            <Cut
              key={i}
              s={{
                pts: [polar(cx, cy, r * 0.22, d + rot), polar(cx, cy, r * 0.56, d + rot)],
                w: 3.4,
                at: at + 10 + i * 1.2,
                dur: 8,
                opt: { swell: 0.6 },
              }}
            />
          ))
        : null}
      <Cut s={{ pts: ellipsePts(cx, cy, r * 0.2, r * 0.2, 40), w: 2.2, at: at + 8, dur: 12 }} />
    </g>
  );
};

// ==================== 仪表 ====================

/**
 * 面板上的圆表：刻度 + 指针 + 中心轴。
 * 指针从 at 起摆到 value（0–1，扫过 270°）。
 */
export const Gauge: React.FC<{
  cx: number;
  cy: number;
  r: number;
  at: number;
  value?: number;
  label?: string;
  labelSize?: number;
  sci?: string;
  ticks?: number;
}> = ({ cx, cy, r, at, value = 0.62, label, labelSize = 18, sci, ticks = 11 }) => {
  const f = useCurrentFrame();
  const t = clamp01((f - at - 16) / 26);
  const eased = 1 - Math.pow(1 - t, 3);
  const a1 = 135 + 270 * value * eased + 4 * Math.sin(eased * 9) * (1 - eased);
  const back = polar(cx, cy, r * 0.66, a1);
  const ring = useMemo(() => ellipsePts(cx, cy, r, r, 80), [cx, cy, r]);
  return (
    <g>
      <Cut s={{ pts: ring, w: 2.8, at, dur: 20, opt: { swell: 0.18 } }} />
      <Cut s={{ pts: ellipsePts(cx, cy, r - 5, r - 5, 70), w: 0.8, at: at + 5, dur: 18, opt: { swell: 0.15 } }} />
      {Array.from({ length: ticks }).map((_, i) => {
        const a = 135 + (270 / (ticks - 1)) * i;
        const major = i % 5 === 0;
        return (
          <Cut
            key={i}
            s={{
              pts: [polar(cx, cy, r - (major ? 13 : 8), a), polar(cx, cy, r - 2.4, a)],
              w: major ? 1.7 : 1,
              at: at + 6 + i * 0.8,
              dur: 5,
              opt: { taperIn: 0.15, taperOut: 0.2 },
            }}
          />
        );
      })}
      <Cut
        s={{
          pts: [polar(cx, cy, r * 0.14, 135), back],
          w: 3,
          at: at + 18,
          dur: 16,
          opt: { taperIn: 0.2, taperOut: 0.05 },
        }}
      />
      <Cut s={{ pts: ellipsePts(cx, cy, 4.4, 4.4, 24), w: 2, at: at + 16, dur: 8 }} />
      {label ? (
        <text
          x={cx}
          y={cy + r + labelSize * 1.5}
          textAnchor="middle"
          fontFamily="'Bodoni Bk BT','Bodoni MT',Georgia,serif"
          fontSize={labelSize}
          letterSpacing={2.2}
          fill={P.ink}
          opacity={clamp01((f - at - 22) / 10)}
        >
          {label}
        </text>
      ) : null}
      {sci ? (
        <text
          x={cx}
          y={cy + r + labelSize * 2.8}
          textAnchor="middle"
          fontFamily="'Bodoni Bk BT',Georgia,serif"
          fontStyle="italic"
          fontSize={labelSize * 0.95}
          fill={P.inkSoft}
          opacity={clamp01((f - at - 26) / 10)}
        >
          {sci}
        </text>
      ) : null}
    </g>
  );
};

// ==================== 机器 ====================

/** 铆钉：小圆点 + 一道高光，成排钉在面板上 */
export const Rivets: React.FC<{ x: number; y: number; w: number; h: number; at: number; n?: number }> = ({
  x,
  y,
  w,
  h,
  at,
  n = 8,
}) => {
  const pts = useMemo(() => {
    const out: Pt[] = [];
    for (let i = 0; i < n; i++) out.push([x + 16 + ((w - 32) / (n - 1)) * i, y + 12]);
    for (let i = 0; i < n; i++) out.push([x + 16 + ((w - 32) / (n - 1)) * i, y + h - 12]);
    return out;
  }, [x, y, w, h, n]);
  return (
    <g>
      {pts.map((p, i) => (
        <Cut
          key={i}
          s={{ pts: ellipsePts(p[0], p[1], 3.4, 3.4, 18), w: 1.9, at: at + i * 0.5, dur: 6 }}
        />
      ))}
    </g>
  );
};

/**
 * 机箱：一张"会思考的机器"。面板、铆钉、散热格栅、底座。
 * 里面装什么由 children 决定。
 */
export const Cabinet: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  children?: React.ReactNode;
  title?: string;
}> = ({ x, y, w, h, at, children, title }) => {
  const outline = useMemo(() => roundRectPts(x, y, w, h, 10), [x, y, w, h]);
  const bevel = useMemo(() => roundRectPts(x + 10, y + 10, w - 20, h - 20, 6), [x, y, w, h]);
  return (
    <g>
      <Edge shape={outline} w={3.6} at={at} dur={26} double />
      <Edge shape={bevel} w={1.5} at={at + 6} dur={22} />
      <Rivets x={x} y={y} w={w} h={h} at={at + 12} />
      {title ? (
        <text
          x={x + w / 2}
          y={y + h - 26}
          textAnchor="middle"
          fontFamily="'STSong','SimSun',serif"
          fontSize={17}
          letterSpacing={6}
          fill={P.inkSoft}
          opacity={clamp01((useCurrentFrame() - at - 24) / 12)}
        >
          {title}
        </text>
      ) : null}
      {children}
    </g>
  );
};

// ==================== 小零件 ====================

/** 螺栓/阀门：一个带十字槽的圆 */
export const Bolt: React.FC<{ cx: number; cy: number; r: number; at: number }> = ({ cx, cy, r, at }) => (
  <g>
    <Cut s={{ pts: ellipsePts(cx, cy, r, r, 36), w: 2, at, dur: 10 }} />
    <Cut s={{ pts: [[cx - r * 0.62, cy], [cx + r * 0.62, cy]], w: 1.3, at: at + 4, dur: 6 }} />
    <Cut s={{ pts: [[cx, cy - r * 0.62], [cx, cy + r * 0.62]], w: 1.3, at: at + 5, dur: 6 }} />
  </g>
);

/** 竖直管/柱：两条边 + 端面椭圆，用来画"管子" */
export const Pipe: React.FC<{ x: number; y: number; w: number; h: number; at: number }> = ({ x, y, w, h, at }) => (
  <g>
    <Cut s={{ pts: [[x, y], [x, y + h]], w: 2.2, at, dur: 12 }} />
    <Cut s={{ pts: [[x + w, y], [x + w, y + h]], w: 2.2, at: at + 1, dur: 12 }} />
    <Cut s={{ pts: ellipsePts(x + w / 2, y, w / 2, w / 6, 40), w: 1.8, at: at + 6, dur: 10 }} />
  </g>
);

/** 箭头：刻出来的燕尾箭头，用来表示流向 */
export const Arrow: React.FC<{ from: Pt; to: Pt; at: number; w?: number; bend?: number }> = ({
  from,
  to,
  at,
  w = 2,
  bend = 0,
}) => {
  const mx = (from[0] + to[0]) / 2 + bend;
  const my = (from[1] + to[1]) / 2 + bend;
  const pts = useMemo(() => curve([from, [mx, my], to], false, 10), [from, to, mx, my]);
  const ang = (Math.atan2(to[1] - my, to[0] - mx) * 180) / Math.PI;
  const head = 11;
  return (
    <g>
      <Cut s={{ pts, w, at, dur: 14, opt: { taperIn: 0.08, taperOut: 0.12 } }} />
      <Cut
        s={{
          pts: [polar(to[0], to[1], head, ang + 152), to, polar(to[0], to[1], head, ang - 152)],
          w: w * 1.1,
          at: at + 12,
          dur: 6,
        }}
      />
    </g>
  );
};

/** 一排小方块（内存条/作业队列） */
export const Slots: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  n: number;
  at: number;
  gap?: number;
  fill?: number[];
}> = ({ x, y, w, h, n, at, gap = 6, fill = [] }) => {
  const bw = (w - gap * (n - 1)) / n;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const bx = x + i * (bw + gap);
        const shape = rectPts(bx, y, bw, h);
        return (
          <g key={i}>
            <Edge shape={shape} w={1.8} at={at + i * 2} dur={12} />
            {fill.indexOf(i) >= 0 ? (
              <Tone shape={shape} at={at + 6 + i * 2} spacing={Math.max(5, h / 9)} angle={58} crossAt={at + 14 + i * 2} width={1} />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** 正弦波（异步/节拍） */
export const Wave: React.FC<{ x: number; y: number; w: number; amp: number; n?: number; at: number; phase?: number }> = ({
  x,
  y,
  w,
  amp,
  n = 3,
  at,
  phase = 0,
}) => {
  const pts = useMemo(() => {
    const out: Pt[] = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      out.push([x + t * w, y + Math.sin(t * Math.PI * 2 * n + phase) * amp]);
    }
    return out;
  }, [x, y, w, amp, n, phase]);
  return <Cut s={{ pts, w: 2, at, dur: 30, opt: { swell: 0.5, taperIn: 0.03, taperOut: 0.05 } }} />;
};

/** 扇形（时间片） */
export const Sector: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; at: number; w?: number }> = ({
  cx,
  cy,
  r,
  a0,
  a1,
  at,
  w = 2.2,
}) => {
  const pts = useMemo(() => [[cx, cy] as Pt, ...arcPts(cx, cy, r, a0, a1, 30), [cx, cy] as Pt], [cx, cy, r, a0, a1]);
  return <Edge shape={pts} w={w} at={at} dur={16} />;
};

/** 尺子/标尺 */
export const Ruler: React.FC<{ x: number; y: number; w: number; at: number; n?: number; vertical?: boolean }> = ({
  x,
  y,
  w,
  at,
  n = 10,
  vertical = false,
}) => (
  <g>
    <Cut
      s={{
        pts: vertical ? [[x, y], [x, y + w]] : [[x, y], [x + w, y]],
        w: 1.6,
        at,
        dur: 18,
      }}
    />
    {Array.from({ length: n + 1 }).map((_, i) => {
      const major = i % 5 === 0;
      const len = major ? 9 : 5;
      return (
        <Cut
          key={i}
          s={{
            pts: vertical
              ? [[x - len, y + (w / n) * i], [x, y + (w / n) * i]]
              : [[x + (w / n) * i, y], [x + (w / n) * i, y + len]],
            w: 0.95,
            at: at + 8 + i * 0.7,
            dur: 4,
          }}
        />
      );
    })}
  </g>
);

/** 剖面线填充（地层/实体切面） */
export const Section: React.FC<{ shape: readonly Pt[]; at: number; spacing?: number; angle?: number }> = ({
  shape,
  at,
  spacing = 8,
  angle = 45,
}) => {
  return <Tone shape={shape} at={at} spacing={spacing} angle={angle} width={1.1} />;
};
