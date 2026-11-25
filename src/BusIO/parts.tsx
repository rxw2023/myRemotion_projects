import React from "react";
import { C, COL, F, STAGE } from "../shared/ls/tokens";

// ==========================================================================
// I/O 模块的零件
//
// 这一节的核心不是图好看，是让"CPU 等不等、搬不搬"变成能看见的东西：
// 一条时间轴，四种填法。填法一变，题就换了一种。
// ==========================================================================

/** 设备 / 接口 / 控制器的方块 */
export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  sub?: string;
  hot?: boolean;
  dim?: boolean;
  tone?: string;
  /** 端口朝向 */
  port?: "l" | "r" | "t" | "b" | "lr" | "tb";
  children?: React.ReactNode;
}> = ({ x, y, w, h, name, sub, hot, dim, tone = C.data, port, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 10,
      background: hot ? "#F7FAFF" : "#fff",
      border: `1.5px solid ${hot ? tone : C.line2}`,
      boxShadow: hot ? `0 6px 18px ${tone}22` : "0 1px 2px rgba(24,39,61,0.05)",
      opacity: dim ? 0.45 : 1,
    }}
  >
    <div style={{ position: "absolute", left: 14, top: 11, fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{name}</div>
    {sub ? <div style={{ position: "absolute", left: 14, top: 32, fontFamily: F.mono, fontSize: 10.5, color: C.ink4, letterSpacing: 0.3 }}>{sub}</div> : null}
    {children}
    {port === "r" ? <div style={{ position: "absolute", right: -4, top: h / 2 - 13, width: 6, height: 26, background: hot ? tone : C.line2 }} /> : null}
    {port === "l" ? <div style={{ position: "absolute", left: -4, top: h / 2 - 13, width: 6, height: 26, background: hot ? tone : C.line2 }} /> : null}
    {port === "t" ? <div style={{ position: "absolute", left: w / 2 - 13, top: -4, width: 26, height: 6, background: hot ? tone : C.line2 }} /> : null}
    {port === "b" ? <div style={{ position: "absolute", left: w / 2 - 13, bottom: -4, width: 26, height: 6, background: hot ? tone : C.line2 }} /> : null}
  </div>
);

/** 连线 */
export const Wire: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; thick?: number; dash?: boolean }> = ({
  x1,
  y1,
  x2,
  y2,
  color = C.line2,
  thick = 8,
  dash,
}) => {
  const horizontal = Math.abs(y2 - y1) < 2;
  return (
    <div
      style={{
        position: "absolute",
        left: horizontal ? Math.min(x1, x2) : x1 - thick / 2,
        top: horizontal ? y1 - thick / 2 : Math.min(y1, y2),
        width: horizontal ? Math.abs(x2 - x1) : thick,
        height: horizontal ? thick : Math.abs(y2 - y1),
        background: dash ? `repeating-linear-gradient(90deg, ${color} 0 8px, transparent 8px 16px)` : color,
        borderRadius: 2,
      }}
    />
  );
};

/** 寄存器小方块 */
export const Reg: React.FC<{ x: number; y: number; w: number; label: string; value: string; hot?: boolean; tone?: string }> = ({
  x,
  y,
  w,
  label,
  value,
  hot,
  tone = C.data,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: 54,
      borderRadius: 7,
      background: hot ? `${tone}0F` : "#FAFBFD",
      border: `1.5px solid ${hot ? tone : C.line}`,
    }}
  >
    <div style={{ position: "absolute", left: 10, top: 7, fontFamily: F.mono, fontSize: 10.5, color: hot ? tone : C.ink4, letterSpacing: 0.6 }}>{label}</div>
    <div style={{ position: "absolute", left: 10, bottom: 7, fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: hot ? C.ink : C.ink2 }}>{value}</div>
  </div>
);

export type SegKind = "exec" | "wait" | "xfer" | "irq" | "dma" | "idle";

const KIND: Record<SegKind, { bg: string; fg: string; label: string }> = {
  exec: { bg: "#DCE7FF", fg: C.data, label: "执行" },
  wait: { bg: C.warnBg, fg: C.warn, label: "轮询等待" },
  xfer: { bg: C.addrBg, fg: C.addr, label: "CPU 搬运" },
  irq: { bg: C.ctrlBg, fg: C.ctrl, label: "中断处理" },
  dma: { bg: C.okBg, fg: C.ok, label: "DMA 搬运" },
  idle: { bg: "#F1F4F9", fg: C.ink4, label: "空闲" },
};

/**
 * 时间轴：一条 100% 的横条，按比例切成段。
 * play 有值时画一条从 0 扫到 1 的游标 —— 旁白讲到哪儿，条子演到哪儿。
 */
