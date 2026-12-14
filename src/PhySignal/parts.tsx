import React from "react";
import { C, F } from "../shared/ls/tokens";

// ==========================================================================
// 《物理层 · 信号》本集零件
//
// 一条横向的"波形尺"贯穿全集：
//   · 五种编码共用 wavePath()，换 scheme 就换波形，绝不手写点；
//   · 四种调制共用 sinePath()，换 kind 就换包络；
//   · 时延用 Pipe 画成一根管子，长度是传播时延，粗细是带宽。
// ==========================================================================

export type Scheme = "rz" | "nrz" | "nrzi" | "mch" | "dmch";

export const SCHEMES: { key: Scheme; name: string; sub: string; tone: string }[] = [
  { key: "rz", name: "归零 RZ", sub: "高只有半周期", tone: C.data },
  { key: "nrz", name: "非归零 NRZ", sub: "整周期不变", tone: C.addr },
  { key: "nrzi", name: "反向不归零 NRZI", sub: "0 变 1 不变", tone: C.ctrl },
  { key: "mch", name: "曼彻斯特", sub: "中间必跳", tone: C.warn },
  { key: "dmch", name: "差分曼彻斯特", sub: "0 不变 1 变", tone: C.ok },
];

type Seg = { t0: number; t1: number; lvl: 0 | 1 };

/** 归一化时间轴上的电平段，t ∈ [0, 1] */
export const waveSegs = (bits: string, scheme: Scheme, init: 0 | 1 = 0): Seg[] => {
  const n = bits.length;
  const bw = 1 / n;
  const segs: Seg[] = [];
  let lvl: 0 | 1 = init;

  bits.split("").forEach((b, i) => {
    const one = b === "1";
    const t = i * bw;
    if (scheme === "rz") {
      if (one) {
        segs.push({ t0: t, t1: t + bw / 2, lvl: 1 });
        segs.push({ t0: t + bw / 2, t1: t + bw, lvl: 0 });
        lvl = 0;
      } else {
        segs.push({ t0: t, t1: t + bw, lvl: 0 });
        lvl = 0;
      }
    } else if (scheme === "nrz") {
      lvl = one ? 1 : 0;
      segs.push({ t0: t, t1: t + bw, lvl });
    } else if (scheme === "nrzi") {
      // 口诀：0 变 1 不变
      if (!one) lvl = lvl === 1 ? 0 : 1;
      segs.push({ t0: t, t1: t + bw, lvl });
    } else if (scheme === "mch") {
      // 1：高 → 低；0：低 → 高
      const hi: 0 | 1 = one ? 1 : 0;
      segs.push({ t0: t, t1: t + bw / 2, lvl: hi });
      segs.push({ t0: t + bw / 2, t1: t + bw, lvl: hi === 1 ? 0 : 1 });
      lvl = hi === 1 ? 0 : 1;
    } else {
      // 差分曼彻斯特：中间必跳；开始处 0 不变、1 跳
      const first: 0 | 1 = one ? (lvl === 1 ? 0 : 1) : lvl;
      segs.push({ t0: t, t1: t + bw / 2, lvl: first });
      segs.push({ t0: t + bw / 2, t1: t + bw, lvl: first === 1 ? 0 : 1 });
      lvl = first === 1 ? 0 : 1;
    }
  });

  return segs;
};

const toPts = (segs: Seg[], x: number, y: number, w: number, h: number): string => {
  const out: string[] = [];
  for (const s of segs) {
    const px0 = x + s.t0 * w;
    const px1 = x + s.t1 * w;
    const py = s.lvl === 1 ? y : y + h;
    out.push(`${px0.toFixed(1)},${py.toFixed(1)}`);
    out.push(`${px1.toFixed(1)},${py.toFixed(1)}`);
  }
  return out.join(" ");
};

