import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, FPS, K, pad2, sh, stroke, W, H } from "./tokens";
import { SCENES, VO_TIMED, WIPE_AT } from "./timeline";

// ==========================================================================
// 新粗野主义通用部件：硬投影 / 粗描边 / 贴纸 / 巨型字 / 真实图标 / 转场
// ==========================================================================

/** 十六进制色 + 透明度 */
export const hexA = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** 从 start 帧起的弹簧进度 0→1（带过冲，可 >1） */
export const sp = (
  g: number,
  start: number,
  config: { damping?: number; stiffness?: number; mass?: number } = {}
) => {
  if (g < start) return 0;
  return spring({ frame: g - start, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.7, ...config } });
};

/** 缓动进度 0→1（默认 out cubic） */
export const ramp = (g: number, start: number, dur = 10, easing: (t: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(g, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** 衰减震动：hits 是一组击打帧 */
export const shakeAt = (g: number, hits: number[], amp = 10, dur = 14) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const t = g - h;
    if (t >= 0 && t < dur) {
      const k = amp * Math.exp(-t / 5);
      x += Math.sin(t * 2.7) * k;
      y += Math.cos(t * 2.1) * k * 0.75;
    }
  }
  return { x, y };
};

/** 可复现随机数 */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ==========================================================================
// 真实图标
// ==========================================================================
export const ICON = (file: string) => staticFile(`low-integrity-reel/icons/${file}`);

export const Icon: React.FC<{ file: string; size: number; style?: React.CSSProperties; alt?: string }> = ({ file, size, style, alt = "" }) => (
  <Img src={ICON(file)} alt={alt} style={{ width: size, height: size, objectFit: "contain", display: "block", flexShrink: 0, ...style }} />
);

// ==========================================================================
// 底板：纯色 + 墨点网格（halftone dots）
// ==========================================================================
export const Paper: React.FC<{ bg?: string; dot?: string; gap?: number; children?: React.ReactNode }> = ({ bg = K.paper, dot = K.ink, gap = 34, children }) => (
  <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${dot} 2.1px, transparent 2.2px)`,
        backgroundSize: `${gap}px ${gap}px`,
        backgroundPosition: `${gap / 2}px ${gap / 2}px`,
        opacity: 0.17,
      }}
    />
    {children}
  </AbsoluteFill>
);

/** 千禧风墨星（装饰） */
export const Asterisk: React.FC<{ size?: number; color?: string; spin?: number; style?: React.CSSProperties }> = ({ size = 120, color = K.ink, spin = 0, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", transform: `rotate(${spin}deg)`, ...style }}>
    {[0, 45, 90, 135].map((a) => (
      <rect key={a} x="43.5" y="5" width="13" height="90" rx="2" fill={color} transform={`rotate(${a} 50 50)`} />
    ))}
  </svg>
);

/** 阶梯方块（装饰） */
export const Slab: React.FC<{
  bg?: string;
  border?: number;
  shadow?: number;
  shadowColor?: string;
  pad?: string;
  rotate?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ bg = K.white, border = 6, shadow = 12, shadowColor = K.ink, pad = "0", rotate = 0, style, children }) => (
  <div
    style={{
      background: bg,
      border: `${border}px solid ${K.ink}`,
      boxShadow: shadow > 0 ? sh(shadow, shadowColor) : "none",
      boxSizing: "border-box",
      padding: pad,
      transform: rotate ? `rotate(${rotate}deg)` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

/** 贴纸：小号粗体标签 */
export const Sticker: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  border?: number;
  shadow?: number;
  font?: string;
  pad?: string;
  style?: React.CSSProperties;
}> = ({ children, bg = K.yellow, color = K.ink, size = 28, rotate = 0, border = 4, shadow = 5, font = F.ui, pad, style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.35,
      background: bg,
      color,
      border: `${border}px solid ${K.ink}`,
      boxShadow: shadow > 0 ? sh(shadow) : "none",
      padding: pad ?? `${size * 0.22}px ${size * 0.62}px ${size * 0.26}px`,
      fontFamily: font,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.15,
      letterSpacing: 0.5,
      whiteSpace: "nowrap",
      transform: rotate ? `rotate(${rotate}deg)` : undefined,
      ...style,
    }}
  >
    {children}
  </span>
);

// ==========================================================================
// 巨型标题：逐字从遮罩里顶上来
// ==========================================================================
export interface Seg {
  t: string;
  c?: string;
  /** 给整段加墨描边（中文用） */
  outline?: boolean;
  shadow?: string;
  /** 这一段单独换字体（如拉丁展示字） */
  font?: string;
}

export const Kinetic: React.FC<{
  g: number;
  start: number;
  segs: Seg[];
  size: number;
  color?: string;
  font?: string;
  weight?: number;
  stagger?: number;
  tracker?: string | number;
  style?: React.CSSProperties;
  charStyle?: React.CSSProperties;
}> = ({ g, start, segs, size, color = K.ink, font = F.ui, weight = 900, stagger = 1.6, tracker = 0, style, charStyle }) => {
  let idx = 0;
  return (
    <div style={{ whiteSpace: "nowrap", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.06, letterSpacing: tracker, color, ...style }}>
      {segs.map((seg, si) =>
        seg.t.split("").map((ch, ci) => {
          const i = idx++;
          const s = sp(g, start + i * stagger, { damping: 15, stiffness: 200, mass: 0.65 });
          return (
            <span key={`${si}-${ci}`} style={{ display: "inline-block", overflow: "hidden", padding: `${size * 0.08}px ${size * 0.04}px`, margin: `-${size * 0.08}px -${size * 0.04}px` }}>
              <span
                style={{
                  display: "inline-block",
                  color: seg.c ?? color,
                  fontFamily: seg.font,
                  whiteSpace: "pre",
                  WebkitTextStroke: seg.outline ? stroke(Math.max(1.5, size * 0.022), K.ink) : charStyle?.WebkitTextStroke,
                  textShadow: seg.shadow,
                  transform: `translateY(${(1 - s) * 112}%) rotate(${(1 - s) * 6}deg)`,
                  opacity: Math.min(1, Math.max(0, s * 2)),
                  transformOrigin: "0% 100%",
                  ...charStyle,
                }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            </span>
          );
        })
      )}
    </div>
  );
};

/** 盖章式入场：从超大缩到 1，带一点过冲 */
export const Slam: React.FC<{
  g: number;
  at: number;
  from?: number;
  rotate?: number;
  rotateFrom?: number;
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ g, at, from = 2.1, rotate = 0, rotateFrom = 0, style, children }) => {
  if (g < at) return null;
  const s = sp(g, at, { damping: 11, stiffness: 210, mass: 0.85 });
  return (
    <div style={{ opacity: Math.min(1, (g - at) / 2.5), transform: `scale(${from - (from - 1) * s}) rotate(${rotate + (1 - s) * rotateFrom}deg)`, ...style }}>
      {children}
    </div>
  );
};

// ==========================================================================
// 粒子（方块彩纸）与硬边冲击环
// ==========================================================================
export const Confetti: React.FC<{
  g: number;
  at: number;
  x: number;
  y: number;
  count?: number;
  colors?: string[];
  seed?: number;
  power?: number;
  gravity?: number;
  life?: number;
  size?: number;
  spread?: number;
  angle?: number;
}> = ({ g, at, x, y, count = 20, colors = [K.ink, K.blue, K.red, K.yellow], seed = 1, power = 36, gravity = 1.1, life = 30, size = 16, spread = Math.PI * 2, angle = -Math.PI / 2 }) => {
  const p = (g - at) / life;
  if (p < 0 || p >= 1) return null;
  const r = rng(seed);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = angle + (r() - 0.5) * spread;
        const spd = power * (0.35 + r() * 0.95);
        const dx = Math.cos(a) * spd * p;
        const dy = Math.sin(a) * spd * p + gravity * life * p * p * 0.42;
        const sz = size * (0.55 + r() * 0.7) * (1 - p * 0.25);
        const rot = r() * 360 + p * (r() > 0.5 ? 260 : -200);
        const col = colors[Math.floor(r() * colors.length)];
        const tall = r() > 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: sz,
              height: tall ? sz * 1.7 : sz,
              background: col,
              border: `2px solid ${K.ink}`,
              boxSizing: "border-box",
              transform: `translate(-50%,-50%) translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
              opacity: Math.min(1, 1 - Math.pow(p, 3)),
            }}
          />
        );
      })}
    </>
  );
};

