import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { APP, C, COL, F, FRAME, STATUS_Y, WIN, shadowWin } from "./tokens";

// ==========================================================================
// 屏幕
//
// 这是一个"录屏",不是"画布":窗口浮在壁纸上、有阴影、有窗栏和状态栏,
// 相机只在这个世界里推拉。所有覆盖层（章节、字幕、按键）都在相机外面,
// 所以它们不随缩放变化 —— 和真实录屏一致。
// ==========================================================================

export const Desktop: React.FC<{ children: React.ReactNode; grade?: number }> = ({ children, grade = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `linear-gradient(150deg, ${C.wall0} 0%, ${C.wall1} 62%, #C9D6E8 100%)`,
    }}
  >
    {/* 壁纸的点阵 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `radial-gradient(${C.wallDot} 1.4px, transparent 1.4px)`,
        backgroundSize: "26px 26px",
        opacity: 0.9,
      }}
    />
    {/* 一层很淡的偏色，给"全片换状态"留的把手 */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: grade > 0 ? `linear-gradient(160deg, rgba(50,110,255,0.16), rgba(80,60,200,0.10))` : "transparent",
        opacity: grade,
      }}
    />
    {children}
  </div>
);

/** 窗口外壳：标题栏 + 工具条 + 主体 + 状态栏 */
export const Frame: React.FC<{
  title: string;
  subtitle?: string;
  tabs?: string[];
  activeTab?: number;
  tabProgress?: number;
  status: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, tabs, activeTab = 0, tabProgress = 1, status, right, children }) => (
  <div
    style={{
      position: "absolute",
      left: WIN.x,
      top: WIN.y,
      width: WIN.w,
      height: WIN.h,
      borderRadius: 12,
      overflow: "hidden",
      background: C.win,
      boxShadow: shadowWin,
    }}
  >
    {/*
      窗口里的所有东西仍然用"全帧坐标"。
      少一层心算：子组件不用再各自减一次窗口偏移，否则吉祥物算脚踩哪条边时
      会永远差 64px —— 这类错误在缩略图上看着像"浮空"，很难查。
    */}
    <div style={{ position: "absolute", left: -WIN.x, top: -WIN.y, width: 1920, height: 1080 }}>
      {/* 标题栏 */}
      <div
        style={{
          position: "absolute",
          left: WIN.x,
          top: WIN.y,
          width: WIN.w,
          height: WIN.title,
          background: C.chrome,
          borderBottom: `1px solid ${C.chromeLine}`,
          display: "flex",
          alignItems: "center",
          paddingLeft: 18,
          boxSizing: "border-box",
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c, marginRight: 9 }} />
        ))}
        <div style={{ width: 18 }} />
        <div style={{ fontFamily: F.ui, fontSize: 13.5, fontWeight: 700, color: C.ink, letterSpacing: 0.2 }}>{title}</div>
        <div style={{ fontFamily: F.ui, fontSize: 13, color: C.ink4, marginLeft: 8 }}>{subtitle}</div>
        <div style={{ position: "absolute", right: 18, top: 0, height: WIN.title, display: "flex", alignItems: "center", gap: 10 }}>{right}</div>
      </div>

      {/* 工具条 */}
      {tabs ? (
        <div
          style={{
            position: "absolute",
            left: WIN.x,
            top: APP.top,
            width: WIN.w,
            height: APP.bar,
            borderBottom: `1px solid ${C.line}`,
            display: "flex",
            alignItems: "stretch",
            paddingLeft: COL.list.x - WIN.x + 20,
            boxSizing: "border-box",
            gap: 4,
            background: "#FBFCFE",
          }}
        >
          {tabs.map((t, i) => (
            <div
              key={t}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                fontFamily: F.ui,
                fontSize: 14.5,
                fontWeight: i === activeTab ? 700 : 500,
                color: i === activeTab ? C.ink : C.ink3,
              }}
            >
              {t}
              {i === activeTab ? (
                <div
                  style={{
                    position: "absolute",
                    left: 10,
                    right: 10,
                    bottom: 0,
                    height: 2.5,
                    background: C.data,
                    transform: `scaleX(${tabProgress})`,
                    transformOrigin: "left center",
                  }}
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {children}

      {/* 状态栏 */}
      <div
        style={{
          position: "absolute",
          left: WIN.x,
          top: STATUS_Y,
          width: WIN.w,
          height: WIN.status,
          borderTop: `1px solid ${C.line}`,
          background: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          paddingLeft: COL.list.x - WIN.x + 20,
          paddingRight: 20,
          boxSizing: "border-box",
          fontFamily: F.mono,
          fontSize: 11.5,
          color: C.ink3,
          letterSpacing: 0.3,
        }}
      >
        {status}
      </div>
    </div>
  </div>
);

/** 左轨图标 */
export const Rail: React.FC<{ active: number }> = ({ active }) => (
  <div
    style={{
      position: "absolute",
      left: COL.rail.x,
      top: APP.top + (COL.canvas ? 0 : 0),
      width: COL.rail.w,
      height: 872,
      borderRight: `1px solid ${C.line}`,
      background: "#FBFCFE",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      paddingTop: 16,
      gap: 10,
    }}
  >
    {[
      "M3 3h8v8H3zM13 3h4v4h-4zM13 9h4v8h-4zM3 13h8v4H3z",
      "M4 6h12v8H4zM6 9h2v2H6zM11 9h3v2h-3z",
      "M10 2v6l4 2-4 2v6",
      "M3 13a7 7 0 1114 0",
      "M3 10l3 3 6-6 4 4",
    ].map((d, i) => (
      <div
        key={d}
        style={{
          width: 34,
          height: 34,
          borderRadius: 8,
          background: i === active ? C.rowHi : "transparent",
          border: i === active ? `1px solid #D6E1FF` : "1px solid transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 20 20">
          <path d={d} fill="none" stroke={i === active ? C.data : C.ink4} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    ))}
  </div>
);

// ==========================================================================
// HUD
// ==========================================================================

export const Chapter: React.FC<{ no: string; label: string; progress?: number }> = ({ no, label, progress = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 96,
      top: 16,
      height: 32,
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "0 14px 0 0",
      borderRadius: 16,
      background: "rgba(255,255,255,0.78)",
      border: `1px solid rgba(22,34,52,0.10)`,
      boxShadow: "0 4px 14px rgba(24,39,61,0.10)",
      overflow: "hidden",
    }}
  >
    <div style={{ width: 44, height: 32, background: C.ink, color: "#fff", fontFamily: F.mono, fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 0.5 }}>
      {no}
    </div>
    <div style={{ fontFamily: F.ui, fontSize: 13.5, fontWeight: 600, color: C.ink, letterSpacing: 0.3 }}>{label}</div>
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: `${progress * 100}%`, background: C.data, opacity: 0.85 }} />
  </div>
);

export const Captions: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) =>
  text ? (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        // 用 bottom 锚定，而不是 top：胶囊的高度由字号和折行决定，
        // 用 top 写死会在字多时被画面下沿切掉（镜头推近后尤其明显）。
        bottom: 26,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          padding: "8px 24px",
          borderRadius: 999,
          // 推镜后界面会变成满屏白，半透明胶囊会整个"化掉"。
          // 所以底色接近实心，靠边框和阴影把边界钉住。
          background: "rgba(255,255,255,0.95)",
          border: "1.5px solid rgba(22,34,52,0.13)",
          boxShadow: "0 8px 26px rgba(24,39,61,0.16), 0 1px 0 rgba(255,255,255,0.9) inset",
          fontFamily: F.ui,
          fontSize: 24,
          lineHeight: 1.28,
          color: C.ink,
          letterSpacing: 0.2,
          backdropFilter: "blur(10px)",
          textAlign: "center",
          boxSizing: "border-box",
        }}
      >
        {text}
      </div>
    </div>
  ) : null;