export const Wave: React.FC<{
  bits: string;
  scheme: Scheme;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: string;
  init?: 0 | 1;
  /** 逐比特揭示：给 bits.length 表示已经画了几个比特 */
  reveal?: number;
  grid?: boolean;
  fade?: number;
}> = ({ bits, scheme, x, y, w, h, tone = C.data, init = 0, reveal, grid, fade = 1 }) => {
  const shown = reveal === undefined ? bits : bits.slice(0, Math.max(0, reveal));
  const n = Math.max(1, bits.length);
  const bw = w / n;
  const segs = shown.length ? waveSegs(shown, scheme, init) : [];
  const pts = toPts(segs, x, y, shown.length ? w * (shown.length / n) : w, h);

  return (
    <g opacity={fade}>
      {grid
        ? bits.split("").map((_, i) => (
            <line key={`g${i}`} x1={x + i * bw} y1={y - 6} x2={x + i * bw} y2={y + h + 6} stroke={C.line} strokeWidth={1} strokeDasharray="3 4" />
          ))
        : null}
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={C.line2} strokeWidth={1} strokeDasharray="2 5" />
      <polyline points={pts} fill="none" stroke={tone} strokeWidth={2.6} strokeLinejoin="miter" strokeLinecap="butt" />
    </g>
  );
};

/** 比特串标注（画在波形上方） */
export const BitLabels: React.FC<{ bits: string; x: number; y: number; w: number; hot?: number }> = ({ bits, x, y, w, hot = -1 }) => {
  const bw = w / Math.max(1, bits.length);
  return (
    <>
      {bits.split("").map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + i * bw,
            top: y,
            width: bw,
            textAlign: "center",
            fontFamily: F.mono,
            fontSize: 12,
            fontWeight: i === hot ? 800 : 600,
            color: i === hot ? C.bad : C.ink3,
          }}
        >
          {b}
        </div>
      ))}
    </>
  );
};

// --------------------------------------------------------------------------
// 调制：连续载波采样
// --------------------------------------------------------------------------
export const sinePath = (
  bits: string,
  kind: "ask" | "fsk" | "psk",
  x: number,
  y: number,
  w: number,
  h: number,
): string => {
  const n = Math.max(1, bits.length);
  const bw = w / n;
  const cyc = 2; // 每比特 2 个载波周期
  const pts: string[] = [];
  let phase = 0;
  for (let i = 0; i < bits.length; i += 1) {
    const one = bits[i] === "1";
    const cycles = kind === "fsk" ? (one ? cyc * 2 : cyc) : cyc;
    const amp = kind === "ask" ? (one ? 1 : 0) : 1;
    if (kind === "psk") phase += one ? 0 : Math.PI;
    const steps = 16;
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const px = x + i * bw + t * bw;
      const py = y + h / 2 - Math.sin(phase + t * Math.PI * 2 * cycles) * (h / 2 - 4) * amp;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    phase += Math.PI * 2 * cycles;
  }
  return pts.join(" ");
};

export const Sine: React.FC<{ bits: string; kind: "ask" | "fsk" | "psk"; x: number; y: number; w: number; h: number; tone?: string }> = ({
  bits,
  kind,
  x,
  y,
  w,
  h,
  tone = C.data,
}) => (
  <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={C.line2} strokeWidth={1} strokeDasharray="3 5" />
    <polyline points={sinePath(bits, kind, x, y, w, h)} fill="none" stroke={tone} strokeWidth={2.2} strokeLinejoin="round" />
  </svg>
);