/** 硬边冲击环（无发光） */
export const Ring: React.FC<{ g: number; at: number; x: number; y: number; color?: string; r0?: number; r1?: number; dur?: number; width?: number }> = ({ g, at, x, y, color = K.ink, r0 = 40, r1 = 420, dur = 18, width = 8 }) => {
  const p = (g - at) / dur;
  if (p < 0 || p >= 1) return null;
  const r = r0 + (r1 - r0) * Easing.out(Easing.cubic)(p);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        border: `${width}px solid ${color}`,
        borderRadius: "50%",
        opacity: 1 - Math.pow(p, 2),
        boxSizing: "border-box",
        pointerEvents: "none",
      }}
    />
  );
};

// ==========================================================================
// 数字滚轮（等宽数位；from -> to）
// ==========================================================================
export const DigitRoll: React.FC<{
  g: number;
  at: number;
  dur?: number;
  from: string;
  to: string;
  size: number;
  color?: string;
  font?: string;
  style?: React.CSSProperties;
  shadow?: string;
  spread?: number;
}> = ({ g, at, dur = 22, from, to, size, color = K.ink, font = F.display, style, shadow, spread = 0.1 }) => {
  const n = Math.max(from.length, to.length);
  const a = Array.from({ length: n }, (_, i) => from[i] ?? " ");
  const b = Array.from({ length: n }, (_, i) => to[i] ?? " ");
  const p = ramp(g, at, dur, Easing.bezier(0.16, 1, 0.3, 1));
  const lh = size * 1.0;
  return (
    <div style={{ display: "inline-flex", fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: `${-size * 0.02}px`, textShadow: shadow, ...style }}>
      {Array.from({ length: n }, (_, i) => {
        const ca = a[i];
        const cb = b[i];
        if (ca === cb) {
          return (
            <span key={i} style={{ display: "inline-block", height: lh, lineHeight: `${lh}px` }}>
              {cb === " " ? "\u00A0" : cb}
            </span>
          );
        }
        const pi = Math.min(1, Math.max(0, p * (1 + spread * (n - 1)) - i * spread));
        return (
          <span key={i} style={{ display: "inline-block", height: lh, overflow: "hidden", verticalAlign: "top" }}>
            <span style={{ display: "flex", flexDirection: "column", transform: `translateY(${-pi * lh}px)` }}>
              <span style={{ display: "block", height: lh, lineHeight: `${lh}px` }}>{ca === " " ? "\u00A0" : ca}</span>
              <span style={{ display: "block", height: lh, lineHeight: `${lh}px` }}>{cb === " " ? "\u00A0" : cb}</span>
            </span>
          </span>
        );
      })}
    </div>
  );
};