/** KeyCastr 风格的按键条 */
export const KeyHud: React.FC<{ keys: string[]; dim?: boolean }> = ({ keys, dim }) => (
  <div style={{ position: "absolute", left: 96, bottom: 30, display: "flex", gap: 6, opacity: dim ? 0.45 : 1 }}>
    {keys.map((k) => (
      <div
        key={k}
        style={{
          minWidth: 30,
          height: 26,
          padding: "0 8px",
          borderRadius: 6,
          background: "rgba(22,32,46,0.86)",
          color: "#fff",
          fontFamily: F.mono,
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 0 rgba(0,0,0,0.25)",
        }}
      >
        {k}
      </div>
    ))}
  </div>
);

export const TimeLapse: React.FC<{ show: boolean; rate?: string }> = ({ show, rate = "4×" }) => {
  const f = useCurrentFrame();
  if (!show) return null;
  const on = Math.floor(f / 6) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        right: 96,
        top: 16,
        height: 32,
        padding: "0 14px",
        borderRadius: 16,
        background: on ? C.ink : "rgba(22,32,46,0.62)",
        color: "#fff",
        fontFamily: F.mono,
        fontSize: 12.5,
        display: "flex",
        alignItems: "center",
        gap: 8,
        letterSpacing: 1,
        boxShadow: "0 6px 18px rgba(24,39,61,0.18)",
      }}
    >
      <span style={{ opacity: 0.9 }}>▶▶</span>
      <span>{rate}</span>
    </div>
  );
};

