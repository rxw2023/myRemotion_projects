import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { F, K, sh } from "../tokens";
import { Asterisk, Confetti, Icon, Kinetic, Paper, ramp, Ring, shakeAt, sp, Stage, Sticker } from "../parts";

// ==========================================================================
// S4 · 1155–1350f（38.5–45.0s） 落款：一句带走 → 收束
//   l12 1160–1231 "记住：别把安装目录当 workspace。"
//   l13 1240–1320 "双击没反应？先查完整性级别。"
//   1232 Phase A 退场 · 1264 跑马灯滑入 · 1296 品牌牌砸下
// ==========================================================================

const T_A_OUT = 1232;
const T_Q1 = 1238;
const T_Q2 = 1252;
const T_TICKER = 1262;
const T_STICKER = 1270;
const T_PLATE = 1296;

const RECAP = [
  { k: "问题", bg: K.red, fg: K.paper, at: 1186, text: "DeepSeek Harness 双击没反应 · exit 3" },
  { k: "原因", bg: K.yellow, fg: K.ink, at: 1193, text: "安装目录被沙箱盖成 Low · S-1-16-4096" },
  { k: "修复", bg: K.blue, fg: K.white, at: 1200, text: "删 Everyone / 清账户 / 标签抬回 Medium" },
  { k: "结果", bg: K.mint, fg: K.ink, at: 1207, text: "8192 · MEDIUM · 窗口回来了 · exit 0" },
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
  "先查完整性级别",
];
const CELL = 540;

