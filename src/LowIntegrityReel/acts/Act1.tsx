import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { F, K, sh, stroke } from "../tokens";
import { Asterisk, Confetti, Icon, Kinetic, Paper, ramp, Ring, shakeAt, Slab, Slam, sp, Stage, Sticker, Ticket } from "../parts";

// ==========================================================================
// S1 · 225–390f（7.5–13.0s） 我做什么：查完整性级别 → 目录被沙箱盖成 LOW
//   l02 232–289 "我查了它的完整性级别。"
//   l03 296–378 "安装目录被自己的沙箱，盖成了 Low。"
// ==========================================================================

const T_TICKET = 246;
const T_FOLDER = 300;
const T_HOVER = 330;
const T_STAMP = 344;
const T_TAG = 352;

const TICKET_POS = { x: 1082, y: 146, w: 648 };
const STAMP_POS = { cx: 1406, cy: 364, w: 560, h: 214 };

export const Act1: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;

  const tickIn = sp(g, T_TICKET, { damping: 12, stiffness: 150, mass: 0.9 });
  const folderIn = sp(g, T_FOLDER, { damping: 12, stiffness: 190 });
  const ruleIn = sp(g, 254, { damping: 13, stiffness: 200 });
  const stamped = g >= T_STAMP;
  const shake = shakeAt(g, [T_STAMP], 18, 20);

  // 印章：先在票面上方悬停，T_STAMP-5 起砸下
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
        <Asterisk size={46} color={K.paper} spin={g * 1.6} style={{ position: "absolute", left: 1006, top: 866 }} />
        <div style={{ position: "absolute", left: -90, top: 946, width: 420, height: 48, background: K.ink, transform: "rotate(-8deg)" }} />

        <Stage dx={shake.x} dy={shake.y}>
          {/* ---------------- 左：我做的事 ---------------- */}
          <div style={{ position: "absolute", left: 90, top: 132 }}>
            <Kinetic g={g} start={228} stagger={1.6} size={54} color={K.paper} segs={[{ t: "我做的事：" }]} />
          </div>
          <div style={{ position: "absolute", left: 82, top: 204 }}>
            <Kinetic g={g} start={234} stagger={2} size={176} color={K.paper} segs={[{ t: "查完整性", outline: true, shadow: sh(10, K.ink) }]} />
          </div>
          <div style={{ position: "absolute", left: 82, top: 398 }}>
            <Kinetic g={g} start={244} stagger={2.4} size={176} color={K.yellow} segs={[{ t: "级别。", outline: true, shadow: sh(10, K.ink) }]} />
          </div>

          {/* 规则条 */}
          <Slab
            bg={K.ink}
            border={5}
            shadow={10}
            pad="16px 26px 18px"
            style={{ position: "absolute", left: 90, top: 632, width: 770, opacity: Math.min(1, Math.max(0, (g - 254) / 4)), transform: `translateY(${(1 - ruleIn) * 30}px)` }}
          >
            <div style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 42, color: K.paper, letterSpacing: 1, whiteSpace: "nowrap" }}>
              令牌一张，标签一张，<span style={{ color: K.yellow }}>取低的</span>。
            </div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontWeight: 700, fontSize: 30, color: K.yellow, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
              min( token , label ) = <span style={{ color: K.red }}>Low</span>
            </div>
          </Slab>

          {/* 来源小字 */}
          <div style={{ position: "absolute", left: 94, top: 802, display: "flex", alignItems: "center", gap: 14, opacity: ramp(g, 262, 8) }}>
            <Icon file="windows.svg" size={36} style={{ background: K.white, border: `4px solid ${K.ink}`, padding: 5, boxSizing: "content-box" }} />
            <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 27, color: K.paper, letterSpacing: 1 }}>Windows 完整性级别 · 五档里的第二档</span>
          </div>

          {/* ---------------- 右：等级证 ---------------- */}
          <div
            style={{
              position: "absolute",
              left: TICKET_POS.x,
              top: TICKET_POS.y,
              opacity: g >= T_TICKET ? 1 : 0,
              transform: `translateY(${(1 - tickIn) * 70}px) translateX(${(1 - tickIn) * 140}px) rotate(${3.5 - 1.5 * tickIn}deg)`,
            }}
          >
            <Ticket level={stamped ? "LOW" : "MEDIUM"} width={TICKET_POS.w} />
          </div>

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
          <div
            style={{
              position: "absolute",
              left: 1082,
              top: 668,
              width: 648,
              opacity: g >= T_FOLDER ? Math.min(1, (g - T_FOLDER) / 3) : 0,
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

          {/* 目录标签 */}
          <div style={{ position: "absolute", left: 1548, top: 628, opacity: Math.min(1, Math.max(0, (g - T_TAG) / 3)) }}>
            <Slam g={g} at={T_TAG} from={2.4} rotate={5} rotateFrom={14}>
              <Sticker bg={K.red} color={K.paper} size={31} font={F.mono} shadow={6} border={4}>
                LOW (OI)(CI)
              </Sticker>
            </Slam>
          </div>
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