/** 暗角聚光：只压边缘，不动中间的文字 */
export const Vignette: React.FC<{ strength: number }> = ({ strength }) =>
  strength > 0 ? (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `radial-gradient(ellipse 62% 58% at 50% 46%, rgba(10,18,30,0) 40%, rgba(10,18,30,${0.42 * strength}) 100%)`,
      }}
    />
  ) : null;

// ==========================================================================
// 小件
// ==========================================================================

export const Tag: React.FC<{ children: React.ReactNode; tone?: "ink" | "data" | "addr" | "ctrl" | "ok" | "warn" | "mute"; size?: number }> = ({
  children,
  tone = "mute",
  size = 11.5,
}) => {
  const map = {
    ink: { bg: C.ink, fg: "#fff" },
    data: { bg: C.dataBg, fg: C.data },
    addr: { bg: C.addrBg, fg: C.addr },
    ctrl: { bg: C.ctrlBg, fg: C.ctrl },
    ok: { bg: C.okBg, fg: C.ok },
    warn: { bg: C.warnBg, fg: C.warn },
    mute: { bg: "#F1F4F9", fg: C.ink3 },
  }[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: 20,
        padding: "0 7px",
        borderRadius: 5,
        background: map.bg,
        color: map.fg,
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: 0.3,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

export const Card: React.FC<{ children: React.ReactNode; x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties }> = ({
  children,
  x,
  y,
  w,
  h,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: "#fff",
      border: `1px solid ${C.line}`,
      borderRadius: 10,
      boxShadow: "0 1px 2px rgba(24,39,61,0.05)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Label: React.FC<{ children: React.ReactNode; x?: number; y?: number; style?: React.CSSProperties }> = ({ children, x, y, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      fontFamily: F.ui,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 1.1,
      color: C.ink4,
      textTransform: "uppercase",
      ...style,
    }}
  >
    {children}
  </div>
);

// ==========================================================================
// 音效：8-bit 拟音，挂在字幕节拍上
// ==========================================================================

export type SfxName = "step" | "jump" | "land" | "click" | "pop" | "tick" | "chime" | "whoosh" | "type" | "win";

export const Sfx: React.FC<{ at: number; name: SfxName; vol?: number }> = ({ at, name, vol = 0.5 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={45} layout="none">
    <Audio src={staticFile(`shared/ls-sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

/** 一串脚步声，interval 帧一步 */
export const Steps: React.FC<{ from: number; to: number; interval?: number; vol?: number }> = ({ from, to, interval = 6, vol = 0.22 }) => {
  const list: number[] = [];
  for (let f = from; f < to; f += interval) list.push(f);
  return (
    <>
      {list.map((f, i) => (
        <Sequence key={f} from={Math.max(0, Math.round(f))} durationInFrames={20} layout="none">
          <Audio src={staticFile(`shared/ls-sfx/step.wav`)} volume={vol * (i % 2 === 0 ? 1 : 0.72)} />
        </Sequence>
      ))}
    </>
  );
};

/** 全片统一的"顶部暗边"，让窗口显得更浮 */
export const DeskGrain: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: "radial-gradient(ellipse 90% 70% at 50% 0%, rgba(255,255,255,0.55), rgba(255,255,255,0) 60%)",
    }}
  />
);

export const RESERVED = { w: FRAME.w, h: FRAME.h };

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
        }}
      />
    ) : null}
  </div>
);
