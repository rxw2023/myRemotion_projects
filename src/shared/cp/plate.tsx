// 铜版画的"版"：纸、版痕、框线、刻字、圆形放大框、引线。
//
// 一条硬规矩：图上的东西一律"被刻出来"，没有淡入、没有滑入。
// 文字是逐字凿的，手写是一笔写过去的，环是划出来的。

import React from "react";
import { useCurrentFrame } from "remotion";
import { F, H, P, PLATE, RULE, W } from "./tokens";
import { Cut, Edge, Pt, clamp01, ellipsePts, lerp, polar } from "./ink";

// ==================== 纸 ====================

/** 200×200 的纤维噪声，平铺当纸纹（整幅只光栅化一次，别用大 filter） */
const FIBRE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
      <filter id='n'>
        <feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' seed='11'/>
        <feColorMatrix type='saturate' values='0'/>
        <feComponentTransfer><feFuncA type='linear' slope='0.09'/></feComponentTransfer>
      </filter>
      <rect width='200' height='200' filter='url(#n)'/>
    </svg>`,
  );

export const Sheet: React.FC<{ children?: React.ReactNode; overlay?: React.ReactNode }> = ({
  children,
  overlay,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(120% 90% at 22% 8%, ${P.paperLight} 0%, ${P.paper} 42%, ${P.paperWarm} 100%)`,
      overflow: "hidden",
    }}
  >
    {/* 帘纹（laid lines） */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `repeating-linear-gradient(0deg, rgba(90,70,40,0.035) 0 1px, transparent 1px 5px)`,
        mixBlendMode: "multiply",
      }}
    />
    {/* 纸纤维 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `url("${FIBRE}")`,
        backgroundSize: "200px 200px",
        mixBlendMode: "multiply",
        opacity: 0.85,
      }}
    />
    {/* 四角压暗，像旧纸 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(78% 68% at 50% 46%, transparent 55%, rgba(120,98,66,0.16) 100%)`,
      }}
    />

    {/* 版框固定，不跟镜头走 */}
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="halo">
          <stop offset="0%" stopColor={P.paperLight} stopOpacity="1" />
          <stop offset="72%" stopColor={P.paperLight} stopOpacity="0.96" />
          <stop offset="100%" stopColor={P.paperLight} stopOpacity="0.0" />
        </radialGradient>
      </defs>
      <PlateMark />
      <RuleFrame />
    </svg>

    {/* 内容层：镜头、器物、刻线 */}
    <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    {/* 固定标注层：图版号、版记 */}
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{overlay}</div>
  </div>
);

/** 铜板压进纸里的凹痕：外沿受光、内沿背光 */
const PlateMark: React.FC = () => (
  <g>
    <rect
      x={PLATE.x}
      y={PLATE.y}
      width={PLATE.w}
      height={PLATE.h}
      fill="none"
      stroke="rgba(255,250,235,0.85)"
      strokeWidth={1.6}
      rx={2}
    />
    <rect
      x={PLATE.x + 1.4}
      y={PLATE.y + 1.4}
      width={PLATE.w}
      height={PLATE.h}
      fill="none"
      stroke="rgba(112,90,58,0.30)"
      strokeWidth={1.4}
      rx={2}
    />
    <rect
      x={PLATE.x - 1}
      y={PLATE.y - 1}
      width={PLATE.w + 2}
      height={PLATE.h + 2}
      fill="none"
      stroke="rgba(112,90,58,0.12)"
      strokeWidth={3}
      rx={3}
    />
  </g>
);

const RuleFrame: React.FC = () => (
  <g>
    <rect x={RULE.x} y={RULE.y} width={RULE.w} height={RULE.h} fill="none" stroke={P.ink} strokeWidth={2.6} />
    <rect
      x={RULE.x + 7}
      y={RULE.y + 7}
      width={RULE.w - 14}
      height={RULE.h - 14}
      fill="none"
      stroke={P.ink}
      strokeWidth={0.7}
    />
    {/* 四角小方块 */}
    {[
      [RULE.x, RULE.y],
      [RULE.x + RULE.w, RULE.y],
      [RULE.x, RULE.y + RULE.h],
      [RULE.x + RULE.w, RULE.y + RULE.h],
    ].map(([x, y], i) => (
      <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill={P.paper} stroke={P.ink} strokeWidth={1.2} />
    ))}
  </g>
);

// ==================== 刻字 ====================

export interface CutTextProps {
  text: string;
  x: number;
  y: number;
  at: number;
  size?: number;
  font?: string;
  color?: string;
  tracking?: number;
  /** 每字用时 */
  per?: number;
  anchor?: "start" | "middle" | "end";
  italic?: boolean;
  weight?: number;
}

/**
 * 逐字凿出来。每个字从左往右被削开，落刀时先重后轻 ——
 * 用 clip 揭示而不是透明度，因为墨不会"变淡"，它只会"还没被刻"。
 */
