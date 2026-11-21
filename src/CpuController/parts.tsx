import React from "react";
import { useCurrentFrame } from "remotion";
import { F, T } from "../shared/b3b/tokens";
import { p } from "../shared/b3b/ui";

// ==========================================================================
// 这一期专用零件。跨期共用件在 src/shared/b3b/。
//
// 全片的核心符号是 BeatTable —— 一拍一行：节拍 | RTL | 控制信号。
// 这张表就是"开关表"的字面形态，也是手写题的答案形态：
//   s04 取指六拍、s05 执行五拍、s09 十一拍与微指令一一对应，画的都是它。
//
// 颜色语义（全片不改）：
//   蓝   PC / 指令 / 地址
//   绿   控制信号 / 总线
//   黄   时序 / 节拍
//   橙   内存 / 执行段
//   紫   微程序 / 控制存储器
//   红   代价（慢、拥挤、改不了）
// ==========================================================================

/** 段首小标题 */
export const Head: React.FC<{ x: number; y: number; text: string; color?: string; delay?: number; size?: number }> = ({
  x,
  y,
  text,
  color = T.sub,
  delay = 0,
  size = 18,
}) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 18);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        alignItems: "center",
        gap: 12,
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: 2,
        color,
        opacity: v * 0.95,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 22 * v, height: 1, background: color, display: "inline-block" }} />
      <span>{text}</span>
    </div>
  );
};

/** 指令 / 寄存器名小标签 */
export const Tok: React.FC<{
  x: number;
  y: number;
  text: string;
  color?: string;
  delay?: number;
  size?: number;
  dim?: boolean;
  dashed?: boolean;
}> = ({ x, y, text, color = T.ink2, delay = 0, size = 22, dim = false, dashed = false }) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: "5px 12px",
        borderRadius: 6,
        border: `1px ${dashed ? "dashed" : "solid"} ${dim ? T.line : `${color}66`}`,
        background: dim ? "transparent" : `${color}10`,
        fontFamily: F.mono,
        fontSize: size,
        color: dim ? T.faint : color,
        opacity: v,
        whiteSpace: "nowrap",
        transform: `scale(${0.92 + 0.08 * v})`,
      }}
    >
      {text}
    </div>
  );
};

// ==================== 节拍表（全片主角） ====================

export interface Beat {
  beat: string;
  rtl: string;
  sigs: string[];
  note?: string;
  color?: string;
}

/**
 * 一拍一行。每行按 lights[i] 帧亮起，最后亮的那一行是"当前拍"，
 * 左边一道竖条 + 底色把它拎出来 —— 讲到第几拍，眼睛就落在第几拍。
 */