export const Track: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  segs: { w: number; kind: SegKind; label?: string }[];
  play?: number;
  opacity?: number;
}> = ({ x, y, w, h = 34, segs, play, opacity = 1 }) => {
  let acc = 0;
  const total = segs.reduce((a, s) => a + s.w, 0);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity }}>
      {segs.map((s, i) => {
        const left = (acc / total) * w;
        const width = (s.w / total) * w;
        acc += s.w;
        const k = KIND[s.kind];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top: 0,
              width: Math.max(2, width - 2),
              height: h,
              background: k.bg,
              border: `1px solid ${k.fg}44`,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 10.5,
              color: k.fg,
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {s.label ?? ""}
          </div>
        );
      })}
      {play !== undefined ? (
        <div style={{ position: "absolute", left: Math.min(w - 2, play * w), top: -6, width: 2, height: h + 12, background: C.ink, opacity: 0.55 }} />
      ) : null}
    </div>
  );
};

/** 步骤列表：当前步高亮 */
export const Steps: React.FC<{ x: number; y: number; w: number; items: string[]; active: number; tone?: string }> = ({ x, y, w, items, active, tone = C.data }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    {items.map((t, i) => {
      const on = i === active;
      const done = i < active;
      return (
        <div
          key={t}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: 40,
            borderRadius: 6,
            paddingLeft: 8,
            background: on ? `${tone}12` : "transparent",
          }}
        >
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              background: on || done ? tone : "#E6ECF5",
              color: on || done ? "#fff" : C.ink4,
              fontFamily: F.mono,
              fontSize: 10.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {done ? "✓" : i + 1}
          </div>
          <div style={{ fontFamily: F.ui, fontSize: 13, color: on ? C.ink : done ? C.ink3 : C.ink4, fontWeight: on ? 700 : 500 }}>{t}</div>
        </div>
      );
    })}
  </div>
);

/** 地址空间条：内存与 I/O 两套空间，划出被设备占掉的那一段 */
export const MapBar: React.FC<{
  x: number;
  y: number;
  w: number;
  label: string;
  sub: string;
  ranges: { from: number; to: number; name: string; tone: string }[];
  tone?: string;
}> = ({ x, y, w, label, sub, ranges }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
      <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink2 }}>{label}</div>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{sub}</div>
    </div>
    <div style={{ position: "relative", marginTop: 8, height: 46, borderRadius: 5, background: "#F4F7FB", border: `1px solid ${C.line}` }}>
      {ranges.map((r) => (
        <div
          key={r.name}
          style={{
            position: "absolute",
            left: `${r.from * 100}%`,
            width: `${(r.to - r.from) * 100}%`,
            top: 0,
            bottom: 0,
            background: r.tone,
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F.mono,
            fontSize: 10.5,
            color: "#fff",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {r.name}
        </div>
      ))}
    </div>
  </div>
);

/** 是/否 小标 */
export const YN: React.FC<{ yes: boolean | null; label?: string }> = ({ yes, label }) =>
  yes === null ? (
    <span style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>{label ?? "—"}</span>
  ) : (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 7px",
        borderRadius: 4,
        background: yes ? C.okBg : C.warnBg,
        color: yes ? C.ok : C.warn,
        fontFamily: F.mono,
        fontSize: 11,
        fontWeight: 700,
      }}
    >
      {yes ? "是" : "否"}
      {label ? <span style={{ fontWeight: 400, opacity: 0.75 }}>{label}</span> : null}
    </span>
  );

export const Head: React.FC<{ title: string; sub: string; badge?: React.ReactNode }> = ({ title, sub, badge }) => (
  <div style={{ position: "absolute", left: STAGE.x + 24, top: STAGE.y + 16, display: "flex", alignItems: "baseline", gap: 10 }}>
    <div style={{ fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 0.4 }}>{sub}</div>
    {badge}
  </div>
);

export const SectionTitle: React.FC<{ x: number; y: number; w: number; title: string; right?: React.ReactNode }> = ({ x, y, w, title, right }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 26, display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>{title}</div>
    <div style={{ flex: 1, height: 1, background: C.line }} />
    {right}
  </div>
);

/** 侧栏的键值行 */
export const KV: React.FC<{ k: string; v: React.ReactNode; y: number }> = ({ k, v, y }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 42, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 92, fontFamily: F.ui, fontSize: 12.5, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 12.5, fontWeight: 600, color: C.ink }}>{v}</div>
  </div>
);

export const PANEL = { x: COL.insp.x, w: COL.insp.w };