// ==========================================================================
// 鼠标指针（经典白箭头 + 墨边）
// ==========================================================================
export const CursorArrow: React.FC<{ x: number; y: number; scale?: number; opacity?: number }> = ({ x, y, scale = 1, opacity = 1 }) => (
  <svg
    width={80}
    height={96}
    viewBox="0 0 72 86"
    style={{ position: "absolute", left: x - 8, top: y - 6, opacity, transform: `scale(${scale})`, transformOrigin: "8px 6px", zIndex: 40, overflow: "visible" }}
  >
    <path d="M8 6 L8 68 L24 53 L37 80 L50 74 L37 47 L60 47 Z" fill="#FFFFFF" stroke={K.ink} strokeWidth={6.5} strokeLinejoin="round" />
  </svg>
);

// ==========================================================================
// 条码
// ==========================================================================
export const BarCode: React.FC<{ seed?: number; height?: number; color?: string }> = ({ seed = 1, height = 24, color = K.ink }) => {
  const r = rng(seed);
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 3, height }}>
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} style={{ width: 3.5, height: Math.round(height * (0.45 + r() * 0.55)), background: color }} />
      ))}
    </span>
  );
};

// ==========================================================================
// 等级证（MEDIUM / LOW）—— 新粗野主义工牌
// ==========================================================================
export const Ticket: React.FC<{ level: "MEDIUM" | "LOW"; width?: number; style?: React.CSSProperties }> = ({ level, width = 640, style }) => {
  const low = level === "LOW";
  const accent = low ? K.red : K.blue;
  const h = width * 0.66;
  return (
    <div
      style={{
        width,
        height: h,
        boxSizing: "border-box",
        background: K.white,
        border: `7px solid ${K.ink}`,
        boxShadow: sh(16),
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          height: width * 0.1,
          background: K.ink,
          color: K.paper,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `0 ${width * 0.04}px`,
          fontFamily: F.mono,
          fontWeight: 700,
          fontSize: width * 0.033,
          letterSpacing: 2.5,
        }}
      >
        <span>INTEGRITY LEVEL · 等级证</span>
        <span>NO. 001</span>
      </div>
      {/* 右侧色条 */}
      <div style={{ position: "absolute", right: 0, top: width * 0.1, bottom: 0, width: width * 0.055, background: accent, borderLeft: `5px solid ${K.ink}` }} />
      <div style={{ height: h - width * 0.1, boxSizing: "border-box", padding: `${width * 0.04}px ${width * 0.095}px ${width * 0.045}px ${width * 0.05}px`, display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: width * (low ? 0.2 : 0.162), lineHeight: 1.0, letterSpacing: -width * 0.004, color: accent }}>{low ? "LOW" : "MEDIUM"}</div>
        <div style={{ marginTop: width * 0.018, fontFamily: F.ui, fontWeight: 900, fontSize: width * 0.06, color: K.ink, letterSpacing: 1 }}>{low ? "低 · 被降级" : "中等 · 正常"}</div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: width * 0.04, color: K.ink }}>{low ? "S-1-16-4096" : "S-1-16-8192"}</span>
          <span style={{ display: "inline-flex", alignItems: "flex-end", gap: width * 0.022 }}>
            <BarCode seed={low ? 7 : 3} height={width * 0.058} />
            <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: width * 0.094, lineHeight: 0.92, color: accent }}>{low ? "4096" : "8192"}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

