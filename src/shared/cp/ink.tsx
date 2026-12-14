// 铜版画的"笔"：一切形状都还原成一条条被雕刀推开的变宽线。
//
// 三个约定（破坏任何一条就不像铜版画了）：
//   1. 线有肉：宽度 w(u) = w · (0.22 + 0.78·sin(πu)^0.7)，两端收成针尖；
//   2. 线是刻出来的：progress 0→1 沿弧长推进，正在刻的那一端是锥形刀尖；
//   3. 调子靠密度：一层平行线是灰，交叉两层是深灰，三层是黑。没有填充色。

import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { INK } from "./tokens";

export type Pt = readonly [number, number];

// ==================== 几何 ====================

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function polar(cx: number, cy: number, r: number, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/** 折线按最大段长重采样（保留原顶点，段内线性插值） */
export function densify(pts: readonly Pt[], maxSeg = 4): Pt[] {
  if (pts.length < 2) return [...pts];
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(d / maxSeg));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  }
  return out;
}

/** Catmull-Rom 平滑：只给少量控制点，拿到一条顺滑的采样点列 */
export function curve(ctrl: readonly Pt[], closed = false, per = 8): Pt[] {
  if (ctrl.length < 3) return densify(ctrl);
  const p = closed ? [ctrl[ctrl.length - 1], ...ctrl, ctrl[0], ctrl[1]] : [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
  const out: Pt[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1];
    const [x1, y1] = p[i];
    const [x2, y2] = p[i + 1];
    const [x3, y3] = p[i + 2];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * x1 + (-x0 + x2) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (-x0 + 3 * x1 - 3 * x2 + x3) * t3),
        0.5 * (2 * y1 + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3),
      ]);
    }
  }
  out.push(closed ? ctrl[0] : ctrl[ctrl.length - 1]);
  return out;
}

export function ellipsePts(cx: number, cy: number, rx: number, ry: number, n = 96): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
}

export function rectPts(x: number, y: number, w: number, h: number): Pt[] {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
    [x, y],
  ];
}

export function roundRectPts(x: number, y: number, w: number, h: number, r: number): Pt[] {
  const c = Math.min(r, w / 2, h / 2);
  const out: Pt[] = [];
  const corners: [number, number, number][] = [
    [x + w - c, y + c, -90],
    [x + w - c, y + h - c, 0],
    [x + c, y + h - c, 90],
    [x + c, y + c, 180],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= 8; i++) out.push(polar(cx, cy, c, a0 + (i / 8) * 90));
  }
  out.push([x + c, y]);
  return out;
}

export function arcPts(cx: number, cy: number, r: number, a0: number, a1: number, n = 48): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) out.push(polar(cx, cy, r, lerp(a0, a1, i / n)));
  return out;
}

export function polyD(pts: readonly Pt[], closed = true): string {
  if (pts.length === 0) return "";
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) d += `L${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`;
  return closed ? d + "Z" : d;
}

