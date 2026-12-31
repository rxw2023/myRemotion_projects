import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, K, sh } from "../tokens";
import { Asterisk, Confetti, Icon, Kinetic, Paper, ramp, Ring, shakeAt, sp, Stage, Sticker } from "../parts";

// ==========================================================================
// S4 · 780–900f（26.0–30.0s） 落款：一句带走 + 名字
//   l09 786–869 "记住：别把安装目录当 workspace。"
//   856 名字牌砸下 · 876 底部跑马灯滑入
// ==========================================================================

const T_NAME = 856;
const T_TICKER = 878;

const RECAP = [
  { k: "问题", bg: K.red, fg: K.paper, at: 800, text: "DeepSeek Harness 双击没反应 · exit 3" },
  { k: "原因", bg: K.yellow, fg: K.ink, at: 811, text: "安装目录被沙箱盖成 Low · S-1-16-4096" },
  { k: "修复", bg: K.blue, fg: K.white, at: 822, text: "删 Everyone / 清账户 / 标签抬回 Medium" },
  { k: "结果", bg: K.mint, fg: K.ink, at: 833, text: "8192 · MEDIUM · 窗口回来了 · exit 0" },
];

const TICKER = [
  "DEEPSEEK HARNESS 打不开",
  "没窗口 · 没日志 · 没报错",
  "exit 3",
  "LOW · 4096",
  "三步修好",
  "8192 · MEDIUM",
  "窗口回来了",
  "exit 0",
  "安装目录 ≠ WORKSPACE",
  "RAO",
];
const CELL = 540;

export const Act4: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;
  const nameP = sp(g, T_NAME, { damping: 10, stiffness: 190, mass: 0.9 });
  const shake = shakeAt(g, [T_NAME], 12, 16);
  const tickP = ramp(g, T_TICKER, 9);

  const offset = ((g - T_TICKER) * 5.5) % (TICKER.length * CELL);

  return (
    <AbsoluteFill style={{ backgroundColor: K.ink }}>
      <Paper bg={K.ink} dot={K.paper}>
        <Asterisk size={116} color={K.yellow} spin={g * 1.3} style={{ position: "absolute", left: 1736, top: 236 }} />

        <Stage dx={shake.x} dy={shake.y}>
          {/* 顶部标签 */}
          <div style={{ position: "absolute", left: 84, top: 108 }}>
            <Sticker bg={K.yellow} color={K.ink} size={34} rotate={-2} shadow={6} border={4}>
              一句带走
            </Sticker>
          </div>
          <div style={{ position: "absolute", left: 1246, top: 112, display: "flex", alignItems: "center", gap: 14, opacity: ramp(g, 784, 8), whiteSpace: "nowrap" }}>
            <div style={{ width: 56, height: 56, background: K.blue, border: `4px solid ${K.paper}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
              <Icon file="deepseek-white.svg" size={34} />
            </div>
            <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 25, color: K.paper, letterSpacing: 2 }}>DEEPSEEK HARNESS · 排障手记</span>
          </div>

          {/* 主标题 */}
          <div style={{ position: "absolute", left: 80, top: 168 }}>
            <Kinetic g={g} start={786} stagger={1.8} size={170} color={K.paper} segs={[{ t: "别把安装目录", shadow: sh(8, K.blue) }]} charStyle={{ WebkitTextStroke: `3.5px ${K.paper}` }} />
          </div>
          <div style={{ position: "absolute", left: 80, top: 366 }}>
            <Kinetic
              g={g}
              start={806}
              stagger={1.3}
              size={150}
              color={K.paper}
              segs={[{ t: "当 ", shadow: sh(8, K.blue) }, { t: "WORKSPACE", c: K.yellow, font: F.display }]}
              charStyle={{ WebkitTextStroke: `3px ${K.paper}` }}
            />
          </div>

          {/* 复盘四行 */}
          {RECAP.map((r, i) => {
            const p = ramp(g, r.at, 7);
            return (
              <div key={r.k} style={{ position: "absolute", left: 84, top: 570 + i * 64, display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
                <span style={{ width: 104, textAlign: "center", background: r.bg, color: r.fg, border: `3px solid ${K.paper}`, fontFamily: F.ui, fontWeight: 900, fontSize: 27, padding: "3px 0 5px", letterSpacing: 2, boxSizing: "border-box" }}>{r.k}</span>
                <span style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 30, color: K.paper, letterSpacing: 0.5, whiteSpace: "nowrap" }}>{r.text}</span>
              </div>
            );
          })}

          {/* 名字牌 */}
          <div style={{ position: "absolute", left: 1380, top: 614, opacity: g >= T_NAME ? 1 : 0, transform: `scale(${2.3 - 1.3 * nameP}) rotate(${-3 + (1 - nameP) * 9}deg)`, transformOrigin: "50% 50%" }}>
            <div style={{ width: 462, height: 256, background: K.yellow, border: `7px solid ${K.ink}`, boxShadow: sh(16, K.blue), boxSizing: "border-box", padding: "14px 28px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 146, lineHeight: 0.96, color: K.ink, letterSpacing: -4 }}>Rao</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 31, color: K.ink, letterSpacing: 2 }}>全栈工程师</span>
                <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 29, color: K.ink, letterSpacing: 1 }}>2026</span>
              </div>
            </div>
          </div>
          <Ring g={g} at={T_NAME} x={1610} y={742} color={K.yellow} r0={70} r1={640} dur={20} width={10} />
          <Ring g={g} at={T_NAME + 2} x={1610} y={742} color={K.paper} r0={50} r1={420} dur={18} width={4} />
          <Confetti g={g} at={T_NAME} x={1610} y={742} count={34} colors={[K.yellow, K.blue, K.red, K.paper, K.mint]} seed={91} power={54} gravity={1.15} life={34} size={16} />

          {/* 底部跑马灯 */}
          <div style={{ position: "absolute", left: 0, top: 972, width: 1920, height: 70, background: K.yellow, borderTop: `6px solid ${K.paper}`, borderBottom: `6px solid ${K.paper}`, boxSizing: "border-box", overflow: "hidden", transform: `translateY(${(1 - tickP) * 150}px)` }}>
            <div style={{ display: "flex", height: "100%", transform: `translateX(${-offset}px)`, willChange: "transform" }}>
              {[0, 1].map((copy) =>
                TICKER.map((t, i) => (
                  <div key={`${copy}-${i}`} style={{ width: CELL, flexShrink: 0, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRight: `4px solid ${K.ink}`, fontFamily: F.ui, fontWeight: 900, fontSize: 31, color: K.ink, letterSpacing: 1.5, whiteSpace: "nowrap", boxSizing: "border-box" }}>
                    {t}
                  </div>
                ))
              )}
            </div>
          </div>
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
