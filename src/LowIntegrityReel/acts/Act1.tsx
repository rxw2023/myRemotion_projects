import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { F, K, sh, stroke } from "../tokens";
import { Asterisk, Confetti, Icon, Kinetic, Paper, ramp, Ring, shakeAt, Slab, Slam, sp, Stage, Sticker, Ticket } from "../parts";

// ==========================================================================
// S1 · 345–645f（11.5–21.5s） 我做什么：查完整性级别
//   l03 351–408 "我查了它的完整性级别。"
//   l04 413–508 "五档里，Medium 是正常，Low 是被降级。"   → 五档阶梯
//   l05 514–605 "它的安装目录，被自己的沙箱盖成了 Low。"  → 等级证 + 盖章
// ==========================================================================

const T_LADDER = 414;
const T_MEDIUM = 446;
const T_LOW = 470;
const T_LADDER_OUT = 508;

const T_TICKET = 514;
const T_FOLDER = 522;
const T_HOVER = 554;
const T_STAMP = 572;
const T_TAG = 580;

const TICKET_POS = { x: 1082, y: 146, w: 648 };
const STAMP_POS = { cx: 1406, cy: 364, w: 560, h: 214 };

// 五档：不可信 / 低 / 中 / 高 / 系统
const LEVELS = [
  { zh: "不可信", en: "Untrusted", val: "0x0000", h: 130 },
  { zh: "低", en: "Low", val: "4096", h: 196 },
  { zh: "中", en: "Medium", val: "8192", h: 262 },
  { zh: "高", en: "High", val: "0x3000", h: 328 },
  { zh: "系统", en: "System", val: "0x4000", h: 394 },
];
const LADDER = { panelX: 990, panelY: 146, panelW: 850, panelH: 796, x0: 1034, step: 155, barW: 130, base: 856 };