// --------------------------------------------------------------------------
// 星座图：4PSK / 16QAM
// --------------------------------------------------------------------------
export const Constellation: React.FC<{ x: number; y: number; size: number; n: number; tone?: string; hot?: number }> = ({
  x,
  y,
  size,
  n,
  tone = C.ctrl,
  hot = -1,
}) => {
  const grid = n === 16 ? 4 : 2;
  const step = size / (grid + 1);
  const dots: { cx: number; cy: number; i: number }[] = [];
  for (let r = 0; r < grid; r += 1) {
    for (let c = 0; c < grid; c += 1) {
      dots.push({ cx: x + step * (c + 1), cy: y + step * (r + 1), i: r * grid + c });
    }
  }
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
      <line x1={x} y1={y + size / 2} x2={x + size} y2={y + size / 2} stroke={C.line2} strokeWidth={1} />
      <line x1={x + size / 2} y1={y} x2={x + size / 2} y2={y + size} stroke={C.line2} strokeWidth={1} />
      <text x={x + size + 4} y={y + size / 2 + 4} fontFamily={F.mono} fontSize={9} fill={C.ink4}>
        I
      </text>
      <text x={x + size / 2 + 4} y={y + 11} fontFamily={F.mono} fontSize={9} fill={C.ink4}>
        Q
      </text>
      {dots.map((d) => (
        <circle key={d.i} cx={d.cx} cy={d.cy} r={d.i === hot ? 5.5 : 4} fill={d.i === hot ? tone : "#fff"} stroke={tone} strokeWidth={1.6} />
      ))}
    </svg>
  );
};

// --------------------------------------------------------------------------
// 时延管道：长度 = 传播时延，粗细 = 带宽，格数 = 时延带宽积
// --------------------------------------------------------------------------
export const Pipe: React.FC<{ x: number; y: number; w: number; thick: number; cells: number; tone?: string; label?: string }> = ({
  x,
  y,
  w,
  thick,
  cells,
  tone = C.data,
  label,
}) => (
  <>
    <div style={{ position: "absolute", left: x, top: y, width: w, height: thick, border: `1.5px solid ${tone}`, borderRadius: 4, background: "#fff", boxSizing: "border-box" }} />
    {Array.from({ length: cells }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + 3 + i * ((w - 6) / cells),
          top: y + 3,
          width: (w - 6) / cells - 2,
          height: thick - 6,
          background: `${tone}30`,
          border: `1px solid ${tone}66`,
          boxSizing: "border-box",
        }}
      />
    ))}
    {label ? <div style={{ position: "absolute", left: x, top: y + thick + 6, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{label}</div> : null}
  </>
);

// --------------------------------------------------------------------------
// 四段时延条
// --------------------------------------------------------------------------
export const DelayBar: React.FC<{ x: number; y: number; w: number; segs: { w: number; name: string; tone: string }[]; hot?: number }> = ({
  x,
  y,
  w,
  segs,
  hot = -1,
}) => {
  const total = segs.reduce((a, s) => a + s.w, 0);
  let acc = 0;
  return (
    <>
      {segs.map((s, i) => {
        const left = x + (acc / total) * w;
        const width = (s.w / total) * w;
        acc += s.w;
        return (
          <div
            key={s.name}
            style={{
              position: "absolute",
              left,
              top: y,
              width,
              height: 54,
              background: i === hot ? s.tone : `${s.tone}22`,
              border: `1.5px solid ${s.tone}${i === hot ? "" : "55"}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.ui,
              fontSize: 12,
              fontWeight: i === hot ? 700 : 500,
              color: i === hot ? "#fff" : C.ink2,
            }}
          >
            {s.name}
          </div>
        );
      })}
    </>
  );
};

// --------------------------------------------------------------------------
// 公式块：等宽、大字、可挂高亮
// --------------------------------------------------------------------------
export const Formula: React.FC<{ x: number; y: number; w?: number; text: string; sub?: string; tone?: string; hot?: boolean; size?: number }> = ({
  x,
  y,
  w,
  text,
  sub,
  tone = C.data,
  hot,
  size = 22,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      boxSizing: "border-box",
      padding: "14px 16px",
      borderRadius: 9,
      background: hot ? `${tone}0E` : "#FBFCFE",
      border: `1.5px solid ${hot ? tone : C.line}`,
    }}
  >
    <div style={{ fontFamily: F.mono, fontSize: size, fontWeight: 700, color: hot ? C.ink : C.ink2, letterSpacing: 0.2 }}>{text}</div>
    {sub ? <div style={{ marginTop: 7, fontFamily: F.ui, fontSize: 11.5, color: C.ink4, lineHeight: 1.5 }}>{sub}</div> : null}
  </div>
);