export const CutText: React.FC<CutTextProps> = ({
  text,
  x,
  y,
  at,
  size = 44,
  font = F.roman,
  color = P.ink,
  tracking = 0,
  per = 3.2,
  anchor = "start",
  italic = false,
  weight = 400,
}) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${anchor === "middle" ? "-50%" : anchor === "end" ? "-100%" : "0"}, -50%)`,
        display: "flex",
        fontFamily: font,
        fontSize: size,
        letterSpacing: tracking,
        color,
        fontWeight: weight,
        fontStyle: italic ? "italic" : "normal",
        lineHeight: 1,
        whiteSpace: "pre",
        pointerEvents: "none",
      }}
    >
      {chars.map((c, i) => {
        const t = clamp01((f - at - i * per) / (per * 1.6));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              clipPath: `inset(-30% ${(1 - t) * 100}% -30% 0)`,
              transform: `translateY(${(1 - t) * size * 0.06}px)`,
            }}
          >
            {c === " " ? "\u00A0" : c}
          </span>
        );
      })}
    </div>
  );
};

/** 手写标注：一整笔从左往右写过去，字距不齐才像手写 */
export const Hand: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  size?: number;
  color?: string;
  rotate?: number;
  font?: string;
  dur?: number;
  cn?: boolean;
}> = ({ text, x, y, at, size = 30, color = P.inkSoft, rotate = -2, font, dur = 18, cn = false }) => {
  const f = useCurrentFrame();
  const p = clamp01((f - at) / dur);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rotate}deg)`,
        fontFamily: cn ? F.cnKai : font ?? F.script,
        fontSize: size,
        color,
        lineHeight: 1.1,
        whiteSpace: "pre",
        clipPath: `inset(-20% ${(1 - p) * 100}% -20% ${cn ? 0 : 0}%)`,
        letterSpacing: cn ? size * 0.04 : 0,
      }}
    >
      {text}
    </div>
  );
};

/** SVG 内部的标注：不进 HTML 层，落墨是两帧的硬切，不是淡入 */
export const SvgLabel: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  size?: number;
  font?: string;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  italic?: boolean;
  tracking?: number;
  /** 压在排线（Tone）上时打开：垫一圈纸色描边，字才浮得起来 */
  halo?: boolean;
}> = ({ text, x, y, at, size = 18, font = F.roman, fill = P.ink, anchor = "start", italic = false, tracking = 0, halo = false }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={font}
      fontSize={size}
      fill={fill}
      letterSpacing={tracking}
      fontStyle={italic ? "italic" : "normal"}
      stroke={halo ? P.paper : undefined}
      strokeWidth={halo ? Math.max(6, size * 0.62) : undefined}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {text}
    </text>
  );
};

// ==================== 圆形放大框 ====================

/**
 * 圆框：双环 + 内部留白 + 引线。
 * 里面的内容按"作者半径" authorR 画，最后整体缩到 r —— 细节不会缩成亚像素。
 */