// ==========================================================================
// 应用图标：DeepSeek 鲸鱼 + 标签条
// ==========================================================================
export const AppTile: React.FC<{ size?: number; style?: React.CSSProperties; label?: string | null; shadow?: number }> = ({ size = 360, style, label = "DeepSeek Harness.exe", shadow = 16 }) => (
  <div style={{ width: size, ...style }}>
    <div
      style={{
        width: size,
        height: size,
        background: K.white,
        border: `7px solid ${K.ink}`,
        boxShadow: shadow > 0 ? sh(shadow) : "none",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon file="deepseek-blue.svg" size={size * 0.6} />
    </div>
    {label ? (
      <div
        style={{
          marginTop: size * 0.045,
          border: `5px solid ${K.ink}`,
          background: K.ink,
          color: K.paper,
          textAlign: "center",
          fontFamily: F.mono,
          fontWeight: 700,
          fontSize: size * 0.064,
          padding: `${size * 0.018}px 0 ${size * 0.024}px`,
          letterSpacing: 0.5,
          whiteSpace: "nowrap",
          boxShadow: shadow > 0 ? sh(10) : "none",
        }}
      >
        {label}
      </div>
    ) : null}
  </div>
);

// ==========================================================================
// 顶部状态条 + 字幕 + 五段进度 + 转场遮罩（全局帧）
// ==========================================================================
const CAP_RE = /(DeepSeek Harness|Everyone|workspace|安装目录|完整性级别|三步|exit 3|exit 0|8192|4096|Medium|Low|重启|GPU)/g;

const CAP_STYLE = (tok: string): { bg: string; fg: string } => {
  const t = tok.toLowerCase();
  if (t === "deepseek harness") return { bg: K.blue, fg: K.white };
  if (t === "exit 3" || t === "low" || t === "4096") return { bg: K.red, fg: K.white };
  if (t === "exit 0") return { bg: K.mint, fg: K.ink };
  if (t === "8192" || t === "medium" || t === "gpu") return { bg: K.blue, fg: K.white };
  return { bg: K.yellow, fg: K.ink };
};

const caption = (text: string) => {
  const parts = text.split(CAP_RE);
  return parts.map((p, i) => {
    if (i % 2 === 0) return <span key={i}>{p}</span>;
    const s = CAP_STYLE(p);
    return (
      <span key={i} style={{ background: s.bg, color: s.fg, padding: "1px 9px 3px", margin: "0 3px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
        {p}
      </span>
    );
  });
};

const WIPE_COLORS = [K.ink, K.blue, K.red, K.yellow, K.mint, K.ink];
const WIPE_SLATS = 6;
const SLAT_W = W / WIPE_SLATS;

/** 六条硬边竖条自上而下刷过，切点恰好被完全盖住 */
const Wipe: React.FC<{ g: number }> = ({ g }) => {
  let active = -1;
  for (const b of WIPE_AT) {
    if (g >= b - 10 && g <= b + 10) active = b;
  }
  if (active < 0) return null;
  const b = active;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 80 }}>
      {Array.from({ length: WIPE_SLATS }, (_, i) => {
        const inStart = b - 9 + i * 0.55;
        const pIn = ramp(g, inStart, 4.6, Easing.out(Easing.cubic));
        const outStart = b + 1 + i * 0.55;
        const pOut = ramp(g, outStart, 4.8, Easing.in(Easing.cubic));
        const y = -H + pIn * H + pOut * H;
        if (pIn <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: i * SLAT_W, top: 0, width: SLAT_W + 1, height: H, background: WIPE_COLORS[i], transform: `translateY(${y}px)`, borderRight: i < WIPE_SLATS - 1 ? `5px solid ${K.ink}` : undefined, boxSizing: "border-box" }} />;
      })}
    </AbsoluteFill>
  );
};

