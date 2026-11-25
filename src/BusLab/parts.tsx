import React from "react";
import { C, COL, F, STAGE } from "../shared/ls/tokens";

// ==========================================================================
// BusLab 的零件
//
// 每一个都不是"装饰",而是一个真的状态显示：线的宽度、方向、当前拍、时钟边沿。
// 录屏的可信度全靠这些细节 —— 数字要对得上，标签要像真软件。
// ==========================================================================

/** 设备盒子：左端口朝向总线 */
export const DeviceBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  sub: string;
  port: "r" | "l" | "b" | "t";
  hot?: boolean;
  dim?: boolean;
  pct?: number;
}> = ({ x, y, w, h, name, sub, port, hot, dim, pct = 0.4 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 10,
      background: hot ? "#F7FAFF" : "#fff",
      border: `1.5px solid ${hot ? C.data : C.line2}`,
      boxShadow: hot ? `0 6px 18px rgba(47,107,255,0.16)` : "0 1px 2px rgba(24,39,61,0.05)",
      opacity: dim ? 0.5 : 1,
    }}
  >
    <div style={{ position: "absolute", left: 12, top: 10, fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{name}</div>
    <div style={{ position: "absolute", left: 12, top: 30, fontFamily: F.mono, fontSize: 10.5, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {/* 端口的三个接点 */}
    <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, display: "flex", gap: 4 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ flex: 1, height: 6, background: hot ? C.data : C.line2, opacity: 0.25 + (i === 0 ? pct : 0.1) }} />
      ))}
    </div>
    {port === "r" ? <div style={{ position: "absolute", right: -3, top: h / 2 - 14, width: 6, height: 28, background: hot ? C.data : C.line2 }} /> : null}
    {port === "l" ? <div style={{ position: "absolute", left: -3, top: h / 2 - 14, width: 6, height: 28, background: hot ? C.data : C.line2 }} /> : null}
    {port === "b" ? <div style={{ position: "absolute", left: w / 2 - 14, bottom: -3, width: 28, height: 6, background: hot ? C.data : C.line2 }} /> : null}
  </div>
);

/** 一条总线：并行线束 + 流动的数据块 */
export const Lane: React.FC<{
  y: number;
  x0: number;
  x1: number;
  color: string;
  bg: string;
  label: string;
  sub: string;
  bits: string;
  active?: boolean;
  dim?: boolean;
  f: number;
  dir?: "r" | "lr";
  packets?: string[];
  speed?: number;
  ghost?: boolean;
}> = ({ y, x0, x1, color, bg, active, dim = false, f, dir = "r", packets = ["0x3F"], speed = 7, ghost }) => {
  const span = x1 - x0;
  const h = 56;
  return (
    <div style={{ position: "absolute", left: x0, top: y - h / 2, width: span, height: h, opacity: dim ? 0.38 : 1 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: active ? bg : "#FCFDFF",
          border: `1.5px solid ${active ? color : C.line}`,
          borderRadius: 8,
        }}
      />
      {/* 线束 */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            top: h / 2 - 20 + i * 10,
            height: 1.5,
            background: color,
            opacity: active ? 0.32 : 0.14,
          }}
        />
      ))}
      {/* 数据块 */}
      {!ghost
        ? packets.map((p, i) => {
            const total = span + 80;
            const raw = (f * speed + i * (total / packets.length)) % total;
            const px = dir === "r" ? raw - 40 : Math.abs(((raw + span * 0.4) % (span * 2)) - span) - 40;
            return (
              <div
                key={`${p}-${i}`}
                style={{
                  position: "absolute",
                  left: px,
                  top: h / 2 - 11,
                  width: 38,
                  height: 22,
                  borderRadius: 4,
                  background: color,
                  opacity: active ? 1 : 0.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 10,
                  color: "#fff",
                  letterSpacing: 0.5,
                }}
              >
                {p}
              </div>
            );
          })
        : null}
      {/* 方向 */}
      <div style={{ position: "absolute", right: 6, top: 4, fontFamily: F.mono, fontSize: 10, color, opacity: 0.75 }}>{dir === "r" ? "→" : "↔"}</div>
    </div>
  );
};

/** 一段波形：给出高/低电平序列 */
export const Wave: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  seq: (0 | 1)[];
  color: string;
  f: number;
  active?: boolean;
}> = ({ x, y, w, h, seq, color, f, active }) => {
  const n = seq.length;
  const cw = w / n;
  const pts: string[] = [`0,${h}`];
  seq.forEach((v, i) => {
    const yy = v ? 2 : h - 2;
    pts.push(`${i * cw},${yy}`, `${(i + 1) * cw},${yy}`);
  });
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={active ? 2.2 : 1.5} opacity={active ? 1 : 0.55} strokeLinejoin="miter" />
      {/* 时钟游标 */}
      <line
        x1={((f * 1.6) % w)}
        x2={((f * 1.6) % w)}
        y1={-6}
        y2={h + 6}
        stroke={color}
        strokeWidth={1}
        opacity={0.18}
        strokeDasharray="3 3"
      />
    </svg>
  );
};

