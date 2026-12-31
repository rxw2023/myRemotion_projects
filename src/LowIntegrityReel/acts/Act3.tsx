import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, K, sh, stroke } from "../tokens";
import { Asterisk, Confetti, DigitRoll, Icon, Paper, ramp, Ring, shakeAt, Slam, sp, Stage, Sticker } from "../parts";

// ==========================================================================
// S3 · 900–1155f（30.0–38.5s） 一个证据：8192 MEDIUM → 帮手全起来 → 窗口回来 → exit 0
//   l09 907–953  "8192，Medium。"
//   l10 960–1061 "主进程、渲染、GPU，全都起来了。"
//   l11 1067–1132 "窗口回来了，exit 0。"
// ==========================================================================

const T_ROLL = 905;
const T_MEDIUM = 936;
const T_SID = 942;
const T_WIN = 962;
const T_CHIP0 = 964;
const T_CHIP_GAP = 18;
const T_BANNER = 1066;
const T_OPENED = 1068;
const T_EXIT0 = 1098;

const WIN = { x: 980, y: 166, w: 860, h: 624 };

const WinSquare: React.FC<{ kind: "min" | "max" | "close" }> = ({ kind }) => (
  <span style={{ width: 26, height: 26, border: `3px solid ${K.paper}`, display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
    {kind === "min" ? <span style={{ width: 12, height: 4, background: K.paper }} /> : null}
    {kind === "max" ? <span style={{ width: 10, height: 10, background: K.paper }} /> : null}
    {kind === "close" ? (
      <svg width={14} height={14} viewBox="0 0 14 14">
        <path d="M2 2 L12 12 M12 2 L2 12" stroke={K.paper} strokeWidth={3} />
      </svg>
    ) : null}
  </span>
);

const PROC = ["主进程", "渲染", "GPU"];

export const Act3: React.FC<{ start: number }> = ({ start }) => {
  const g = useCurrentFrame() + start;
  const winP = sp(g, T_WIN, { damping: 12, stiffness: 150, mass: 0.9 });
  const bannerP = sp(g, T_BANNER, { damping: 11, stiffness: 220 });
  const exitP = sp(g, T_EXIT0, { damping: 10, stiffness: 210, mass: 0.85 });
  const shake = shakeAt(g, [T_MEDIUM, T_EXIT0], 14, 16);
  const winShake = shakeAt(g, [T_EXIT0], 10, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: K.mint }}>
      <Paper bg={K.mint} dot={K.ink}>
        <Asterisk size={86} color={K.blue} spin={g * 1.4} style={{ position: "absolute", left: 906, top: 96 }} />
        <div style={{ position: "absolute", left: -70, top: 954, width: 340, height: 46, background: K.ink, transform: "rotate(-6deg)" }} />

        <Stage dx={shake.x + winShake.x} dy={shake.y + winShake.y}>
          {/* ---------------- 左：8192 ---------------- */}
          <div style={{ position: "absolute", left: 76, top: 150, opacity: ramp(g, 902, 4) }}>
            <DigitRoll g={g} at={T_ROLL} dur={24} from="4096" to="8192" size={282} color={K.ink} shadow={sh(9, K.paper)} />
          </div>

          {/* MEDIUM 蓝牌 */}
          <div style={{ position: "absolute", left: 86, top: 470, opacity: g >= T_MEDIUM ? 1 : 0 }}>
            <Slam g={g} at={T_MEDIUM} from={2.3} rotate={-2.5} rotateFrom={-10}>
              <div style={{ display: "inline-flex", background: K.blue, border: `7px solid ${K.ink}`, boxShadow: sh(14), padding: "2px 28px 12px 24px" }}>
                <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 100, lineHeight: 1.08, color: K.paper, letterSpacing: 0, WebkitTextStroke: stroke(3, K.ink) }}>MEDIUM</span>
              </div>
            </Slam>
          </div>
          <Ring g={g} at={T_MEDIUM} x={380} y={540} color={K.blue} r0={60} r1={460} dur={18} width={10} />
          <Confetti g={g} at={T_MEDIUM} x={380} y={540} count={18} colors={[K.blue, K.paper, K.yellow, K.ink]} seed={71} power={42} gravity={1.2} life={26} size={14} />

          {/* 证据行 */}
          <div style={{ position: "absolute", left: 90, top: 628, display: "flex", alignItems: "center", gap: 14, opacity: ramp(g, T_SID, 6) }}>
            <Icon file="check.png" size={56} />
            <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: K.ink, letterSpacing: 0.5 }}>S-1-16-8192</span>
            <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 34, color: K.ink, letterSpacing: 1, opacity: ramp(g, T_BANNER, 5) }}>· 窗口回来了</span>
          </div>

          {/* exit 0 黑牌 */}
          <div style={{ position: "absolute", left: 94, top: 712, opacity: g >= T_EXIT0 ? 1 : 0, transform: `scale(${2.5 - 1.5 * exitP}) rotate(${-2 + (1 - exitP) * -8}deg)`, transformOrigin: "30% 50%" }}>
            <div style={{ display: "flex", alignItems: "stretch", background: K.ink, border: `7px solid ${K.ink}`, boxShadow: sh(14, K.paper), height: 140, boxSizing: "border-box" }}>
              <div style={{ background: K.yellow, color: K.ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 16px", fontFamily: F.ui, fontWeight: 900, fontSize: 40, lineHeight: 1.12, letterSpacing: 2, whiteSpace: "nowrap" }}>
                <span>正常</span>
                <span>退出</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", padding: "0 30px 0 22px" }}>
                <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 118, lineHeight: 1, color: K.mint, letterSpacing: -2, whiteSpace: "nowrap" }}>exit 0</span>
              </div>
            </div>
          </div>
          <Ring g={g} at={T_EXIT0} x={420} y={782} color={K.ink} r0={60} r1={520} dur={20} width={10} />
          <Confetti g={g} at={T_EXIT0} x={420} y={782} count={22} colors={[K.mint, K.yellow, K.blue, K.paper, K.ink]} seed={73} power={44} gravity={1.2} life={28} size={14} />

          {/* 窗口位：虚线占位（等窗口回来） */}
          {g < T_WIN ? (
            <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, boxSizing: "border-box", border: `4px dashed ${K.ink}`, background: "rgba(255,255,255,0.28)", opacity: Math.min(1, (g - 906) / 6) * Math.max(0, 1 - (g - (T_WIN - 4)) / 4), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <Icon file="window.png" size={150} style={{ filter: "grayscale(1)", opacity: 0.55 }} />
              <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: K.ink }}>WAITING FOR WINDOW…</span>
            </div>
          ) : null}

          {/* ---------------- 右：DeepSeek Harness 窗口回来了 ---------------- */}
          <div
            style={{
              position: "absolute",
              left: WIN.x,
              top: WIN.y,
              width: WIN.w,
              height: WIN.h,
              opacity: g >= T_WIN ? Math.min(1, (g - T_WIN) / 3) : 0,
              transform: `translateY(${(1 - winP) * -150}px) rotate(${-7 + 7 * winP}deg) scale(${0.56 + 0.44 * winP})`,
              transformOrigin: "60% 80%",
            }}
          >
            <div style={{ width: WIN.w, height: WIN.h, background: K.white, border: `7px solid ${K.ink}`, boxShadow: sh(18), boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
              {/* 标题栏 */}
              <div style={{ height: 72, background: K.ink, display: "flex", alignItems: "center", gap: 14, padding: "0 18px 0 16px", flexShrink: 0 }}>
                <div style={{ width: 46, height: 46, background: K.blue, border: `3px solid ${K.paper}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Icon file="deepseek-white.svg" size={28} />
                </div>
                <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 32, color: K.paper, letterSpacing: 0.5 }}>DeepSeek Harness</span>
                <span style={{ marginLeft: "auto", display: "inline-flex", gap: 10 }}>
                  <WinSquare kind="min" />
                  <WinSquare kind="max" />
                  <WinSquare kind="close" />
                </span>
              </div>

              {/* 主体 */}
              <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
                {/* 侧栏 */}
                <div style={{ width: 196, background: K.paper, borderRight: `5px solid ${K.ink}`, padding: "16px 14px", display: "flex", flexDirection: "column", gap: 10, flexShrink: 0, boxSizing: "border-box" }}>
                  <div style={{ background: K.ink, color: K.yellow, fontFamily: F.ui, fontWeight: 900, fontSize: 26, padding: "8px 12px 10px", textAlign: "center" }}>＋ 新对话</div>
                  {["排查打不开", "查看日志", "退出码 3"].map((t, i) => (
                    <div key={t} style={{ fontFamily: F.ui, fontWeight: i === 0 ? 800 : 600, fontSize: 24, color: i === 0 ? K.ink : K.dim, padding: "6px 8px", background: i === 0 ? K.yellow : "transparent", border: i === 0 ? `3px solid ${K.ink}` : "3px solid transparent", whiteSpace: "nowrap" }}>
                      {t}
                    </div>
                  ))}
                  <div style={{ marginTop: "auto", fontFamily: F.mono, fontWeight: 700, fontSize: 20, color: K.dim, paddingLeft: 6 }}>v0.1.0 · 就绪</div>
                </div>

                {/* 主区 */}
                <div style={{ flex: 1, padding: "20px 24px 20px", display: "flex", flexDirection: "column", gap: 16, minWidth: 0, boxSizing: "border-box" }}>
                  {/* 用户气泡 */}
                  <div style={{ alignSelf: "flex-end", background: K.blue, color: K.white, border: `4px solid ${K.ink}`, boxShadow: sh(5), padding: "8px 16px 10px", fontFamily: F.ui, fontWeight: 800, fontSize: 26, whiteSpace: "nowrap" }}>
                    双击没反应，帮我看下。
                  </div>
                  {/* 助手气泡 */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ width: 50, height: 50, background: K.yellow, border: `4px solid ${K.ink}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon file="deepseek-ink.svg" size={32} />
                    </div>
                    <div style={{ background: K.paper, border: `4px solid ${K.ink}`, boxShadow: sh(5), padding: "8px 16px 10px", fontFamily: F.ui, fontWeight: 800, fontSize: 26, color: K.ink, whiteSpace: "nowrap" }}>
                      级别被降到 <span style={{ color: K.red }}>Low</span> 了，已抬回 <span style={{ color: K.blue }}>Medium</span>。
                    </div>
                  </div>

                  {/* 结果横幅 */}
                  <div style={{ marginTop: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: K.mint, border: `5px solid ${K.ink}`, boxShadow: sh(8), padding: "10px 18px 14px 22px", opacity: g >= T_BANNER ? Math.min(1, (g - T_BANNER) / 3) : 0, transform: `scale(${0.7 + 0.3 * bannerP})`, transformOrigin: "20% 50%" }}>
                      <span style={{ fontFamily: F.ui, fontWeight: 900, fontSize: 62, color: K.ink, letterSpacing: 3, whiteSpace: "nowrap" }}>窗口回来了。</span>
                      <Icon file="check.png" size={74} />
                    </div>
                  </div>

                  {/* 进程条 */}
                  <div style={{ display: "flex", gap: 10 }}>
                    {PROC.map((p, i) => {
                      const at = T_CHIP0 + i * T_CHIP_GAP;
                      const s = sp(g, at, { damping: 11, stiffness: 240, mass: 0.6 });
                      return (
                        <div key={p} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: `4px solid ${K.ink}`, background: K.white, fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: K.ink, padding: "6px 0 8px", opacity: Math.min(1, Math.max(0, (g - at) / 3)), transform: `scale(${0.6 + 0.4 * s})` }}>
                          <span style={{ width: 12, height: 12, background: K.mint, border: `2.5px solid ${K.ink}`, flexShrink: 0 }} />
                          {p}
                        </div>
                      );
                    })}
                  </div>

                  {/* 输入框 */}
                  <div style={{ marginTop: "auto", display: "flex", alignItems: "center", border: `4px solid ${K.ink}`, background: K.paper, padding: "8px 8px 8px 16px", gap: 10 }}>
                    <span style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 25, color: K.dim, whiteSpace: "nowrap" }}>问问 DeepSeek Harness…</span>
                    <span style={{ marginLeft: "auto", width: 46, height: 46, background: K.ink, color: K.yellow, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontSize: 28, flexShrink: 0 }}>↑</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 已打开贴纸 */}
          <div style={{ position: "absolute", left: 1692, top: 126, opacity: Math.min(1, Math.max(0, (g - T_OPENED) / 3)), transform: `rotate(6deg) scale(${0.5 + 0.5 * sp(g, T_OPENED, { damping: 10, stiffness: 240, mass: 0.6 })})` }}>
            <Sticker bg={K.yellow} color={K.ink} size={36} shadow={7} border={5} rotate={0}>
              已打开
            </Sticker>
          </div>

          <Confetti g={g} at={T_WIN + 4} x={1420} y={420} count={28} colors={[K.blue, K.paper, K.yellow, K.red, K.ink]} seed={81} power={52} gravity={1.15} life={34} size={15} />
          <Confetti g={g} at={T_WIN + 8} x={240} y={-10} count={30} colors={[K.blue, K.paper, K.yellow, K.red, K.ink]} seed={82} power={30} gravity={2.2} life={40} size={14} spread={Math.PI * 0.7} angle={Math.PI / 2} />
          <Confetti g={g} at={T_WIN + 12} x={1780} y={-10} count={30} colors={[K.blue, K.paper, K.yellow, K.red, K.ink]} seed={83} power={30} gravity={2.2} life={40} size={14} spread={Math.PI * 0.7} angle={Math.PI / 2} />
        </Stage>
      </Paper>
    </AbsoluteFill>
  );
};
