import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { P, PF, dither, shadow } from "./tokens";

// ==========================================================================
// 亮色像素科技风组件库（多期共用）
//
// 与 shared/b3b 的区别不在配色，在于**动效语法**：
//   b3b 用 p(frame, start) 做缓动插值；
//   px  用 st(frame, start) 直接跳帧 —— 老游戏是逐帧的，插值会立刻"现代"起来。
// 所有组件都不做模糊阴影、不做圆角、不做半透明灰（灰用棋盘格）。
// ==========================================================================

export interface Cue {
  text: string;
  start: number;
  end: number;
}

const CueCtx = createContext<Record<string, Cue[]>>({});

export const CueProvider: React.FC<{ cues: Record<string, Cue[]>; children: React.ReactNode }> = ({
  cues,
  children,
}) => <CueCtx.Provider value={cues}>{children}</CueCtx.Provider>;

export const useCues = (id: string) => {
  const all = useContext(CueCtx);
  const list = all[id] ?? [];
  const starts = list.map((c) => c.start);
  const at = (i: number) => starts[Math.min(i, Math.max(0, starts.length - 1))] ?? 0;
  return { list, starts, at };
};

/** 步进：到点就是 1，没有中间态 */
export const st = (frame: number, start: number) => (frame >= start ? 1 : 0);

/** 按 n 档量化进度：用于横条一段一段长出来 */
export const stair = (frame: number, start: number, dur: number, n: number) => {
  if (frame < start) return 0;
  const k = Math.min(n, Math.floor(((frame - start) / Math.max(1, dur)) * n) + 1);
  return k / n;
};

/** 入场的小跳：出现后 3 帧内从 +4px 归位，像贴纸拍上去 */
export const kick = (frame: number, start: number) => {
  const d = frame - start;
  if (d < 0) return 4;
  if (d >= 3) return 0;
  return 4 - d;
};

// ==================== 舞台 ====================

/** 方格纸底：8px 网格 + 四角定位角标 + 左上角门牌 */
export const Paper: React.FC<{ label?: string; accent?: string; children: React.ReactNode }> = ({
  label,
  accent = P.cyan,
  children,
}) => (
  <AbsoluteFill style={{ backgroundColor: P.paper }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(to right, ${P.grid} 1px, transparent 1px), linear-gradient(to bottom, ${P.grid} 1px, transparent 1px)`,
        backgroundSize: "8px 8px",
      }}
    />
    {/* 每 80px 一条稍重的线，像坐标纸的大格 */}
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(to right, rgba(18,32,43,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,32,43,0.055) 1px, transparent 1px)`,
        backgroundSize: "80px 80px",
      }}
    />
    {label ? (
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 52,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: PF.mono,
          fontSize: 17,
          letterSpacing: 2,
          color: P.sub,
        }}
      >
        <span style={{ width: 10, height: 10, background: accent, display: "inline-block" }} />
        <span>{label}</span>
      </div>
    ) : null}
    {[
      [24, 24],
      [1888, 24],
      [24, 1048],
      [1888, 1048],
    ].map(([x, y], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 8,
          height: 8,
          background: P.line,
        }}
      />
    ))}
    {children}
  </AbsoluteFill>
);

// ==================== 方框与色块 ====================

/** 白面板：2px 描边 + 4px 实心投影 + 四角像素角标 */
export const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  color?: string;
  fill?: string;
  dashed?: boolean;
  corners?: boolean;
  shadowOn?: boolean;
}> = ({ x, y, w, h, delay = 0, color = P.line, fill = P.panel, dashed = false, corners = true, shadowOn = true }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + (on ? 0 : 4),
        width: w,
        height: h,
        background: fill,
        border: `2px ${dashed ? "dashed" : "solid"} ${color}`,
        boxShadow: shadowOn ? shadow() : undefined,
        opacity: on,
      }}
    >
      {corners
        ? [
            [0, 0],
            [w - 8, 0],
            [0, h - 8],
            [w - 8, h - 8],
          ].map(([dx, dy], i) => (
            <span key={i} style={{ position: "absolute", left: dx, top: dy, width: 8, height: 8, background: color }} />
          ))
        : null}
    </div>
  );
};