export const Act4: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;
  const aOut = ramp(g, T_A_OUT, 8, Easing.in(Easing.cubic));
  const plateP = sp(g, T_PLATE, { damping: 10, stiffness: 190, mass: 0.9 });
  const stickP = sp(g, T_STICKER, { damping: 10, stiffness: 240, mass: 0.6 });
  const circleP = sp(g, 1236, { damping: 12, stiffness: 180 });
  const tileP = sp(g, 1240, { damping: 12, stiffness: 170 });
  const shake = shakeAt(g, [T_PLATE], 12, 16);
  const tickP = ramp(g, T_TICKER, 9);

  const offset = ((g - T_TICKER) * 5.5) % (TICKER.length * CELL);

  return (
    <AbsoluteFill style={{ backgroundColor: K.ink }}>
      <Paper bg={K.ink} dot={K.paper}>
        <Stage dx={shake.x} dy={shake.y}>
          {/* ================= Phase A：一句带走 ================= */}
          {aOut < 1 ? (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - aOut, transform: `translateY(${-70 * aOut}px)` }}>
              <Asterisk size={116} color={K.yellow} spin={g * 1.3} style={{ position: "absolute", left: 1736, top: 236 }} />

              {/* 顶部标签 + 栏目 */}
              <div style={{ position: "absolute", left: 84, top: 108 }}>
                <Sticker bg={K.yellow} color={K.ink} size={34} rotate={-2} shadow={6} border={4}>
                  一句带走
                </Sticker>
              </div>
              <div style={{ position: "absolute", left: 1246, top: 112, display: "flex", alignItems: "center", gap: 14, opacity: ramp(g, 1158, 8), whiteSpace: "nowrap" }}>
                <div style={{ width: 56, height: 56, background: K.blue, border: `4px solid ${K.paper}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Icon file="deepseek-white.svg" size={34} />
                </div>
                <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 25, color: K.paper, letterSpacing: 2 }}>DEEPSEEK HARNESS · 排障手记</span>
              </div>

              {/* 主标题 */}
              <div style={{ position: "absolute", left: 80, top: 168 }}>
                <Kinetic g={g} start={1160} stagger={1.8} size={170} color={K.paper} segs={[{ t: "别把安装目录", shadow: sh(8, K.blue) }]} charStyle={{ WebkitTextStroke: `3.5px ${K.paper}` }} />
              </div>
              <div style={{ position: "absolute", left: 80, top: 366 }}>
                <Kinetic
                  g={g}
                  start={1178}
                  stagger={1.3}
                  size={150}
                  color={K.paper}
                  segs={[{ t: "当 ", shadow: sh(8, K.blue) }, { t: "WORKSPACE", c: K.yellow, font: F.display }]}
                  charStyle={{ WebkitTextStroke: `3px ${K.paper}` }}
                />
              </div>

              {/* 复盘四行 */}
              {RECAP.map((r, i) => {
                const p = ramp(g, r.at, 6);
                return (
                  <div key={r.k} style={{ position: "absolute", left: 84, top: 570 + i * 64, display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
                    <span style={{ width: 104, textAlign: "center", background: r.bg, color: r.fg, border: `3px solid ${K.paper}`, fontFamily: F.ui, fontWeight: 900, fontSize: 27, padding: "3px 0 5px", letterSpacing: 2, boxSizing: "border-box" }}>{r.k}</span>
                    <span style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 30, color: K.paper, letterSpacing: 0.5, whiteSpace: "nowrap" }}>{r.text}</span>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* ================= Phase B：双击没反应？先查完整性级别。 ================= */}
          {g >= 1236 ? (
            <>
              {/* 右侧：黄圆 + 应用图标（和开场呼应：从「打不开」到「已修复」） */}
              <div style={{ position: "absolute", left: 1300, top: 150, width: 520, height: 520, borderRadius: "50%", background: K.yellow, border: `7px solid ${K.ink}`, boxShadow: sh(18, K.blue), boxSizing: "border-box", opacity: Math.min(1, (g - 1236) / 3), transform: `scale(${0.4 + 0.6 * circleP})` }} />
              <div style={{ position: "absolute", left: 1400, top: 250, opacity: g >= 1240 ? Math.min(1, (g - 1240) / 3) : 0, transform: `scale(${0.5 + 0.5 * tileP}) translateY(${(1 - tileP) * 40}px)`, transformOrigin: "50% 55%" }}>
                <div style={{ width: 320 }}>
                  <div style={{ width: 320, height: 320, background: K.white, border: `7px solid ${K.ink}`, boxShadow: sh(16), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon file="deepseek-blue.svg" size={196} />
                  </div>
                  <div style={{ marginTop: 14, border: `5px solid ${K.ink}`, background: K.ink, color: K.paper, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 21, padding: "8px 0 10px", letterSpacing: 0.5, whiteSpace: "nowrap", boxShadow: sh(10) }}>DeepSeek Harness.exe</div>
                </div>
              </div>
              {/* 已修复贴纸 */}
              <div style={{ position: "absolute", left: 1688, top: 186, opacity: Math.min(1, Math.max(0, (g - T_STICKER) / 3)), transform: `rotate(6deg) scale(${2.2 - 1.2 * stickP})`, transformOrigin: "50% 50%" }}>
                <Sticker bg={K.mint} color={K.ink} size={38} shadow={7} border={5} rotate={0} pad="8px 20px 10px 14px">
                  <Icon file="check.png" size={46} />
                  已修复
                </Sticker>
              </div>
              <Ring g={g} at={T_STICKER} x={1790} y={238} color={K.mint} r0={30} r1={240} dur={14} width={8} />

              {/* 左侧：两行收束 */}
              <div style={{ position: "absolute", left: 80, top: 130 }}>
                <Kinetic g={g} start={T_Q1} stagger={1.6} size={140} color={K.paper} segs={[{ t: "双击没反应？", shadow: sh(8, K.blue) }]} charStyle={{ WebkitTextStroke: `3.5px ${K.paper}` }} />
              </div>
              <div style={{ position: "absolute", left: 80, top: 300 }}>
                <Kinetic g={g} start={T_Q2} stagger={1.5} size={140} color={K.yellow} segs={[{ t: "先查完整性级别。" }]} charStyle={{ WebkitTextStroke: `3px ${K.yellow}` }} />
              </div>

              {/* 品牌牌 */}
              <div style={{ position: "absolute", left: 84, top: 556, opacity: g >= T_PLATE ? 1 : 0, transform: `scale(${2.3 - 1.3 * plateP}) rotate(${-2.5 + (1 - plateP) * 9}deg)`, transformOrigin: "50% 50%" }}>
                <div style={{ width: 800, height: 232, background: K.yellow, border: `7px solid ${K.ink}`, boxShadow: sh(16, K.blue), boxSizing: "border-box", padding: "0 28px", display: "flex", alignItems: "center", gap: 24 }}>
                  <div style={{ width: 116, height: 116, background: K.white, border: `5px solid ${K.ink}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxSizing: "border-box" }}>
                    <Icon file="deepseek-blue.svg" size={72} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                    <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 56, lineHeight: 1.02, color: K.ink, letterSpacing: -1.5, whiteSpace: "nowrap" }}>DeepSeek Harness</span>
                    <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 38, lineHeight: 1.15, color: K.ink, letterSpacing: 3, whiteSpace: "nowrap" }}>打不开 · 排障手记</span>
                  </div>
                </div>
              </div>
              <Ring g={g} at={T_PLATE} x={484} y={672} color={K.yellow} r0={70} r1={620} dur={20} width={10} />
              <Ring g={g} at={T_PLATE + 2} x={484} y={672} color={K.paper} r0={50} r1={420} dur={18} width={4} />
              <Confetti g={g} at={T_PLATE} x={484} y={672} count={34} colors={[K.yellow, K.blue, K.red, K.paper, K.mint]} seed={91} power={54} gravity={1.15} life={34} size={16} />
              <Confetti g={g} at={T_PLATE + 2} x={260} y={-10} count={24} colors={[K.yellow, K.blue, K.red, K.paper, K.mint]} seed={92} power={28} gravity={2.1} life={36} size={14} spread={Math.PI * 0.7} angle={Math.PI / 2} />
              <Confetti g={g} at={T_PLATE + 4} x={1740} y={-10} count={24} colors={[K.yellow, K.blue, K.red, K.paper, K.mint]} seed={93} power={28} gravity={2.1} life={36} size={14} spread={Math.PI * 0.7} angle={Math.PI / 2} />

              {/* 跑马灯（字幕上方，不挡字幕） */}
              <div style={{ position: "absolute", left: 0, top: 900, width: 1920, height: 64, background: K.yellow, borderTop: `6px solid ${K.paper}`, borderBottom: `6px solid ${K.paper}`, boxSizing: "border-box", overflow: "hidden", transform: `translateY(${(1 - tickP) * 110}px)` }}>
                <div style={{ display: "flex", height: "100%", transform: `translateX(${-offset}px)`, willChange: "transform" }}>
                  {[0, 1].map((copy) =>
                    TICKER.map((t, i) => (
                      <div key={`${copy}-${i}`} style={{ width: CELL, flexShrink: 0, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRight: `4px solid ${K.ink}`, fontFamily: F.ui, fontWeight: 900, fontSize: 30, color: K.ink, letterSpacing: 1.5, whiteSpace: "nowrap", boxSizing: "border-box" }}>
                        {t}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : null}
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