/** 值块：地址/数据在总线上"稳定"的那一段 */
export const ValueBlock: React.FC<{ x: number; y: number; w: number; h: number; text: string; color: string; dim?: boolean }> = ({
  x,
  y,
  w,
  h,
  text,
  color,
  dim,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 4,
      border: `1.5px solid ${color}`,
      background: `${color}14`,
      opacity: dim ? 0.35 : 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.mono,
      fontSize: 11.5,
      color,
      letterSpacing: 0.4,
    }}
  >
    {text}
  </div>
);

/** 面板头 */
export const PanelHead: React.FC<{ x: number; y: number; w: number; title: string; right?: React.ReactNode }> = ({ x, y, w, title, right }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 30, display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4, textTransform: "uppercase" }}>{title}</div>
    <div style={{ flex: 1, height: 1, background: C.line }} />
    {right}
  </div>
);

/** 计算器的一行 */
export const CalcRow: React.FC<{ x: number; y: number; w: number; label: string; value: string; unit?: string; hot?: boolean }> = ({
  x,
  y,
  w,
  label,
  value,
  unit,
  hot,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 40, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 116, fontFamily: F.ui, fontSize: 12.5, color: C.ink3 }}>{label}</div>
    <div style={{ flex: 1, fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: hot ? C.data : C.ink, letterSpacing: 0.4 }}>{value}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>{unit}</div>
  </div>
);

/** 自检清单的一行 */
export const ChecklistRow: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  body: string;
  state: "idle" | "on" | "warn";
}> = ({ x, y, w, title, body, state }) => {
  const col = state === "on" ? C.ok : state === "warn" ? C.warn : C.ink4;
  const bg = state === "on" ? C.okBg : state === "warn" ? C.warnBg : "#FAFBFD";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: 74,
        borderRadius: 9,
        background: bg,
        border: `1.5px solid ${state === "idle" ? C.line : col}`,
        opacity: state === "idle" ? 0.55 : 1,
      }}
    >
      <div style={{ position: "absolute", left: 14, top: 14, width: 22, height: 22, borderRadius: 11, background: state === "idle" ? C.line2 : col, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: F.ui, fontSize: 13, fontWeight: 800 }}>
        {state === "warn" ? "!" : state === "on" ? "✓" : ""}
      </div>
      <div style={{ position: "absolute", left: 46, top: 11, width: w - 60, fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{title}</div>
      <div style={{ position: "absolute", left: 46, top: 34, width: w - 60, fontFamily: F.ui, fontSize: 12.5, lineHeight: 1.5, color: C.ink3 }}>{body}</div>
    </div>
  );
};

/** 画布左上角的视图标题 */
export const ViewHead: React.FC<{ title: string; sub: string; badge?: React.ReactNode }> = ({ title, sub, badge }) => (
  <div style={{ position: "absolute", left: STAGE.x + 24, top: STAGE.y + 16, display: "flex", alignItems: "baseline", gap: 10 }}>
    <div style={{ fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {badge}
  </div>
);

export const STAGE_BOX = { x: STAGE.x, y: STAGE.y, w: STAGE.w, h: STAGE.h };
export const PANEL_X = COL.insp.x;

/** 应用内的浮层注释：和真软件里的 tooltip 同一个盒子 */
export const Callout: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  children: React.ReactNode;
  tone?: string;
  arrow?: "l" | "r" | "d" | "u" | "none";
}> = ({ x, y, w, title, children, tone = C.data, arrow = "none" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div
      style={{
        borderRadius: 10,
        background: "rgba(255,255,255,0.97)",
        border: `1.5px solid ${tone}`,
        boxShadow: "0 10px 26px rgba(24,39,61,0.14)",
        padding: "12px 14px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: 0.8, color: tone, textTransform: "uppercase" }}>{title}</div>
      <div style={{ marginTop: 6, fontFamily: F.ui, fontSize: 14, lineHeight: 1.5, color: C.ink2 }}>{children}</div>
    </div>
    {arrow !== "none" ? (
      <div
        style={{
          position: "absolute",
          width: 11,
          height: 11,
          background: "#fff",
          border: `1.5px solid ${tone}`,
          transform: "rotate(45deg)",
          ...(arrow === "d" ? { left: w / 2 - 6, bottom: -7, borderTop: "none", borderLeft: "none" } : {}),
          ...(arrow === "u" ? { left: w / 2 - 6, top: -7, borderBottom: "none", borderRight: "none" } : {}),
          ...(arrow === "l" ? { left: -7, top: 22, borderTop: "none", borderRight: "none" } : {}),
          ...(arrow === "r" ? { right: -7, top: 22, borderBottom: "none", borderLeft: "none" } : {}),
        }}
      />
    ) : null}
  </div>
);