export const Act1: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;

  // ---------- Phase A：五档阶梯 ----------
  const ladderOut = ramp(g, T_LADDER_OUT, 7, Easing.in(Easing.cubic));
  const medOn = g >= T_MEDIUM;
  const lowOn = g >= T_LOW;
  const medS = sp(g, T_MEDIUM, { damping: 10, stiffness: 230, mass: 0.7 });
  const lowS = sp(g, T_LOW, { damping: 10, stiffness: 230, mass: 0.7 });
  const shake = shakeAt(g, [T_STAMP, T_LOW], 16, 18);

  // ---------- Phase B：等级证 + 盖章 ----------
  const tickIn = sp(g, T_TICKET, { damping: 12, stiffness: 170, mass: 0.85 });
  const folderIn = sp(g, T_FOLDER, { damping: 12, stiffness: 200 });
  const ruleIn = sp(g, 522, { damping: 13, stiffness: 200 });
  const stamped = g >= T_STAMP;

  const hover = g >= T_HOVER;
  const drop = ramp(g, T_STAMP - 5, 5, Easing.in(Easing.cubic));
  const hoverBob = Math.sin((g - T_HOVER) / 3) * 5;
  const stampScale = 1.45 - 0.45 * drop;
  const stampDY = -150 * (1 - drop) + hoverBob * (1 - drop);

  return (
    <AbsoluteFill style={{ backgroundColor: K.blue }}>
      <Paper bg={K.blue} dot={K.ink}>
        {/* 装饰 */}
        <Asterisk size={110} color={K.yellow} spin={-g * 1.2} style={{ position: "absolute", left: 1760, top: 92 }} />
        <Asterisk size={46} color={K.paper} spin={g * 1.6} style={{ position: "absolute", left: 1006, top: 876 }} />
        <div style={{ position: "absolute", left: -90, top: 946, width: 420, height: 48, background: K.ink, transform: "rotate(-8deg)" }} />

        <Stage dx={shake.x} dy={shake.y}>
          {/* ---------------- 左：我做的事 ---------------- */}
          <div style={{ position: "absolute", left: 90, top: 132 }}>
            <Kinetic g={g} start={348} stagger={1.6} size={54} color={K.paper} segs={[{ t: "我做的事：" }]} />
          </div>
          <div style={{ position: "absolute", left: 82, top: 204 }}>
            <Kinetic g={g} start={354} stagger={2} size={176} color={K.paper} segs={[{ t: "查完整性", outline: true, shadow: sh(10, K.ink) }]} />
          </div>
          <div style={{ position: "absolute", left: 82, top: 398 }}>
            <Kinetic g={g} start={364} stagger={2.4} size={176} color={K.yellow} segs={[{ t: "级别。", outline: true, shadow: sh(10, K.ink) }]} />
          </div>

          {/* 来源小字 */}
          <div style={{ position: "absolute", left: 94, top: 646, display: "flex", alignItems: "center", gap: 14, opacity: ramp(g, 358, 8) }}>
            <Icon file="windows.svg" size={36} style={{ background: K.white, border: `4px solid ${K.ink}`, padding: 5, boxSizing: "content-box" }} />
            <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 27, color: K.paper, letterSpacing: 1 }}>Windows 完整性级别 · 五档里的第二档</span>
          </div>

          {/* 规则条（Phase B） */}
          {g >= 518 ? (
            <Slab bg={K.ink} border={5} shadow={10} pad="16px 26px 18px" style={{ position: "absolute", left: 90, top: 718, width: 770, opacity: Math.min(1, (g - 518) / 4), transform: `translateY(${(1 - ruleIn) * 30}px)` }}>
              <div style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 42, color: K.paper, letterSpacing: 1, whiteSpace: "nowrap" }}>
                令牌一张，标签一张，<span style={{ color: K.yellow }}>取低的</span>。
              </div>
              <div style={{ marginTop: 10, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: K.yellow, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
                min( token , label ) = <span style={{ color: K.red }}>Low</span>
              </div>
            </Slab>
          ) : null}

          {/* ---------------- 右 Phase A：五档阶梯 ---------------- */}
          {ladderOut < 1 ? (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - ladderOut, transform: `translateY(${ladderOut * 90}px)` }}>
              {/* 面板 */}
              <div style={{ position: "absolute", left: LADDER.panelX, top: LADDER.panelY, width: LADDER.panelW, height: LADDER.panelH, boxSizing: "border-box", background: K.white, border: `7px solid ${K.ink}`, boxShadow: sh(16), opacity: g >= 348 ? Math.min(1, (g - 348) / 4) : 0, transform: `translateY(${(1 - sp(g, 348, { damping: 12, stiffness: 170 })) * 60}px)` }}>
                <div style={{ display: "flex", alignItems: "center", padding: "26px 30px 0" }}>
                  <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 37, color: K.ink, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
                    完整性五档 · <span style={{ color: K.blue }}>Medium</span> 正常，<span style={{ color: K.red }}>Low</span> 降级
                  </span>
                </div>
                <div style={{ height: 5, background: K.ink, margin: "18px 30px 0" }} />
              </div>

              {/* 阶梯 */}
              {LEVELS.map((L, i) => {
                const at = T_LADDER + i * 7;
                const grow = g >= at ? sp(g, at, { damping: 12, stiffness: 200, mass: 0.7 }) : 0;
                const isLow = i === 1;
                const isMed = i === 2;
                const hot = (isLow && lowOn) || (isMed && medOn);
                const bump = isLow ? lowS : isMed ? medS : 0;
                const x = LADDER.x0 + i * LADDER.step;
                const hNow = Math.max(0, Math.round(L.h * grow));
                const top = LADDER.base - hNow;
                const bg = isLow && lowOn ? K.red : isMed && medOn ? K.blue : K.paper;
                const fg = hot ? K.paper : K.ink;
                return (
                  <React.Fragment key={L.en}>
                    {/* 柱体 */}
                    <div
                      style={{
                        position: "absolute",
                        left: x,
                        top,
                        width: LADDER.barW,
                        height: hNow,
                        boxSizing: "border-box",
                        background: bg,
                        border: `5px solid ${K.ink}`,
                        boxShadow: hot ? sh(10) : sh(6),
                        overflow: "hidden",
                        transform: `scale(${1 + 0.6 * (bump - 1)})`,
                        transformOrigin: "50% 100%",
                      }}
                    >
                      <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, opacity: grow > 0.92 ? Math.min(1, (grow - 0.92) / 0.08) : 0 }}>
                        <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 26, lineHeight: 1.1, color: fg, whiteSpace: "nowrap" }}>{L.val}</span>
                        <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 19, color: fg, opacity: 0.85, whiteSpace: "nowrap" }}>{L.en}</span>
                      </div>
                    </div>
                    {/* 中文标签 */}
                    <div style={{ position: "absolute", left: x, top: LADDER.base + 10, width: LADDER.barW, textAlign: "center", opacity: Math.min(1, grow * 1.2) }}>
                      <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 32, color: hot ? (isLow ? K.red : K.blue) : K.ink, letterSpacing: 2 }}>{L.zh}</span>
                    </div>
                    {/* 高亮贴纸 */}
                    {isLow && lowOn ? (
                      <div style={{ position: "absolute", left: x - 26, top: top - 54, transform: `scale(${2.2 - 1.2 * lowS}) rotate(-4deg)`, opacity: Math.min(1, (g - T_LOW) / 2.5), transformOrigin: "50% 100%" }}>
                        <Sticker bg={K.red} color={K.paper} size={27} shadow={5} border={4} rotate={0}>
                          被降级
                        </Sticker>
                      </div>
                    ) : null}
                    {isMed && medOn ? (
                      <div style={{ position: "absolute", left: x - 10, top: top - 54, transform: `scale(${2.2 - 1.2 * medS}) rotate(2deg)`, opacity: Math.min(1, (g - T_MEDIUM) / 2.5), transformOrigin: "50% 100%" }}>
                        <Sticker bg={K.blue} color={K.paper} size={27} shadow={5} border={4} rotate={0}>
                          正常 ✓
                        </Sticker>
                      </div>
                    ) : null}
                  </React.Fragment>
                );
              })}
              <Ring g={g} at={T_LOW} x={LADDER.x0 + LADDER.step + LADDER.barW / 2} y={LADDER.base - 90} color={K.red} r0={30} r1={260} dur={14} width={8} />
              <Confetti g={g} at={T_LOW} x={LADDER.x0 + LADDER.step + LADDER.barW / 2} y={LADDER.base - 120} count={14} colors={[K.red, K.blue, K.yellow, K.ink]} seed={21} power={36} gravity={1.2} life={22} size={13} />
            </div>
          ) : null}

          {/* ---------------- 右 Phase B：等级证 ---------------- */}
          {g >= T_TICKET ? (
            <div
              style={{
                position: "absolute",
                left: TICKET_POS.x,
                top: TICKET_POS.y,
                opacity: Math.min(1, (g - T_TICKET) / 3),
                transform: `translateY(${(1 - tickIn) * 70}px) translateX(${(1 - tickIn) * 140}px) rotate(${3.5 - 1.5 * tickIn}deg)`,
              }}
            >
              <Ticket level={stamped ? "LOW" : "MEDIUM"} width={TICKET_POS.w} />
            </div>
          ) : null}

          {/* 盖章：LOW */}
          {hover ? (
            <div
              style={{
                position: "absolute",
                left: STAMP_POS.cx - STAMP_POS.w / 2,
                top: STAMP_POS.cy - STAMP_POS.h / 2,
                transform: `translateY(${stampDY}px) scale(${stampScale}) rotate(${-8 + (1 - drop) * 4}deg)`,
                opacity: Math.min(1, (g - T_HOVER) / 3),
                transformOrigin: "50% 50%",
              }}
            >
              <div
                style={{
                  width: STAMP_POS.w,
                  height: STAMP_POS.h,
                  background: K.red,
                  border: `7px solid ${K.ink}`,
                  boxShadow: sh(16),
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 132, lineHeight: 0.95, color: K.paper, letterSpacing: 2, WebkitTextStroke: stroke(4, K.ink) }}>LOW</div>
                <div style={{ marginTop: 6, fontFamily: F.mono, fontWeight: 700, fontSize: 29, color: K.paper, letterSpacing: 1.5 }}>沙箱盖章 · 4096</div>
              </div>
            </div>
          ) : null}
          <Ring g={g} at={T_STAMP} x={STAMP_POS.cx} y={STAMP_POS.cy} color={K.paper} r0={80} r1={470} dur={14} width={10} />
          <Confetti g={g} at={T_STAMP} x={STAMP_POS.cx} y={STAMP_POS.cy} count={22} colors={[K.red, K.paper, K.yellow, K.ink]} seed={31} power={46} gravity={1.2} life={26} size={15} />

          {/* ---------------- 右：安装目录 ---------------- */}
          {g >= T_FOLDER ? (
            <div
              style={{
                position: "absolute",
                left: 1082,
                top: 668,
                width: 648,
                opacity: Math.min(1, (g - T_FOLDER) / 3),
                transform: `translateX(${(1 - folderIn) * -90}px) rotate(${-1.2 + (1 - folderIn) * -3}deg)`,
              }}
            >
              <div style={{ background: K.white, border: `6px solid ${K.ink}`, boxShadow: sh(12), display: "flex", alignItems: "center", gap: 18, padding: "16px 22px 16px 16px", position: "relative" }}>
                <div style={{ width: 104, height: 104, background: K.paper, border: `4px solid ${K.ink}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon file="folder.png" size={86} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 33, color: K.ink, whiteSpace: "nowrap", letterSpacing: -0.5 }}>D:\DeepSeek Harness</div>
                  <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
                    <Icon file="electron-brand.svg" size={28} />
                    <span style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 27, color: K.dim, letterSpacing: 0.5, whiteSpace: "nowrap" }}>Electron 应用 · 安装目录</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* 目录标签 */}
          {g >= T_TAG ? (
            <div style={{ position: "absolute", left: 1548, top: 628, opacity: Math.min(1, (g - T_TAG) / 3) }}>
              <Slam g={g} at={T_TAG} from={2.4} rotate={5} rotateFrom={14}>
                <Sticker bg={K.red} color={K.paper} size={31} font={F.mono} shadow={6} border={4}>
                  LOW (OI)(CI)
                </Sticker>
              </Slam>
            </div>
          ) : null}
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
