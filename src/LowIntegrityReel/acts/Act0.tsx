import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { F, K, sh, stroke } from "../tokens";
import { AppTile, Asterisk, Confetti, CursorArrow, Icon, Kinetic, Paper, Ring, shakeAt, Slam, sp, ramp, Sticker, Stage } from "../parts";

// ==========================================================================
// S0 · 0–345f（0–11.5s） 问题：DeepSeek Harness 双击打不开（重启后才出现）
//   l00 10–84  "DeepSeek Harness 双击打不开。"
//   l01 88–214 "没窗口，没日志，没报错，只剩 exit 3。"
//   l02 219–335 "更怪的是：昨天还好好的，一重启就打不开。"
// ==========================================================================

const CHIPS = [
  { label: "没窗口", tag: "NO WINDOW", icon: "window.png", at: 90, hit: 101 },
  { label: "没日志", tag: "NO LOG", icon: "page.png", at: 116, hit: 127 },
  { label: "没报错", tag: "NO ERROR", icon: "prohibited.png", at: 142, hit: 153 },
];

const EXIT_AT = 182;
const CLICK1 = 20;
const CLICK2 = 30;
const TILE = { x: 1278, y: 208, size: 360 };

// 光标轨迹：从右下角滑到图标正中
const curPos = (g: number) => {
  const p = ramp(g, 3, 14, Easing.out(Easing.cubic));
  const drift = ramp(g, 44, 26, Easing.inOut(Easing.cubic));
  return {
    x: 1812 + (1458 - 1812) * p + drift * 96,
    y: 776 + (398 - 776) * p - drift * 26,
  };
};