/** 实心块：像贴上去的色标，用来压标题、标节拍 */
export const Solid: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  delay?: number;
  text?: string;
  textColor?: string;
  size?: number;
  mono?: boolean;
  weight?: number;
}> = ({ x, y, w, h, color, delay = 0, text, textColor = "#FFFFFF", size = 18, mono = true, weight = 700 }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + kick(f, delay),
        width: w,
        height: h,
        background: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: mono ? PF.mono : PF.cn,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: mono ? 1.5 : 0.5,
        color: textColor,
        opacity: on,
      }}
    >
      {text}
    </div>
  );
};

/** 描边小标签：01 / H / S 这类编号 */
export const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  delay?: number;
  solid?: boolean;
  size?: number;
  pad?: number;
}> = ({ x, y, text, color = P.cyan, delay = 0, solid = false, size = 16, pad = 8 }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: `3px ${pad}px`,
        background: solid ? color : "transparent",
        border: `2px solid ${color}`,
        fontFamily: PF.mono,
        fontSize: size,
        letterSpacing: 1.2,
        color: solid ? "#FFFFFF" : color,
        whiteSpace: "nowrap",
        opacity: on,
      }}
    >
      {text}
    </div>
  );
};

// ==================== 文字 ====================

/** 打字机：逐字出现，末尾挂一个闪烁方块光标。用 visibility 占位，避免换行跳动 */
export const Type: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  color?: string;
  delay?: number;
  cps?: number;
  mono?: boolean;
  weight?: number;
  cursor?: boolean;
  width?: number;
  lineHeight?: number;
  spacing?: number;
  shadowText?: string;
}> = ({
  x,
  y,
  text,
  size = 24,
  color = P.ink,
  delay = 0,
  cps = 0.9,
  mono = false,
  weight = 400,
  cursor = false,
  width,
  lineHeight = 1.6,
  spacing = 0,
  shadowText,
}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - delay) * cps));
  const shown = text.slice(0, n);
  const rest = text.slice(n);
  const done = n >= text.length;
  const blink = Math.floor(f / 8) % 2 === 0;
  // 打完之后再闪 20 帧就收起来：90px 标题后面挂个大方块太抢眼
  const showCursor = cursor && (!done || f < delay + text.length / cps + 20);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        fontFamily: mono ? PF.mono : PF.cn,
        fontSize: size,
        fontWeight: weight,
        lineHeight,
        letterSpacing: spacing,
        color,
        whiteSpace: width ? "normal" : "pre",
        textShadow: shadowText,
        opacity: st(f, delay),
      }}
    >
      {shown}
      {showCursor && (!done || blink) ? (
        <span
          style={{
            display: "inline-block",
            width: size * 0.36,
            height: size * 0.86,
            marginLeft: 4,
            background: color,
            verticalAlign: "-0.08em",
          }}
        />
      ) : null}
      <span style={{ visibility: "hidden" }}>{rest}</span>
    </div>
  );
};

/** 小节标题：色块编号 + 标题 + 一条 2px 底线 */
export const Head: React.FC<{
  x: number;
  y: number;
  no?: string;
  text: string;
  color?: string;
  delay?: number;
  size?: number;
  rule?: number;
}> = ({ x, y, no, text, color = P.ink, delay = 0, size = 26, rule = 0 }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  return (
    <>
      {no ? <Solid x={x} y={y + 4} w={44} h={size + 8} color={color} text={no} delay={delay} size={size * 0.62} /> : null}
      <div
        style={{
          position: "absolute",
          left: x + (no ? 58 : 0),
          top: y,
          fontFamily: PF.cn,
          fontSize: size,
          fontWeight: 700,
          letterSpacing: 0.6,
          color,
          whiteSpace: "nowrap",
          opacity: on,
        }}
      >
        {text}
      </div>
      {rule ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y + size + 16,
            width: rule * on,
            height: 2,
            background: color,
          }}
        />
      ) : null}
    </>
  );
};