export const Roundel: React.FC<{
  cx: number;
  cy: number;
  r: number;
  at: number;
  n?: string;
  authorR?: number;
  children?: React.ReactNode;
  label?: string;
  labelSize?: number;
  sci?: string;
  /** 起手飞行：从 (fx,fy) 落位 */
  from?: Pt;
}> = ({ cx, cy, r, at, n, authorR, children, label, labelSize = 19, sci, from }) => {
  const f = useCurrentFrame();
  const t = clamp01((f - at) / 22);
  if (f < at) return null;
  const ease = 1 - Math.pow(1 - t, 2.4);
  const fx = from ? lerp(from[0], cx, ease) : cx;
  const fy = from ? lerp(from[1], cy, ease) - Math.sin(ease * Math.PI) * 46 : cy;
  const scale = from ? lerp(0.42, 1, ease) : 1;
  const aR = authorR ?? r;
  const k = r / aR;
  return (
    <g transform={`translate(${fx} ${fy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      {/* 环内的白晕：把底下的排线擦掉 */}
      <circle cx={cx} cy={cy} r={r + 2} fill={P.paper} />
      <circle cx={cx} cy={cy} r={r + 2} fill="url(#halo)" opacity={0.9} />
      <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
      <Cut
        s={{ pts: ellipsePts(cx, cy, r, r, 120), w: 2.9, at: at + 4, dur: 20, opt: { swell: 0.2 } }}
      />
      <Cut
        s={{ pts: ellipsePts(cx, cy, r - 5, r - 5, 120), w: 0.9, at: at + 8, dur: 22, opt: { swell: 0.15 } }}
      />
      {n ? (
        <text
          x={cx - r * 0.72}
          y={cy - r * 0.72}
          fontFamily={F.italic}
          fontStyle="italic"
          fontSize={labelSize}
          fill={P.ink}
          opacity={clamp01((f - at - 12) / 8)}
        >
          {n}
        </text>
      ) : null}
      {label ? (
        <text
          x={cx}
          y={cy + r + labelSize * 1.35}
          textAnchor="middle"
          fontFamily={F.roman}
          fontSize={labelSize}
          letterSpacing={2.4}
          fill={P.ink}
          opacity={clamp01((f - at - 14) / 9)}
        >
          {label}
        </text>
      ) : null}
      {sci ? (
        <text
          x={cx}
          y={cy + r + labelSize * 2.7}
          textAnchor="middle"
          fontFamily={F.italic}
          fontStyle="italic"
          fontSize={labelSize * 1.02}
          fill={P.inkSoft}
          opacity={clamp01((f - at - 18) / 9)}
        >
          {sci}
        </text>
      ) : null}
    </g>
  );
};

/** 引线：从零件上的一个点，绕过内容，走到边上的标注 */
export const Leader: React.FC<{
  from: Pt;
  to: Pt;
  at: number;
  bend?: number;
  label?: string;
  n?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
}> = ({ from, to, at, bend = 0.4, label, n, anchor = "start", size = 19 }) => {
  const f = useCurrentFrame();
  const mx = lerp(from[0], to[0], bend);
  const my = lerp(from[1], to[1], bend);
  const pts: Pt[] = [from, [mx, my], to];
  return (
    <g>
      <circle cx={from[0]} cy={from[1]} r={2.6} fill={P.ink} opacity={clamp01((f - at) / 4)} />
      <Cut s={{ pts, w: 1.05, at: at + 1, dur: 14, opt: { swell: 0.25, taperIn: 0.1 } }} />
      {n ? (
        <text x={(mx + to[0]) / 2 - 10} y={(my + to[1]) / 2 - 9} fontFamily={F.italic} fontStyle="italic" fontSize={size * 0.82} fill={P.ink}>
          {n}
        </text>
      ) : null}
      {label ? (
        <text
          x={to[0] + (anchor === "end" ? -6 : 6)}
          y={to[1] + 5}
          textAnchor={anchor}
          fontFamily={F.roman}
          fontSize={size}
          letterSpacing={1.2}
          fill={P.ink}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

// ==================== 图版抬头 ====================

/** 图版号 + 拉丁学名式的副题 + 虚线分隔 */
export const PlateHead: React.FC<{
  no: string;
  title: string;
  sub: string;
  at: number;
  cx?: number;
  y?: number;
  size?: number;
}> = ({ no, title, sub, at, cx = W / 2, y = 150, size = 46 }) => (
  <>
    <CutText text={no} x={cx} y={y - size * 0.94} at={at} size={17} tracking={5.5} anchor="middle" color={P.inkSoft} />
    <CutText text={title} x={cx} y={y} at={at + 8} size={size} tracking={size * 0.14} anchor="middle" />
    <CutText text={sub} x={cx} y={y + size * 0.92} at={at + 16} size={size * 0.42} anchor="middle" italic color={P.inkSoft} />
  </>
);

/** 双线分隔（长 rule + 短 hairline），像老图版的章法 */
export const Divider: React.FC<{ x: number; y: number; w: number; at: number }> = ({ x, y, w, at }) => (
  <g>
    <Cut s={{ pts: [[x, y], [x + w, y]], w: 2.2, at, dur: 16, opt: { swell: 0.25 } }} />
    <Cut s={{ pts: [[x + w * 0.3, y + 6], [x + w * 0.7, y + 6]], w: 0.8, at: at + 3, dur: 12, opt: { swell: 0.2 } }} />
  </g>
);

/** 版记：右下角那行小字（del. / sculp.） */
export const Colophon: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        right: W - (RULE.x + RULE.w) + 26,
        top: RULE.y + RULE.h - 26,
        fontFamily: F.italic,
        fontStyle: "italic",
        fontSize: 15,
        color: "rgba(28,21,16,0.42)",
        opacity: clamp01((f - at) / 12),
      }}
    >
      ad naturam del. et sculp. · MMXXVI
    </div>
  );
};

// ==================== 小零件 ====================

/** 一个"有厚度的"圆：只压边，内部交给 Tone 排线 */
export const InkDisc: React.FC<{ cx: number; cy: number; r: number; at: number }> = ({ cx, cy, r, at }) => (
  <Edge shape={ellipsePts(cx, cy, r, r, 90)} w={2.2} at={at} dur={16} />
);

/** 小三角装饰（图版分节符） */
export const Fleuron: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 9 }) => (
  <g>
    <Cut s={{ pts: [[x - s, y - s * 0.6], [x, y + s * 0.7], [x + s, y - s * 0.6]], w: 1.2, at, dur: 10 }} />
    <Cut s={{ pts: [[x - s * 0.55, y - s * 0.2], [x + s * 0.55, y - s * 0.2]], w: 1.0, at: at + 3, dur: 8 }} />
  </g>
);

/** 温度：给一个已有的线稿数据加"环上刻度" */
export const TickRing: React.FC<{ cx: number; cy: number; r: number; n: number; at: number; len?: number }> = ({
  cx,
  cy,
  r,
  n,
  at,
  len = 8,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * 360;
      const p0 = polar(cx, cy, r, a);
      const p1 = polar(cx, cy, r + len, a);
      return <Cut key={i} s={{ pts: [p0, p1], w: 0.95, at: at + i * 0.9, dur: 5, opt: { taperIn: 0.2, taperOut: 0.2 } }} />;
    })}
  </g>
);