export const Act0: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;

  const pressAmt = (t: number) => (t >= 0 && t < 9 ? 1 - t / 9 : 0);
  const press = Math.max(pressAmt(g - CLICK1), pressAmt(g - CLICK2));
  const shake = shakeAt(g, [CLICK1, CLICK2, 101, 127, 153], 7, 10);
  const bigShake = shakeAt(g, [EXIT_AT], 22, 20);
  const cur = curPos(g);
  const curScale = 1 - 0.16 * press;

  const exitIn = sp(g, EXIT_AT, { damping: 10, stiffness: 200, mass: 0.9 });
  const plateIn = sp(g, 221, { damping: 13, stiffness: 190 });

  return (
    <AbsoluteFill style={{ backgroundColor: K.paper }}>
      <Paper bg={K.paper}>
        {/* 装饰 */}
        <div style={{ position: "absolute", left: 1168, top: 110, width: 580, height: 580, borderRadius: "50%", background: K.yellow, border: `7px solid ${K.ink}`, boxShadow: sh(18), boxSizing: "border-box" }} />
        <Asterisk size={92} color={K.ink} spin={g * 1.4} style={{ position: "absolute", left: 1770, top: 100 }} />
        <Asterisk size={54} color={K.red} spin={-g * 1.8} style={{ position: "absolute", left: 1118, top: 742 }} />

        <Stage dx={shake.x + bigShake.x} dy={shake.y + bigShake.y}>
          {/* ---------------- 左：标题 ---------------- */}
          <div style={{ position: "absolute", left: 90, top: 128 }}>
            <Kinetic g={g} start={4} stagger={1.1} size={82} font={F.display} segs={[{ t: "DeepSeek", c: K.blue }, { t: " Harness", c: K.ink }]} />
            <div style={{ marginTop: 4, height: 14, width: 760 * ramp(g, 14, 12, Easing.out(Easing.exp)), background: K.ink }} />
          </div>

          <div style={{ position: "absolute", left: 94, top: 268, display: "flex", alignItems: "center", gap: 26 }}>
            <Kinetic g={g} start={28} stagger={3} size={148} segs={[{ t: "双击" }]} charStyle={{ WebkitTextStroke: stroke(3.5, K.ink) }} />
            <Slam g={g} at={44} from={2.2} rotate={-2.5} rotateFrom={5}>
              <div
                style={{
                  background: K.yellow,
                  border: `7px solid ${K.ink}`,
                  boxShadow: sh(14),
                  padding: "2px 30px 12px 22px",
                  position: "relative",
                }}
              >
                <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 196, lineHeight: 1.12, color: K.ink, letterSpacing: 2, WebkitTextStroke: stroke(4.5, K.ink), display: "block", whiteSpace: "nowrap" }}>打不开</span>
                {/* 红色角标 */}
                <div style={{ position: "absolute", right: -30, top: -34, width: 74, height: 74, background: K.red, border: `5px solid ${K.ink}`, boxShadow: sh(5), display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(8deg)" }}>
                  <svg width={36} height={36} viewBox="0 0 40 40">
                    <path d="M8 8 L32 32 M32 8 L8 32" stroke={K.paper} strokeWidth={8} strokeLinecap="square" fill="none" />
                  </svg>
                </div>
              </div>
            </Slam>
          </div>

          {/* ---------------- 左：三无贴纸 ---------------- */}
          {CHIPS.map((c, i) => {
            const s = sp(g, c.at, { damping: 13, stiffness: 210 });
            const o = Math.min(1, Math.max(0, (g - c.at) / 3));
            const struck = g >= c.hit;
            const strikeP = ramp(g, c.hit, 7, Easing.out(Easing.cubic));
            return (
              <div
                key={c.label}
                style={{
                  position: "absolute",
                  left: 90,
                  top: 500 + i * 92,
                  width: 664,
                  height: 80,
                  boxSizing: "border-box",
                  background: struck ? K.paper2 : K.white,
                  border: `5px solid ${K.ink}`,
                  boxShadow: sh(7),
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "0 18px 0 16px",
                  opacity: o,
                  transform: `translateX(${(1 - s) * -90}px) rotate(${[-1.2, 0.6, -0.5][i]}deg)`,
                }}
              >
                <Icon file={c.icon} size={52} style={{ filter: struck ? "grayscale(1)" : "none", opacity: struck ? 0.55 : 1 }} />
                <span style={{ position: "relative", fontFamily: F.ui, fontWeight: 900, fontSize: 45, color: struck ? K.dim : K.ink, letterSpacing: 2, lineHeight: 1.1, whiteSpace: "nowrap" }}>
                  {c.label}
                  {struck ? <span style={{ position: "absolute", left: -4, right: -6, top: "50%", height: 9, marginTop: -5, background: K.red, transform: `scaleX(${strikeP}) rotate(-2deg)`, transformOrigin: "0% 50%" }} /> : null}
                </span>
                <span style={{ marginLeft: "auto", fontFamily: F.mono, fontWeight: 700, fontSize: 21, letterSpacing: 2, color: K.dim, whiteSpace: "nowrap" }}>{c.tag}</span>
                <span style={{ width: 40, height: 40, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: struck ? 1 : 0, transform: `scale(${struck ? 1.35 - 0.35 * ramp(g, c.hit + 2, 6, Easing.out(Easing.back(2.4))) : 0.4})` }}>
                  <svg width={38} height={38} viewBox="0 0 40 40">
                    <path d="M8 8 L32 32 M32 8 L8 32" stroke={K.red} strokeWidth={8} strokeLinecap="square" fill="none" />
                  </svg>
                </span>
              </div>
            );
          })}

          {/* ---------------- 左：只剩 exit 3 ---------------- */}
          <div style={{ position: "absolute", left: 96, top: 790, opacity: g >= EXIT_AT ? 1 : 0, transform: `scale(${2.5 - 1.5 * exitIn}) rotate(${-2.5 + (1 - exitIn) * -7}deg)`, transformOrigin: "30% 60%" }}>
            <div style={{ display: "flex", alignItems: "stretch", background: K.red, border: `7px solid ${K.ink}`, boxShadow: sh(14), height: 140, boxSizing: "border-box" }}>
              <div style={{ background: K.ink, color: K.paper, display: "flex", alignItems: "center", padding: "0 18px", fontFamily: F.ui, fontWeight: 900, fontSize: 42, letterSpacing: 3, writingMode: "vertical-rl" }}>只剩</div>
              <div style={{ display: "flex", alignItems: "center", padding: "0 34px 0 22px" }}>
                <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 118, lineHeight: 1, color: K.paper, letterSpacing: -2, whiteSpace: "nowrap", WebkitTextStroke: stroke(3.5, K.ink) }}>exit 3</span>
              </div>
            </div>
          </div>
          <Ring g={g} at={EXIT_AT} x={430} y={860} color={K.red} r0={70} r1={560} dur={20} width={10} />
          <Ring g={g} at={EXIT_AT + 2} x={430} y={860} color={K.ink} r0={40} r1={360} dur={18} width={4} />
          <Confetti g={g} at={EXIT_AT} x={430} y={850} count={26} colors={[K.red, K.yellow, K.blue, K.ink]} seed={11} power={46} gravity={1.2} life={30} size={15} />

          {/* ---------------- 右：桌面图标 + 双击 ---------------- */}
          <div
            style={{
              position: "absolute",
              left: TILE.x,
              top: TILE.y,
              opacity: ramp(g, 0, 5),
              transform: `scale(${0.86 + 0.14 * sp(g, 0, { damping: 12, stiffness: 190 })} ) translateY(${10 * press}px) scale(${1 + 0.04 * press}, ${1 - 0.07 * press})`,
              transformOrigin: "50% 62%",
            }}
          >
            <AppTile size={TILE.size} />
          </div>

          {/* 等待的小方块（没反应） */}
          {g >= 42 && g < 72
            ? [0, 1, 2].map((i) => {
                const t = (g - 42 - i * 4) / 10;
                const bounce = t > 0 ? Math.abs(Math.sin(t * Math.PI)) : 0;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: 1392 + i * 46,
                      top: 146 - bounce * 16,
                      width: 26,
                      height: 26,
                      background: K.ink,
                      opacity: Math.min(1, (g - 42 - i * 3) / 4) * (1 - ramp(g, 64, 6)),
                    }}
                  />
                );
              })
            : null}

          {/* 点击涟漪 + 火花 */}
          <Ring g={g} at={CLICK1} x={1458} y={398} color={K.ink} r0={24} r1={180} dur={14} width={6} />
          <Ring g={g} at={CLICK2} x={1458} y={398} color={K.ink} r0={24} r1={230} dur={16} width={6} />
          <Ring g={g} at={CLICK2 + 2} x={1458} y={398} color={K.red} r0={24} r1={150} dur={14} width={4} />
          <Confetti g={g} at={CLICK1} x={1458} y={398} count={8} colors={[K.ink, K.yellow, K.blue]} seed={3} power={30} gravity={0.8} life={14} size={11} />
          <Confetti g={g} at={CLICK2} x={1458} y={398} count={10} colors={[K.ink, K.yellow, K.blue]} seed={5} power={34} gravity={0.8} life={14} size={11} />

          <CursorArrow x={cur.x} y={cur.y} scale={curScale} opacity={ramp(g, 3, 5)} />

          {/* 标签贴纸 */}
          <div style={{ position: "absolute", left: 1318, top: 668, opacity: Math.min(1, Math.max(0, (g - 64) / 3)), transform: `rotate(3deg) scale(${0.6 + 0.4 * sp(g, 64, { damping: 11, stiffness: 230 })})`, transformOrigin: "20% 50%" }}>
            <Sticker bg={K.white} size={31} shadow={6} rotate={0}>
              双击 ×2 <span style={{ color: K.red }}>·</span> 毫无反应
            </Sticker>
          </div>

          {/* ---------------- 右：重启前后（l02） ---------------- */}
          {g >= 221 ? (
            <div style={{ position: "absolute", left: 1160, top: 750, width: 700, opacity: Math.min(1, (g - 221) / 3), transform: `translateY(${(1 - plateIn) * 80}px) rotate(${1.2 + (1 - plateIn) * 4}deg)` }}>
              <div style={{ background: K.white, border: `5px solid ${K.ink}`, boxShadow: sh(10), padding: 12, display: "flex", alignItems: "stretch", gap: 10 }}>
                <div style={{ flex: 1, background: K.mint, border: `4px solid ${K.ink}`, padding: "8px 12px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 21, color: K.ink, letterSpacing: 2 }}>昨天</span>
                  <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 36, color: K.ink, whiteSpace: "nowrap" }}>✓ 正常打开</span>
                </div>
                <div style={{ width: 96, flexShrink: 0, background: K.ink, color: K.yellow, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.ui, fontWeight: 900, fontSize: 28, lineHeight: 1.15 }}>
                  <span>重启</span>
                  <span style={{ fontSize: 32, lineHeight: 1 }}>→</span>
                </div>
                <div style={{ flex: 1, display: "flex", opacity: g >= 278 ? Math.min(1, (g - 278) / 3) : 0, transform: `scale(${2.1 - 1.1 * sp(g, 278, { damping: 10, stiffness: 220, mass: 0.8 })}) rotate(${(1 - sp(g, 278, { damping: 10, stiffness: 220, mass: 0.8 })) * 10}deg)`, transformOrigin: "50% 50%" }}>
                  <div style={{ flex: 1, background: K.red, border: `4px solid ${K.ink}`, padding: "8px 12px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 21, color: K.paper, letterSpacing: 2 }}>今天</span>
                    <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 36, color: K.paper, whiteSpace: "nowrap" }}>✕ 打不开</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          <Ring g={g} at={278} x={1640} y={812} color={K.red} r0={30} r1={230} dur={14} width={8} />
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