// ==================== 时间线（全片主角 A） ====================

export interface Seg {
  /** 宽度占整条轨的比例 */
  f: number;
  label?: string;
  color: string;
  /** main 主程序 / isr 中断服务 / wait 等待 */
  kind?: "main" | "isr" | "wait" | "none";
}

/** 一条时间轨：段块从左上往右下排，块与块共用 2px 边 */
export const Track: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  segs: Seg[];
  offset?: number;
  delay?: number;
  stagger?: number;
  size?: number;
  /** 块下方是否画刻度线 */
  ticks?: boolean;
}> = ({ x, y, w, h = 56, segs, offset = 0, delay = 0, stagger = 6, size = 18, ticks = false }) => {
  const f = useCurrentFrame();
  let acc = offset;
  return (
    <>
      {segs.map((s, i) => {
        const left = x + acc * w;
        const bw = s.f * w;
        acc += s.f;
        const on = st(f, delay + i * stagger);
        const kind = s.kind ?? "main";
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left,
                top: y,
                width: bw,
                height: h,
                background: kind === "isr" ? `${s.color}1F` : kind === "none" ? "transparent" : P.panel,
                border: `2px solid ${kind === "none" ? P.line : s.color}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: PF.mono,
                fontSize: size,
                letterSpacing: 1,
                color: s.color,
                whiteSpace: "nowrap",
                opacity: on,
                overflow: "hidden",
                ...(kind === "wait" ? dither("rgba(18,32,43,0.16)", 4) : {}),
              }}
            >
              {s.label}
            </div>
            {ticks ? (
              <div
                style={{
                  position: "absolute",
                  left,
                  top: y + h,
                  width: 2,
                  height: 8,
                  background: P.line,
                  opacity: on,
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** 电平脉冲：一根 2px 的线从低跳高，再跳回低 */
export const Pulse: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  to: number;
  color?: string;
  delay?: number;
  label?: string;
  /** 从脉冲两端往下拉的虚线（对准时间轨） */
  drop?: number;
}> = ({ x, y, w, h, from, to, color = P.magenta, delay = 0, label, drop = 0 }) => {
  const f = useCurrentFrame();
  const on = st(f, delay);
  const x1 = x + w * from;
  const x2 = x + w * to;
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y + h, width: w, height: 2, background: P.line, opacity: on }} />
      <div style={{ position: "absolute", left: x1, top: y, width: x2 - x1, height: 3, background: color, opacity: on }} />
      <div style={{ position: "absolute", left: x1 - 1, top: y, width: 2, height: h, background: color, opacity: on }} />
      <div style={{ position: "absolute", left: x2 - 1, top: y, width: 2, height: h, background: color, opacity: on }} />
      {drop ? (
        <>
          <div
            style={{
              position: "absolute",
              left: x1 - 1,
              top: y + h,
              width: 2,
              height: drop,
              background: `repeating-linear-gradient(180deg, ${color} 0 5px, transparent 5px 10px)`,
              opacity: on,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: x2 - 1,
              top: y + h,
              width: 2,
              height: drop,
              background: `repeating-linear-gradient(180deg, ${color} 0 5px, transparent 5px 10px)`,
              opacity: on,
            }}
          />
        </>
      ) : null}
      {label ? (
        <div
          style={{
            position: "absolute",
            left: x1,
            top: y - 30,
            fontFamily: PF.mono,
            fontSize: 15,
            letterSpacing: 1.2,
            color,
            whiteSpace: "nowrap",
            opacity: on,
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
};

// ==================== 屏蔽字（全片主角 B） ====================

/** 一排比特格：1 = 实心（屏蔽），0 = 空心（允许），未讲到的用棋盘格 */
export const BitRow: React.FC<{
  x: number;
  y: number;
  bits: string;
  labels?: string[];
  delay?: number;
  stagger?: number;
  color?: string;
  caseW?: number;
  caseH?: number;
  gap?: number;
  value?: string;
  size?: number;
}> = ({
  x,
  y,
  bits,
  labels,
  delay = 0,
  stagger = 5,
  color = P.amber,
  caseW = 72,
  caseH = 80,
  gap = 8,
  value,
  size = 30,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {bits.split("").map((b, i) => {
        const on = st(f, delay + i * stagger);
        const one = b === "1";
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x + i * (caseW + gap),
                top: y,
                width: caseW,
                height: caseH,
                boxSizing: "border-box",
                border: `2px solid ${on ? (one ? color : P.line) : P.line2}`,
                background: !on ? undefined : one ? color : P.panel,
                ...(on ? {} : dither("rgba(18,32,43,0.10)", 4)),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: PF.mono,
                fontSize: size,
                fontWeight: 700,
                color: one ? "#FFFFFF" : P.sub,
              }}
            >
              {on ? b : ""}
            </div>
            {labels?.[i] ? (
              <div
                style={{
                  position: "absolute",
                  left: x + i * (caseW + gap),
                  top: y + caseH + 8,
                  width: caseW,
                  textAlign: "center",
                  fontFamily: PF.mono,
                  fontSize: 16,
                  color: P.sub,
                  opacity: on,
                }}
              >
                {labels[i]}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {value ? (
        <div
          style={{
            position: "absolute",
            left: x + bits.length * (caseW + gap) + 18,
            top: y + caseH / 2 - 20,
            fontFamily: PF.mono,
            fontSize: 34,
            fontWeight: 700,
            color,
            whiteSpace: "nowrap",
            opacity: st(f, delay + bits.length * stagger),
          }}
        >
          {value}
        </div>
      ) : null}
    </>
  );
};

// ==================== 像素精灵 ====================

/** 8×8 像素图：map 用字符画，palette 把字符映射到颜色（"." 透明） */
export const Sprite: React.FC<{
  x: number;
  y: number;
  px?: number;
  map: string[];
  palette: Record<string, string>;
  delay?: number;
  blink?: boolean;
}> = ({ x, y, px = 6, map, palette, delay = 0, blink = false }) => {
  const f = useCurrentFrame();
  if (!st(f, delay)) return null;
  const frameOn = !blink || Math.floor(f / 10) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {map.map((row, r) =>
        row.split("").map((ch, c) => {
          const col = palette[ch];
          if (!col) return null;
          return (
            <span
              key={`${r}-${c}`}
              style={{
                position: "absolute",
                left: c * px,
                top: r * px,
                width: px,
                height: px,
                background: col,
                opacity: frameOn ? 1 : 0.25,
              }}
            />
          );
        }),
      )}
    </div>
  );
};

// ==================== 字幕 ====================

/** 底部字幕条：白底 + 2px 边 + 左侧色块，像老式状态栏 */
export const Subs: React.FC<{ sceneId: string; color?: string; right?: number }> = ({ sceneId, color = P.cyan, right = 96 }) => {
  const f = useCurrentFrame();
  const all = useContext(CueCtx);
  const list = all[sceneId] ?? [];
  if (!list.length) return null;
  const cur = list.find((c) => f >= c.start && f < c.end);
  if (!cur) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right,
        bottom: 40,
        height: 62,
        display: "flex",
        alignItems: "center",
        background: P.panel,
        border: `2px solid ${P.line}`,
        boxShadow: shadow("rgba(18,32,43,0.07)", 3),
      }}
    >
      <span style={{ width: 10, height: 58, background: color, display: "inline-block" }} />
      <span
        style={{
          flex: 1,
          textAlign: "center",
          paddingLeft: 22,
          fontFamily: PF.cn,
          fontSize: 25,
          letterSpacing: 0.4,
          color: P.ink2,
          whiteSpace: "nowrap",
        }}
      >
        {cur.text}
      </span>
    </div>
  );
};