export const BeatTable: React.FC<{
  x: number;
  y: number;
  w?: number;
  rows: Beat[];
  /** 每行的起点帧（相对当前场景）；不传则 delay + i*stagger 依次出场 */
  lights?: number[];
  delay?: number;
  stagger?: number;
  rowH?: number;
  size?: number;
  /** 表头文字 */
  cols?: [string, string, string, string];
}> = ({
  x,
  y,
  w = 1620,
  rows,
  lights,
  delay = 0,
  stagger = 10,
  rowH = 78,
  size = 25,
  cols = ["拍", "功能（RTL）", "控制信号", "怎么理解"],
}) => {
  const frame = useCurrentFrame();
  const cw = [78, 470, 500, w - 78 - 470 - 500];
  const xs = [0, cw[0], cw[0] + cw[1], cw[0] + cw[1] + cw[2]];
  const lit = rows.map((_, i) => frame >= (lights ? lights[Math.min(i, lights.length - 1)] : delay + i * stagger));
  const active = lit.lastIndexOf(true);

  return (
    <>
      {cols.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + xs[i] + (i === 0 ? 14 : 0),
            top: y,
            width: cw[i],
            fontFamily: F.mono,
            fontSize: 16,
            letterSpacing: 1.6,
            color: T.faint,
            opacity: p(frame, delay - 12, 14),
          }}
        >
          {c}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y + 32,
          width: w * p(frame, delay - 10, 22),
          height: 1,
          background: T.line,
        }}
      />

      {rows.map((r, i) => {
        const on = lit[i];
        const isActive = i === active;
        const v = p(frame, (lights ? lights[Math.min(i, lights.length - 1)] : delay + i * stagger) - 6, 14);
        const c = r.color ?? (i < 6 ? T.blue : T.orange);
        return (
          <React.Fragment key={i}>
            {isActive ? (
              <div
                style={{
                  position: "absolute",
                  left: x - 18,
                  top: y + 44 + i * rowH,
                  width: w + 36,
                  height: rowH - 4,
                  borderRadius: 8,
                  background: `${c}12`,
                  border: `1px solid ${c}33`,
                  opacity: p(frame, (lights?.[i] ?? 0) - 4, 16),
                }}
              />
            ) : null}
            <div
              style={{
                position: "absolute",
                left: x,
                top: y + 44 + i * rowH,
                width: w,
                height: rowH - 4,
                display: "flex",
                alignItems: "center",
                // 未讲到的行留一层幽灵：表格骨架先在场，讲到哪行哪行才立起来
                opacity: on ? 1 : 0.13,
                transform: on ? `translateX(${(1 - v) * 10}px)` : "none",
              }}
            >
              <div style={{ width: cw[0], paddingLeft: 14, fontFamily: F.mono, fontSize: 19, color: `${c}CC`, letterSpacing: 1 }}>
                {r.beat}
              </div>
              <div
                style={{
                  width: cw[1],
                  fontFamily: F.mono,
                  fontSize: size,
                  color: T.ink,
                  whiteSpace: "nowrap",
                  letterSpacing: 0.4,
                }}
              >
                {r.rtl}
              </div>
              <div style={{ width: cw[2], display: "flex", gap: 7, flexWrap: "wrap", alignItems: "center" }}>
                {r.sigs.map((s) => (
                  <span
                    key={s}
                    style={{
                      padding: "3px 8px",
                      borderRadius: 4,
                      border: `1px solid ${T.green}55`,
                      background: `${T.green}10`,
                      fontFamily: F.mono,
                      fontSize: 16,
                      color: T.green,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
              <div
                style={{
                  width: cw[3],
                  paddingRight: 12,
                  fontFamily: F.cn,
                  fontSize: 16,
                  lineHeight: 1.4,
                  color: T.sub,
                  letterSpacing: 0.3,
                }}
              >
                {r.note}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ==================== 方框 / 连线 ====================

/** 两位十六进制（tsconfig 的 lib 是 es2015，没有 padStart） */
const hex2 = (n: number) => {
  const s = Math.round(n).toString(16).toUpperCase();
  return s.length < 2 ? `0${s}` : s;
};

/** 寄存器或部件的方框。on 是"此刻被点亮"的程度 0..1 */
export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  color?: string;
  delay?: number;
  on?: number;
  dashed?: boolean;
  size?: number;
  subSize?: number;
  mono?: boolean;
}> = ({
  x,
  y,
  w,
  h,
  label,
  sub,
  color = T.ink2,
  delay = 0,
  on = 0,
  dashed = false,
  size = 24,
  subSize = 15,
  mono = true,
}) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 18);
  const glow = Math.max(0, Math.min(1, on));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 9,
        border: `${dashed ? 1.5 : 1 + glow * 0.6}px ${dashed ? "dashed" : "solid"} ${
          glow > 0.05 ? color : dashed ? T.line : `${T.line}`
        }`,
        background: glow > 0.02 ? `${color}${hex2(10 + glow * 20)}` : "rgba(255,255,255,0.018)",
        boxShadow: glow > 0.05 ? `0 0 ${24 * glow}px ${color}22` : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        opacity: v,
        transform: `scale(${0.95 + 0.05 * v})`,
      }}
    >
      <span style={{ fontFamily: mono ? F.mono : F.cn, fontSize: size, color: glow > 0.05 ? color : T.ink2, letterSpacing: 0.6 }}>
        {label}
      </span>
      {sub ? <span style={{ fontFamily: F.cn, fontSize: subSize, color: T.faint, letterSpacing: 0.4 }}>{sub}</span> : null}
    </div>
  );
};

/** 竖线：从上往下长出来 */
export const VLine: React.FC<{ x: number; y: number; h: number; color?: string; delay?: number; dashed?: boolean; w?: number }> = ({
  x,
  y,
  h,
  color = T.line,
  delay = 0,
  dashed = false,
  w = 1,
}) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 18);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: dashed
          ? `repeating-linear-gradient(180deg, ${color} 0 6px, transparent 6px 12px)`
          : color,
        transform: `scaleY(${v})`,
        transformOrigin: "top center",
        opacity: dashed ? 0.8 : 1,
      }}
    />
  );
};