export const GlobalOverlay: React.FC = () => {
  const g = useCurrentFrame();
  const sc = SCENES.find((s) => g >= s.start && g < s.end) ?? SCENES[SCENES.length - 1];

  let active: (typeof VO_TIMED)[number] | undefined;
  for (const v of VO_TIMED) if (g >= v.start - 2 && g <= v.end + 7) active = v;
  let capOpacity = 1;
  let capY = 0;
  if (active) {
    capOpacity = Math.min(ramp(g, active.start - 2, 4), 1 - ramp(g, active.end + 1, 6));
    capY = (1 - ramp(g, active.start - 2, 5)) * 18;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* ---------- 顶部墨条 ---------- */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 64, background: K.ink, display: "flex", alignItems: "center" }}>
        <div style={{ height: 64, background: K.yellow, display: "flex", alignItems: "center", gap: 12, padding: "0 26px 0 22px", flexShrink: 0 }}>
          <span style={{ fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: K.ink, lineHeight: 1 }}>{sc.no}</span>
          <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 22, color: K.ink, opacity: 0.6, lineHeight: 1 }}>/ 05</span>
          <span style={{ width: 3, height: 26, background: K.ink, margin: "0 6px" }} />
          <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 31, color: K.ink, letterSpacing: 1, lineHeight: 1.2 }}>{sc.label}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 30, gap: 18 }}>
          <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: K.paper }}>DEEPSEEK HARNESS</span>
          <span style={{ width: 10, height: 10, background: K.red }} />
          <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: hexA(K.paper, 0.62) }}>WINDOWS INTEGRITY LEVEL · 45s</span>
        </div>
      </div>
      {/* 五段进度 */}
      <div style={{ position: "absolute", left: 0, top: 64, width: W, height: 10, display: "flex", gap: 5, background: K.ink, padding: "0 0 0 0", boxSizing: "content-box" }}>
        {SCENES.map((s) => {
          const p = Math.min(1, Math.max(0, (g - s.start) / (s.end - s.start)));
          return (
            <div key={s.id} style={{ flex: s.end - s.start, background: hexA(K.paper, 0.24), position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: K.yellow }} />
            </div>
          );
        })}
      </div>

      {/* ---------- 字幕 ---------- */}
      {active ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", opacity: capOpacity, transform: `translateY(${capY}px)` }}>
          <div
            style={{
              maxWidth: 1720,
              boxSizing: "border-box",
              padding: "13px 34px 15px",
              background: K.paper,
              border: `5px solid ${K.ink}`,
              boxShadow: sh(8),
              fontFamily: F.ui,
              fontSize: 41,
              fontWeight: 900,
              lineHeight: 1.32,
              letterSpacing: 0.6,
              color: K.ink,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            {caption(active.text)}
          </div>
        </div>
      ) : null}

      <Wipe g={g} />
    </AbsoluteFill>
  );
};

/** 两位补零导出（场景里常用） */
export const no2 = (n: number) => pad2(n);

/** 舞台安全容器：整幅 1920×1080，可整体加抖动位移 */
export const Stage: React.FC<{ children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties }> = ({ children, dx = 0, dy = 0, style }) => (
  <AbsoluteFill style={{ width: W, height: H, transform: `translate(${dx}px, ${dy}px)`, ...style }}>{children}</AbsoluteFill>
);
