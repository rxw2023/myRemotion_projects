import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { P, PF } from "./tokens";
import { useCues } from "./ui";

// ==========================================================================
// 鲸鱼娘 · 像素解说员（立绘版）
//
// 立绘是 AI 生成的原创角色，裁掉留白后放在 public/shared/whale/whale.png。
// 换成整张图之后，能做的动效只有三种，都保持像素风的"步进"：
//   呼吸 —— 每 12 帧上抬 2px，不做补间
//   跳跃 —— hopTo() 分段位移，每段走一条小弧
//   说话 —— 不假造嘴型，改用右侧三根声波条跟着字幕跳
// 想要"分层四拍"必须先有分层的图（头/发/尾各一张），否则整图一动就穿帮。
// ==========================================================================

export const WHALE_ASPECT = 620 / 1008;

/** 分段跳：from 跳到 to，steps 段，每段走一条小弧。整格取整，所以是"蹦"过去的 */
export const hopTo = (
  f: number,
  start: number,
  from: [number, number],
  to: [number, number],
  steps = 4,
  stepFrames = 7,
): [number, number] => {
  const total = steps * stepFrames;
  if (f < start) return from;
  const prog = Math.min(1, (f - start) / total);
  const k = Math.floor(prog * steps) / steps;
  const local = prog * steps - Math.floor(prog * steps);
  const arc = -Math.sin(Math.PI * local) * 7;
  return [Math.round(from[0] + (to[0] - from[0]) * k), Math.round(from[1] + (to[1] - from[1]) * k + arc)];
};

/** 说话时的声波条：三根，高低交替 */
const VoiceBars: React.FC<{ x: number; y: number; on: boolean; color?: string }> = ({ x, y, on, color = P.magenta }) => {
  const f = useCurrentFrame();
  if (!on) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const bh = [16, 26, 12][(Math.floor(f / 4) + i) % 3];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + i * 9,
              top: y - bh,
              width: 5,
              height: bh,
              background: color,
            }}
          />
        );
      })}
    </>
  );
};

export const WhaleGirl: React.FC<{
  x: number;
  y: number;
  /** 10 对应 340px 高；宽度按立绘比例算 */
  px?: number;
  sceneId?: string;
  state?: "auto" | "idle" | "talk";
  label?: string;
  ground?: boolean;
  /** 指一个屏幕坐标：拉一条虚线过去 */
  point?: { x: number; y: number; delay?: number };
}> = ({ x, y, px = 10, sceneId = "", state = "auto", label, ground = true, point }) => {
  const f = useCurrentFrame();
  const { list } = useCues(sceneId);
  const cur = sceneId ? list.find((c) => f >= c.start && f < c.end) : undefined;
  const talking = state === "talk" || (state === "auto" && !!cur && f < cur.end - 3);

  const h = px * 34;
  const w = h * WHALE_ASPECT;
  const bob = Math.floor(f / 12) % 2 === 0 ? 0 : -2;
  const top = y + bob;

  const hand: [number, number] = [x + w * 0.52, y + h * 0.47];

  return (
    <>
      {ground ? (
        <>
          <div style={{ position: "absolute", left: x - 14, top: y + h, width: w + 28, height: 2, background: P.line }} />
          <div
            style={{
              position: "absolute",
              left: x + 6,
              top: y + h + 4,
              width: w - 12,
              height: 10,
              backgroundImage: `repeating-conic-gradient(rgba(18,32,43,0.12) 0% 25%, transparent 0% 50%)`,
              backgroundSize: "8px 8px",
            }}
          />
        </>
      ) : null}

      <Img
        src={staticFile("shared/whale/whale.png")}
        style={{
          position: "absolute",
          left: x,
          top,
          width: w,
          height: h,
          imageRendering: "pixelated",
        }}
      />

      <VoiceBars x={x + w - 22} y={top + h * 0.3} on={talking} />

      {point ? <Pointer from={hand} to={[point.x, point.y]} delay={point.delay ?? 0} /> : null}

      {label ? (
        <div
          style={{
            position: "absolute",
            left: x - 14,
            top: y + h + 22,
            width: w + 28,
            textAlign: "center",
            fontFamily: PF.mono,
            fontSize: 13,
            letterSpacing: 2,
            color: P.faint,
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
};

/** 虚线指针：从手边拉到目标，末端一个小方框 */
const Pointer: React.FC<{ from: [number, number]; to: [number, number]; delay: number }> = ({ from, to, delay }) => {
  const f = useCurrentFrame();
  if (f < delay) return null;
  const [x1, y1] = from;
  const [x2, y2] = to;
  const len = Math.round(Math.hypot(x2 - x1, y2 - y1));
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x1,
          top: y1,
          width: len,
          height: 2,
          background: `repeating-linear-gradient(90deg, ${P.ink2} 0 6px, transparent 6px 12px)`,
          transformOrigin: "left center",
          transform: `rotate(${ang}deg)`,
          opacity: 0.8,
        }}
      />
      <div style={{ position: "absolute", left: x2 - 6, top: y2 - 6, width: 12, height: 12, border: `2px solid ${P.magenta}` }} />
    </>
  );
};