/**
 * 组合逻辑网络：一片焊死的门电路。
 * 线段由固定种子生成（不随帧变化），整片按 delay 淡入，
 * 讲硬布线时它要看起来"密、乱、改不动"。
 */
export const Lattice: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  delay?: number;
  /** 线段数量 */
  n?: number;
}> = ({ x, y, w, h, color = T.faint, delay = 0, n = 46 }) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 26);
  const rnd = (i: number) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const segs = Array.from({ length: n }, (_, i) => {
    const ax = rnd(i * 3.1) * w;
    const ay = rnd(i * 7.7) * h;
    const horiz = rnd(i * 11.3) > 0.5;
    const len = 24 + rnd(i * 5.5) * 90;
    return { ax, ay, horiz, len };
  });

  return (
    <svg style={{ position: "absolute", left: x, top: y, opacity: v * 0.55 }} width={w} height={h}>
      {segs.map((s, i) => (
        <line
          key={i}
          x1={s.ax}
          y1={s.ay}
          x2={s.horiz ? Math.min(w, s.ax + s.len) : s.ax}
          y2={s.horiz ? s.ay : Math.min(h, s.ay + s.len)}
          stroke={color}
          strokeWidth={1.2}
        />
      ))}
      {segs.slice(0, 16).map((s, i) => (
        <circle key={`c${i}`} cx={s.ax} cy={s.ay} r={2.1} fill={color} />
      ))}
    </svg>
  );
};