/** 形状包围盒（用于生成覆盖它的平行线） */
export function bbox(pts: readonly Pt[]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// ==================== 变宽线 ====================

export interface RibbonOpt {
  /** 中段鼓起的程度，0 = 等宽（会像钢笔） */
  swell?: number;
  /** 闭合轮廓：宽度剖面周期化，首尾一样粗，否则接缝处会细成断口 */
  closed?: boolean;
  /** 起刀收细占全程比例 */
  taperIn?: number;
  /** 收刀收细占全程比例 */
  taperOut?: number;
}

/**
 * 把折线做成一条"有肉"的闭合轮廓。
 * progress < 1 时末端压成刀尖，看起来就是刻刀正停在那里。
 */
export function ribbon(pts: readonly Pt[], width: number, progress: number, opt: RibbonOpt = {}): string {
  const { swell = 1, taperIn = 0.05, taperOut = 0.07, closed = false } = opt;
  const p = clamp01(progress);
  if (p <= 0.002) return "";

  const dense = densify(pts, 3.2);
  if (dense.length < 2) return "";

  // 弧长
  const s: number[] = [0];
  for (let i = 1; i < dense.length; i++) {
    s.push(s[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  }
  const total = s[s.length - 1];
  if (total < 0.4) return "";
  const L = total * p;

  // 截到 L，末段插值
  const vis: Pt[] = [dense[0]];
  const vs: number[] = [0];
  for (let i = 1; i < dense.length; i++) {
    if (s[i] <= L) {
      vis.push(dense[i]);
      vs.push(s[i]);
    } else {
      const t = (L - s[i - 1]) / (s[i] - s[i - 1] || 1);
      const x = lerp(dense[i - 1][0], dense[i][0], t);
      const y = lerp(dense[i - 1][1], dense[i][1], t);
      vis.push([x, y]);
      vs.push(L);
      break;
    }
  }
  if (vis.length < 2) return "";

  const wAt = (si: number) => {
    const u = clamp01(si / total);
    if (closed) {
      // 周期剖面：接缝两侧都是 0.45，不会出现断口
      const body = 0.45 + 0.55 * Math.abs(Math.sin(Math.PI * u + Math.PI / 2));
      return Math.max(0.2, width * body * (0.75 + 0.25 * swell));
    }
    const body = 1 - swell + swell * Math.pow(Math.sin(Math.PI * u), 0.7);
    const head = Math.min(1, 0.25 + u / Math.max(0.001, taperIn));
    const tail = Math.min(1, 0.2 + (1 - u) / Math.max(0.001, taperOut));
    return Math.max(0.16, width * body * head * tail);
  };

  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < vis.length; i++) {
    const prev = vis[Math.max(0, i - 1)];
    const next = vis[Math.min(vis.length - 1, i + 1)];
    let dx = next[0] - prev[0];
    let dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = wAt(vs[i]) / 2;
    // 正在刻的那一刀：末点压到几乎为零
    const tip = i === vis.length - 1 && p < 0.999 ? 0.12 : 1;
    left.push([vis[i][0] - dy * w * tip, vis[i][1] + dx * w * tip]);
    right.push([vis[i][0] + dy * w * tip, vis[i][1] - dx * w * tip]);
  }

  let d = `M${left[0][0].toFixed(2)} ${left[0][1].toFixed(2)}`;
  for (let i = 1; i < left.length; i++) d += `L${left[i][0].toFixed(2)} ${left[i][1].toFixed(2)}`;
  for (let i = right.length - 1; i >= 0; i--) d += `L${right[i][0].toFixed(2)} ${right[i][1].toFixed(2)}`;
  return d + "Z";
}

// ==================== 笔画与调度 ====================

export interface Stroke {
  pts: readonly Pt[];
  w: number;
  /** 开始刻的帧（相对本幕） */
  at: number;
  /** 刻完用时，帧 */
  dur: number;
  opt?: RibbonOpt;
  /** 盖在别的形状上面的遮挡路径（简单起见用矩形/圆记录，见 Cut 的 excl） */
}

/** ribbon 缓存：同一笔画对象在同一进度只算一次（场景里笔画要写成模块常量） */
const cache = new WeakMap<Stroke, { p: number; d: string }>();

function ribbonOf(s: Stroke, p: number): string {
  const q = Math.round(p * 120) / 120;
  const hit = cache.get(s);
  if (hit && hit.p === q) return hit.d;
  const d = ribbon(s.pts, s.w, q, s.opt);
  cache.set(s, { p: q, d });
  return d;
}

export const Cut: React.FC<{ s: Stroke; color?: string }> = ({ s, color = INK }) => {
  const f = useCurrentFrame();
  const p = (f - s.at) / Math.max(1, s.dur);
  if (p <= 0) return null;
  const d = ribbonOf(s, Math.min(1, p));
  if (!d) return null;
  return <path d={d} fill={color} />;
};

/** 一组笔画，按各自的 at/dur 依次被刻出来 */
export const Ink: React.FC<{ strokes: readonly Stroke[]; color?: string }> = ({ strokes, color }) => (
  <g>
    {strokes.map((s, i) => (
      <Cut key={i} s={s} color={color} />
    ))}
  </g>
);

// ==================== 平行排线 ====================

export interface HatchOpt {
  angle: number;
  spacing: number;
  /** 线宽上限，默认按间距推 */
  width?: number;
  jitter?: number;
  seed?: number;
}

export interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** 覆盖整个包围盒的一族平行线（之后由形状裁掉外面） */
export function hatchLines(bx: { x: number; y: number; w: number; h: number }, o: HatchOpt): Seg[] {
  const { angle, spacing, jitter = 0 } = o;
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const r = Math.hypot(bx.w, bx.h) / 2 + spacing * 1.5;
  const cx = bx.x + bx.w / 2;
  const cy = bx.y + bx.h / 2;
  const out: Seg[] = [];
  let seed = o.seed ?? 7;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let t = -r; t <= r; t += spacing) {
    const ox = cx + nx * t;
    const oy = cy + ny * t;
    const j1 = jitter ? (rnd() - 0.5) * 2 * jitter : 0;
    const j2 = jitter ? (rnd() - 0.5) * 2 * jitter : 0;
    out.push({
      x1: ox - dx * r + nx * j1,
      y1: oy - dy * r + ny * j1,
      x2: ox + dx * r + nx * j2,
      y2: oy + dy * r + ny * j2,
    });
  }
  return out;
}

export interface HatchLayer extends HatchOpt {
  /** 这一层从第几帧开始 */
  at: number;
  /** 相邻两条线的时间差 */
  stagger?: number;
  /** 刻线速度 px/帧 */
  speed?: number;
  /** 宽度倍率（第二层、第三层更细） */
  wScale?: number;
}

/**
 * 一层排线 → 一组笔画。顺序按垂直方向扫过去，视觉上是一排刀一起推。
 * 用 clip 到形状，不需要自己求交点 —— 线条两端被形状切掉，正是版画的样子。
 */
export function hatchStrokes(
  bx: { x: number; y: number; w: number; h: number },
  layer: HatchLayer,
): Stroke[] {
  const segs = hatchLines(bx, layer);
  const speed = layer.speed ?? 140;
  const stagger = layer.stagger ?? 0.55;
  const w = (layer.width ?? Math.min(2.1, layer.spacing * 0.36)) * (layer.wScale ?? 1);
  return segs.map((s, i) => {
    const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    return {
      pts: [
        [s.x1, s.y1],
        [s.x2, s.y2],
      ] as Pt[],
      w,
      at: layer.at + i * stagger,
      dur: Math.max(4, Math.round(len / speed)),
      opt: { taperIn: 0.1, taperOut: 0.12 },
    };
  });
}

// ==================== 组件：带裁切的线场 ====================

/** 弧线排线：以高光点为心的同心弧族，球面/圆柱靠它才有体积 */
export function arcStrokes(
  center: Pt,
  o: { at: number; spacing: number; rMax: number; width: number; ratio?: number; stagger?: number; speed?: number },
): Stroke[] {
  const out: Stroke[] = [];
  const ratio = o.ratio ?? 0.94;
  const stagger = o.stagger ?? 0.3;
  const speed = o.speed ?? 150;
  let i = 0;
  for (let r = o.spacing * 1.15; r <= o.rMax; r += o.spacing) {
    const pts = ellipsePts(center[0], center[1], r, r * ratio, Math.max(28, Math.round(r / 2.6)));
    out.push({
      pts,
      w: o.width,
      at: o.at + i * stagger,
      dur: Math.max(6, Math.round((Math.PI * 2 * r) / speed)),
      opt: { swell: 0.35, taperIn: 0.01, taperOut: 0.02 },
    });
    i += 1;
  }
  return out;
}

/**
 * 三层调子：一层灰、交叉深灰、三层近黑。
 * 光从左上来 —— 不是"打亮"，是那里根本没有刻线（纸露出来）。
 * 每层各挖一个不同半径的洞：亮部全白、中调一层、暗部三层。
 */
export interface ToneSpec {
  shape: readonly Pt[];
  closed?: boolean;
  at: number;
  angle?: number;
  spacing?: number;
  crossAt?: number;
  darkAt?: number;
  crossAngle?: number;
  darkAngle?: number;
  width?: number;
  color?: string;
  stagger?: number;
  speed?: number;
  /** 高光点（绝对坐标） */
  light?: Pt;
  /** 高光半径：亮部留白的范围 */
  lightR?: number;
  /** 第一层改为同心弧（给球面用），圆心一般就是高光点 */
  contour?: { ratio?: number; rMax?: number };
  /** 平涂：不挖高光，用于时间片/实心色块这类不该有体积的东西 */
  flat?: boolean;
}

export const Tone: React.FC<ToneSpec> = ({
  shape,
  closed = true,
  at,
  angle = 52,
  spacing,
  crossAt,
  darkAt,
  crossAngle = -44,
  darkAngle = 8,
  width,
  color,
  stagger,
  speed,
  light,
  lightR,
  contour,
  flat = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const bx = bbox(shape);
  const sp = spacing ?? Math.max(9, Math.round(Math.max(bx.h, bx.w) / 30));
  const w = width ?? Math.min(1.9, sp * 0.2);
  const lc: Pt = light ?? [bx.cx - bx.w * 0.2, bx.cy - bx.h * 0.26];
  const lr = lightR ?? Math.max(bx.w, bx.h) * 0.3;

  const base = { at, spacing: sp, width: w, stagger, speed };
  const l1 = contour
    ? arcStrokes(lc, { at, spacing: sp, rMax: contour.rMax ?? Math.max(bx.w, bx.h) * 0.78, width: w, ratio: contour.ratio, stagger: stagger ?? 0.3, speed })
    : hatchStrokes(bx, { ...base, angle });
  const l2 =
    crossAt === undefined ? [] : hatchStrokes(bx, { ...base, at: crossAt, angle: crossAngle, wScale: 0.78, spacing: sp });
  const l3 =
    darkAt === undefined
      ? []
      : hatchStrokes(bx, { ...base, at: darkAt, angle: darkAngle, wScale: 0.6, spacing: sp * 1.08 });

  const masks: { id: string; r: number }[] = [
    { id: `m1-${uid}`, r: lr },
    { id: `m2-${uid}`, r: lr * 0.6 },
    { id: `m3-${uid}`, r: lr * 0.28 },
  ];

  return (
    <>
      <clipPath id={`cp-${uid}`}>
        <path d={polyD(shape, closed)} />
      </clipPath>
      <defs>
        {masks.map((m) => (
          <React.Fragment key={m.id}>
            <radialGradient id={`rg-${m.id}`}>
              <stop offset="0%" stopColor="#000" />
              <stop offset="62%" stopColor="#000" />
              <stop offset="86%" stopColor="#8A8A8A" />
              <stop offset="100%" stopColor="#FFF" />
            </radialGradient>
            <mask id={m.id} maskUnits="userSpaceOnUse" x={bx.x - 40} y={bx.y - 40} width={bx.w + 80} height={bx.h + 80}>
              <rect x={bx.x - 40} y={bx.y - 40} width={bx.w + 80} height={bx.h + 80} fill="#FFF" />
              <ellipse cx={lc[0]} cy={lc[1]} rx={m.r} ry={m.r * 0.94} fill={`url(#rg-${m.id})`} />
            </mask>
          </React.Fragment>
        ))}
      </defs>
      <g clipPath={`url(#cp-${uid})`}>
        {flat ? (
          <Ink strokes={l1} color={color} />
        ) : (
          <g mask={`url(#m1-${uid})`}>
            <Ink strokes={l1} color={color} />
          </g>
        )}
        {l2.length > 0 ? (
          flat ? (
            <Ink strokes={l2} color={color} />
          ) : (
            <g mask={`url(#m2-${uid})`}>
              <Ink strokes={l2} color={color} />
            </g>
          )
        ) : null}
        {l3.length > 0 ? (
          <g mask={`url(#m3-${uid})`}>
            <Ink strokes={l3} color={color} />
          </g>
        ) : null}
      </g>
    </>
  );
};

/** 一块形状的轮廓：一刀走完，转角处自然收细 */
export const Edge: React.FC<{
  shape: readonly Pt[];
  w?: number;
  at?: number;
  dur?: number;
  closed?: boolean;
  color?: string;
  double?: boolean;
}> = ({ shape, w = 2.4, at = 0, dur = 18, closed = true, color, double = false }) => {
  const pts = useMemoLine(shape, closed);
  return (
    <g>
      <Cut s={{ pts, w, at, dur, opt: { swell: 0.35, closed: closed } }} color={color} />
      {double ? (
        <Cut
          s={{ pts: insetRing(shape, 5), w: w * 0.45, at: at + 4, dur, opt: { swell: 0.2, closed: closed } }}
          color={color}
        />
      ) : null}
    </g>
  );
};

/** 闭合轮廓的内缩副本（简化：按质心缩放，够用于双框） */
function insetRing(shape: readonly Pt[], d: number): Pt[] {
  const b = bbox(shape);
  const kx = Math.max(0.5, (b.w - d * 2) / Math.max(1, b.w));
  const ky = Math.max(0.5, (b.h - d * 2) / Math.max(1, b.h));
  return shape.map(([x, y]) => [b.cx + (x - b.cx) * kx, b.cy + (y - b.cy) * ky] as Pt);
}

function useMemoLine(shape: readonly Pt[], closed: boolean): Pt[] {
  const last = shape[shape.length - 1];
  const first = shape[0];
  const isClosed = Math.abs(last[0] - first[0]) < 0.01 && Math.abs(last[1] - first[1]) < 0.01;
  if (closed && !isClosed) return [...shape, first];
  return [...shape];
}

/** 散点/细点：暗部最黑处用点代替第三层线（铜版的 roulette） */
export function stipple(
  bx: { x: number; y: number; w: number; h: number },
  o: { at: number; count: number; r?: number; seed?: number },
): Stroke[] {
  let seed = o.seed ?? 31;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const out: Stroke[] = [];
  for (let i = 0; i < o.count; i++) {
    const x = bx.x + rnd() * bx.w;
    const y = bx.y + rnd() * bx.h;
    const r = o.r ?? 1.4;
    out.push({
      pts: [
        [x - r, y],
        [x + r, y],
      ],
      w: r * 1.6,
      at: o.at + i * 0.6,
      dur: 3,
      opt: { taperIn: 0.45, taperOut: 0.45, swell: 1 },
    });
  }
  return out;
}
