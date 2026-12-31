import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, K, sh } from "../tokens";
import { Asterisk, Confetti, Icon, Kinetic, Paper, Ring, shakeAt, sp, Stage, Sticker } from "../parts";

// ==========================================================================
// S2 · 390–600f（13.0–20.0s） 三步修好
//   l04 398–482 "三步修好：删掉 Everyone 拒绝项；"  → 470 完成
//   l05 490–533 "清掉沙箱账户；"                    → 524 完成
//   l06 540–587 "把标签抬回 Medium。"               → 572 完成
// ==========================================================================

const STEPS = [
  {
    no: "01",
    icon: "prohibited.png",
    title: ["删掉 Everyone", "拒绝项"],
    cmd: ['icacls "D:\\DeepSeek Harness"', "/remove:d *S-1-1-0"],
    at: 398,
    done: 470,
    rot: -1.1,
  },
  {
    no: "02",
    icon: "bust.png",
    title: ["清掉", "沙箱账户"],
    cmd: ["RemoveAccessRuleSpecific", '("S-1-4-…")'],
    at: 490,
    done: 524,
    rot: 0.8,
  },
  {
    no: "03",
    icon: "up.png",
    title: ["把标签抬回", "Medium"],
    cmd: ["icacls … /setintegritylevel", '"(OI)(CI)Medium"'],
    at: 540,
    done: 572,
    rot: -0.7,
  },
];

const COL_X = [84, 680, 1276];
const CARD_W = 560;
const CARD_TOP = 272;
const CARD_H = 588;

export const Act2: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;
  const shake = shakeAt(g, [470, 524, 572], 7, 12);

  return (
    <AbsoluteFill style={{ backgroundColor: K.yellow }}>
      <Paper bg={K.yellow} dot={K.ink}>
        <Asterisk size={98} color={K.ink} spin={g * 1.5} style={{ position: "absolute", left: 1782, top: 96 }} />
        <div style={{ position: "absolute", left: -60, top: 950, width: 300, height: 46, background: K.red, transform: "rotate(-6deg)" }} />

        <Stage dx={shake.x} dy={shake.y}>
          {/* 标题 */}
          <div style={{ position: "absolute", left: 80, top: 104 }}>
            <Kinetic g={g} start={396} stagger={2} size={116} segs={[{ t: "三步修好。", c: K.ink, shadow: sh(7, K.paper) }]} charStyle={{ WebkitTextStroke: `3px ${K.ink}` }} />
          </div>
          <div style={{ position: "absolute", left: 860, top: 162, opacity: Math.min(1, Math.max(0, (g - 400) / 5)) }}>
            <Sticker bg={K.ink} color={K.yellow} size={32} font={F.mono} rotate={-1.5} border={4} shadow={6} pad="8px 20px 10px">
              3 STEPS · 3 条命令
            </Sticker>
          </div>

          {/* 三张卡 */}
          {STEPS.map((s, i) => {
            const x = COL_X[i];
            const started = g >= s.at;
            const done = g >= s.done;
            const enter = sp(g, s.at, { damping: 12, stiffness: 170, mass: 0.85 });
            const doneS = sp(g, s.done, { damping: 9, stiffness: 240, mass: 0.6 });

            return (
              <React.Fragment key={s.no}>
                {/* 占位虚线框 */}
                {!started && g >= 394 ? (
                  <div
                    style={{
                      position: "absolute",
                      left: x,
                      top: CARD_TOP,
                      width: CARD_W,
                      height: CARD_H,
                      boxSizing: "border-box",
                      border: `4px dashed ${K.ink}`,
                      background: "rgba(255,255,255,0.26)",
                      opacity: Math.min(1, (g - 394) / 5),
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 14,
                    }}
                  >
                    <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 210, lineHeight: 1, color: "transparent", WebkitTextStroke: `5px ${K.ink}`, opacity: 0.4 }}>{s.no}</span>
                    <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: K.ink, opacity: 0.6 }}>WAITING…</span>
                  </div>
                ) : null}

                {started ? (
                  <div
                    style={{
                      position: "absolute",
                      left: x,
                      top: CARD_TOP,
                      width: CARD_W,
                      height: CARD_H,
                      boxSizing: "border-box",
                      background: K.white,
                      border: `6px solid ${K.ink}`,
                      boxShadow: sh(14),
                      padding: "26px 28px 26px",
                      display: "flex",
                      flexDirection: "column",
                      opacity: Math.min(1, (g - s.at) / 3),
                      transform: `translateY(${(1 - enter) * 110}px) rotate(${s.rot + (1 - enter) * (i === 1 ? 4 : -4)}deg) scale(${0.82 + 0.18 * enter})`,
                      transformOrigin: "50% 90%",
                    }}
                  >
                    {/* 顶行：编号 + 图标 */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                      <div style={{ width: 92, height: 92, background: K.ink, color: K.yellow, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 900, fontSize: 44, letterSpacing: 1, boxShadow: sh(5, K.yellow), marginLeft: -2 }}>{s.no}</div>
                      <Icon file={s.icon} size={108} style={{ marginTop: -6, marginRight: -4 }} />
                    </div>

                    {/* 标题 */}
                    <div style={{ marginTop: 24, fontFamily: F.ui, fontWeight: 900, fontSize: 58, lineHeight: 1.14, letterSpacing: 1, color: K.ink }}>
                      <div style={{ whiteSpace: "nowrap" }}>{s.title[0]}</div>
                      <div style={{ whiteSpace: "nowrap" }}>{s.title[1]}</div>
                    </div>

                    {/* 命令 */}
                    <div style={{ marginTop: 18, background: K.ink, color: K.paper, padding: "10px 14px 12px", fontFamily: F.mono, fontWeight: 700, fontSize: 22.5, lineHeight: 1.5, whiteSpace: "nowrap", letterSpacing: -0.3 }}>
                      <div>{s.cmd[0]}</div>
                      <div style={{ color: K.yellow }}>{s.cmd[1]}</div>
                    </div>

                    {/* 底部状态 */}
                    <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 25, letterSpacing: 2, color: done ? K.mintDeep : K.dim }}>{done ? "已修复" : "执行中…"}</span>
                    </div>

                    {/* 完成贴纸 */}
                    {done ? (
                      <div style={{ position: "absolute", right: -18, bottom: -24, transform: `scale(${2.6 - 1.6 * doneS}) rotate(${-5 + (1 - doneS) * -12}deg)`, opacity: Math.min(1, (g - s.done) / 2.5) }}>
                        <Sticker bg={K.mint} color={K.ink} size={38} shadow={7} border={5} rotate={0} pad="8px 20px 10px 14px">
                          <Icon file="check.png" size={46} />
                          完成
                        </Sticker>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {done ? (
                  <>
                    <Ring g={g} at={s.done} x={x + CARD_W - 90} y={CARD_TOP + CARD_H - 60} color={K.mint} r0={30} r1={230} dur={14} width={8} />
                    <Confetti g={g} at={s.done} x={x + CARD_W - 90} y={CARD_TOP + CARD_H - 60} count={14} colors={[K.mint, K.blue, K.red, K.ink]} seed={40 + i} power={38} gravity={1.2} life={22} size={13} />
                  </>
                ) : null}
              </React.Fragment>
            );
          })}
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