/** 一排"信号束"：从方框右边射出去的小箭头，表示微命令走线 */
export const SignalFan: React.FC<{
  x: number;
  y: number;
  count?: number;
  gap?: number;
  len?: number;
  color?: string;
  delay?: number;
  labels?: string[];
}> = ({ x, y, count = 5, gap = 26, len = 54, color = T.green, delay = 0, labels }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const v = p(frame, delay + i * 5, 16);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: y + i * gap,
                width: len * v,
                height: 1.5,
                background: color,
                opacity: 0.75,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x + len - 1,
                top: y + i * gap - 3.5,
                width: 0,
                height: 0,
                borderTop: "4px solid transparent",
                borderBottom: "4px solid transparent",
                borderLeft: `7px solid ${color}`,
                opacity: v * 0.85,
              }}
            />
            {labels?.[i] ? (
              <div
                style={{
                  position: "absolute",
                  left: x + len + 10,
                  top: y + i * gap - 9,
                  fontFamily: F.mono,
                  fontSize: 15,
                  color: `${color}CC`,
                  opacity: v,
                  whiteSpace: "nowrap",
                }}
              >
                {labels[i]}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ==================== 比特分组（编码方式） ====================

export interface BitGroup {
  bits: string;
  name: string;
  sub?: string;
  color: string;
}

/** 微命令字段：一位一格，可分组上色，组下方挂字段名 */
export const BitStrip: React.FC<{
  x: number;
  y: number;
  groups: BitGroup[];
  cw?: number;
  ch?: number;
  gap?: number;
  delay?: number;
  stagger?: number;
  /** 组内某几位高亮（下标按全局位序算） */
  hot?: number[];
  hotColor?: string;
  size?: number;
}> = ({ x, y, groups, cw = 40, ch = 48, gap = 4, delay = 0, stagger = 1.4, hot = [], hotColor, size = 20 }) => {
  const frame = useCurrentFrame();
  let idx = 0;
  return (
    <>
      {groups.map((g, gi) => {
        const start = idx;
        const bits = g.bits.split("");
        idx += bits.length;
        return (
          <React.Fragment key={gi}>
            {bits.map((b, i) => {
              const gi2 = start + i;
              const isHot = hot.indexOf(gi2) >= 0;
              const v = p(frame, delay + gi2 * stagger, 12);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x + gi2 * (cw + gap),
                    top: y,
                    width: cw,
                    height: ch,
                    borderRadius: 5,
                    border: `1.5px solid ${isHot ? (hotColor ?? g.color) : `${g.color}77`}`,
                    background: isHot ? `${hotColor ?? g.color}26` : `${g.color}0E`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: size,
                    color: isHot ? (hotColor ?? g.color) : g.color,
                    opacity: v,
                  }}
                >
                  {b}
                </div>
              );
            })}
            {/* 组名挂在第一位下面 */}
            <div
              style={{
                position: "absolute",
                left: x + start * (cw + gap),
                top: y + ch + 9,
                width: bits.length * (cw + gap) - gap,
                textAlign: "center",
                fontFamily: F.mono,
                fontSize: 15,
                letterSpacing: 1,
                color: `${g.color}CC`,
                opacity: p(frame, delay + start * stagger + 6, 14),
              }}
            >
              {g.name}
            </div>
            {g.sub ? (
              <div
                style={{
                  position: "absolute",
                  left: x + start * (cw + gap),
                  top: y + ch + 32,
                  width: bits.length * (cw + gap) - gap,
                  textAlign: "center",
                  fontFamily: F.cn,
                  fontSize: 14,
                  color: T.faint,
                  opacity: p(frame, delay + start * stagger + 10, 14),
                }}
              >
                {g.sub}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ==================== 对比表 ====================

export const VsRow: React.FC<{
  x: number;
  y: number;
  w: number;
  k: string;
  a: string;
  b: string;
  /** 谁更好：0 左 / 1 右 / null 都不是 */
  win?: 0 | 1 | null;
  delay?: number;
  size?: number;
}> = ({ x, y, w, k, a, b, win = null, delay = 0, size = 21 }) => {
  const frame = useCurrentFrame();
  const v = p(frame, delay, 16);
  const cell = (t: string, side: 0 | 1, left: number, width: number) => (
    <div
      style={{
        position: "absolute",
        left,
        top: 0,
        width,
        height: 60,
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontFamily: F.cn,
        fontSize: size,
        color: win === side ? T.green : T.ink2,
        letterSpacing: 0.3,
      }}
    >
      <span>{t}</span>
      {win === side ? (
        <span style={{ width: 8, height: 8, borderRadius: 999, background: T.green, opacity: 0.9 }} />
      ) : null}
    </div>
  );
  const kw = 230;
  const rest = (w - kw) / 2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 60, opacity: v }}>
      <div style={{ position: "absolute", left: 0, top: 59, width: w, height: 1, background: T.line, opacity: 0.65 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: kw,
          height: 60,
          display: "flex",
          alignItems: "center",
          fontFamily: F.mono,
          fontSize: 16,
          color: T.faint,
          letterSpacing: 1.4,
        }}
      >
        {k}
      </div>
      {cell(a, 0, kw, rest - 24)}
      {cell(b, 1, kw + rest, rest - 24)}
    </div>
  );
};
