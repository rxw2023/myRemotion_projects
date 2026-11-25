import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FRAME, clamp, easeInOut, snap } from "./tokens";
import { Dust, Mascot, Pose, Shape } from "./sprite";

// ==========================================================================
// 演员调度
//
// 三条铁律：
//   1. 吉祥物只站在某个 UI 元素的"上沿"，那个坐标来自 layout 常量，不手摆；
//   2. 位移吸附 2px，走走跳跳都是分段的，没有连续补间 —— 像素低的代价也是像素低的味道；
//   3. 每一次动作都要有一条因果：它动，UI 就变。
//
// 时间轴用 beat（挂在字幕 cue 上），不用绝对帧：改旁白重跑 TTS，编舞跟着走。
// ==========================================================================

export type Coord = number | ((frame: number) => number);

export type Beat = {
  /** 挂在第几句字幕上（cue index） */
  at: number;
  /** 帧偏移，让动作比声音早/晚一点 */
  offset?: number;
  x: Coord;
  y: Coord;
  mode?: "walk" | "hop" | "drop" | "stay" | "ride" | "slide";
  /** 走多久，默认按距离算 */
  dur?: number;
  look?: "c" | "l" | "r" | "u" | "d";
  carry?: boolean;
  face?: "l" | "r";
  /** 站着时强制姿势（招手、欢呼、睡着前） */
  pose?: Pose;
  /** 睡着：闭眼 + Zzz */
  sleep?: boolean;
};

const resolve = (v: Coord, f: number) => (typeof v === "function" ? v(f) : v);

const frameOf = (cues: { start: number }[], b: Beat) =>
  (cues[b.at]?.start ?? 0) + (b.offset ?? 0);

export interface ActorState {
  x: number;
  y: number;
  pose: Pose;
  face: "l" | "r";
  squash: number;
  dust: number;
  carry: boolean;
  look: "c" | "l" | "r" | "u" | "d";
  sleep: boolean;
}

export const useActor = (beats: Beat[], cues: { start: number }[]): ActorState => {
  const f = useCurrentFrame();

  let i = 0;
  for (let k = 0; k < beats.length; k += 1) {
    if (f >= frameOf(cues, beats[k])) i = k;
  }
  const cur = beats[i];
  const prev = i > 0 ? beats[i - 1] : { ...beats[0], x: resolve(beats[0].x, f), y: resolve(beats[0].y, f), at: 0 };

  const t0 = frameOf(cues, cur);
  const fromX = resolve(prev.x, f);
  const fromY = resolve(prev.y, f);
  const toX = resolve(cur.x, f);
  const toY = resolve(cur.y, f);
  const dist = Math.hypot(toX - fromX, toY - fromY);
  const dur = cur.dur ?? clamp(Math.round(6 + dist / 22), 8, 44);
  const t = clamp((f - t0) / dur, 0, 1);

  const face: "l" | "r" = cur.face ?? (toX < fromX - 1 ? "l" : toX > fromX + 1 ? "r" : "r");
  const look = cur.look ?? "c";
  void frameOf;
  const carry = !!cur.carry;

  // 静止状态
  let x = toX;
  let y = toY;
  let pose: Pose = "idle";
  let squash = 1;
  let dust = 0;

  const mode = cur.mode ?? (dist > 3 ? "walk" : "stay");

  if (mode === "walk" && t < 1) {
    const steps = Math.max(2, Math.round(dist / 12));
    const k = Math.floor(t * steps) / steps;
    x = fromX + (toX - fromX) * k;
    y = fromY + (toY - fromY) * k - (Math.floor(t * steps) % 2 === 0 ? 2 : 0);
    pose = Math.floor((f - t0) / 4) % 2 === 0 ? "walkA" : "walkB";
  } else if (mode === "slide" && t < 1) {
    x = fromX + (toX - fromX) * easeInOut(t);
    y = fromY + (toY - fromY) * easeInOut(t);
    pose = "idle";
  } else if (mode === "hop") {
    if (t < 0.16) {
      pose = "land";
      squash = 0.84;
      x = fromX;
      y = fromY;
    } else if (t < 0.92) {
      const k = (t - 0.16) / 0.76;
      const arc = Math.sin(Math.PI * k) * (22 + Math.min(90, dist * 0.16));
      x = fromX + (toX - fromX) * k;
      y = fromY + (toY - fromY) * k - arc;
      // 起飞拉长，下落收腿
      pose = "jump";
      squash = k < 0.2 ? 1.1 : 1;
    } else {
      x = toX;
      y = toY;
      pose = "land";
      squash = 0.8 + (t - 0.92) * 2.5;
      dust = clamp((t - 0.92) / 0.08, 0, 1);
    }
  } else if (mode === "drop") {
    if (t < 1) {
      const k = Math.pow(t, 2);
      x = toX;
      y = fromY - 180 + 180 * k;
      pose = "jump";
    } else {
      const d = clamp((f - t0 - dur) / 8, 0, 1);
      x = toX;
      y = toY;
      pose = d < 0.5 ? "land" : "idle";
      squash = d < 0.5 ? 0.82 + d * 0.4 : 1;
      dust = d < 0.6 ? d / 0.6 : 0;
    }
  } else if (mode === "ride") {
    pose = "idle";
    y -= Math.floor(f / 6) % 2 === 0 ? 0 : 2;
  }

  if (cur.pose && mode === "stay") pose = cur.pose;
  const sleep = !!cur.sleep && f >= t0;
  if (sleep) pose = "land";

  // 呼吸：每 12 帧压一下，不补间
  if (pose === "idle" && Math.floor(f / 12) % 2 === 1) squash *= 0.97;

  return { x: snap(x), y: snap(y), pose, face, squash, dust, carry, look, sleep };
};

/** 把 useActor 的结果画出来 */
const DIMS: Record<Shape, { w: number; h: number }> = {
  worker: { w: 14 * 5, h: 15 * 5 },
  whale: { w: 15 * 5, h: 21 * 5 },
};

export const Actor: React.FC<{ state: ActorState; cell?: number; opacity?: number; shape?: Shape }> = ({ state, cell = 4, opacity = 1, shape = "worker" }) => {
  const f = useCurrentFrame();
  // 不规则的眨眼：确定性伪随机，不同角色错开
  const blink = (f * 13) % 71 < 3;
  const dim = DIMS[shape];
  const grounded = state.pose === "idle" || state.pose === "walkA" || state.pose === "walkB" || state.pose === "arms";
  return (
    <>
      {grounded ? (
        <>
          <div style={{ position: "absolute", left: state.x + dim.w * 0.16, top: state.y + dim.h - 2, width: dim.w * 0.68, height: 2, background: "rgba(22,34,52,0.22)" }} />
          <div
            style={{
              position: "absolute",
              left: state.x + dim.w * 0.1,
              top: state.y + dim.h,
              width: dim.w * 0.8,
              height: 5,
              backgroundImage: "repeating-conic-gradient(rgba(22,34,52,0.10) 0% 25%, transparent 0% 50%)",
              backgroundSize: "4px 4px",
            }}
          />
        </>
      ) : null}
      <Mascot
        x={state.x}
        y={state.y}
        cell={cell}
        pose={state.pose}
        shape={shape}
        face={state.face}
        look={state.look}
        blink={blink}
        shut={state.sleep}
        zzz={state.sleep}
        squash={state.squash}
        carry={state.carry}
        opacity={opacity}
      />
      <Dust x={state.x} y={state.y + DIMS[shape].h - 6} t={state.dust} cell={cell} />
    </>
  );
};

// ==========================================================================
// 光标 —— 用户替身。永远不瞬移，永远带一点过冲。
// ==========================================================================

export type CursorCue = { at: number; offset?: number; x: number; y: number; click?: boolean; dur?: number };

export const Cursor: React.FC<{ cues: CursorCue[]; cuesList: { start: number }[] }> = ({ cues, cuesList }) => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < cues.length; k += 1) {
    if (f >= (cuesList[cues[k].at]?.start ?? 0) + (cues[k].offset ?? 0)) i = k;
  }
  const cur = cues[i];
  const prev = cues[Math.max(0, i - 1)];
  const t0 = (cuesList[cur.at]?.start ?? 0) + (cur.offset ?? 0);
  const dur = cur.dur ?? 16;
  const t = clamp((f - t0) / dur, 0, 1);
  const e = easeInOut(t);
  const x = i === 0 ? cur.x : prev.x + (cur.x - prev.x) * e;
  const y = i === 0 ? cur.y : prev.y + (cur.y - prev.y) * e;

  const clickAge = f - t0 - dur;
  const pressing = cur.click && clickAge >= -3 && clickAge <= 3;
  const ring = cur.click && clickAge >= 0 && clickAge <= 14 ? clickAge / 14 : -1;

  return (
    <>
      <svg
        width={26}
        height={34}
        viewBox="0 0 26 34"
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `scale(${pressing ? 0.86 : 1})`,
          transformOrigin: "2px 2px",
          filter: "drop-shadow(0 2px 3px rgba(10,20,35,0.35))",
        }}
      >
        <path d="M2 1 L2 25 L8 19.5 L12 29 L17 26.6 L13 17.5 L21 17 Z" fill="#FFFFFF" stroke={C.mInk} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {ring >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: x - 4,
            top: y - 4,
            width: 24 + ring * 46,
            height: 24 + ring * 46,
            marginLeft: -(12 + ring * 23),
            marginTop: -(12 + ring * 23),
            borderRadius: "50%",
            border: `2px solid ${C.data}`,
            opacity: (1 - ring) * 0.6,
          }}
        />
      ) : null}
    </>
  );
};

// ==========================================================================
// 摄影机 —— 录屏软件的运镜：永远 ≥1 倍，永远不出画
// ==========================================================================

export type Shot = { at: number; z: number; x: number; y: number; offset?: number; dur?: number };

const camAt = (shots: Shot[], cues: { start: number }[], f: number) => {
  let i = 0;
  for (let k = 0; k < shots.length; k += 1) {
    if (f >= (cues[shots[k].at]?.start ?? 0) + (shots[k].offset ?? 0)) i = k;
  }
  const cur = shots[i];
  const t0 = (cues[cur.at]?.start ?? 0) + (cur.offset ?? 0);
  const prev = shots[Math.max(0, i - 1)];
  const t0prev = (cues[prev.at]?.start ?? 0) + (prev.offset ?? 0);
  const dur = cur.dur ?? 26;
  const t = clamp((f - t0) / dur, 0, 1);
  const e = easeInOut(t);
  const z = i === 0 ? cur.z : prev.z + (cur.z - prev.z) * e;
  const x = i === 0 ? cur.x : prev.x + (cur.x - prev.x) * e;
  const y = i === 0 ? cur.y : prev.y + (cur.y - prev.y) * e;
  void t0prev;
  return { z: Math.max(1, z), x, y };
};

export const clampCam = (x: number, y: number, z: number) => {
  const vw = FRAME.w / z;
  const vh = FRAME.h / z;
  return {
    x: clamp(x, vw / 2, FRAME.w - vw / 2),
    y: clamp(y, vh / 2, FRAME.h - vh / 2),
  };
};

export const Camera: React.FC<{
  shots: Shot[];
  cues: { start: number }[];
  children: React.ReactNode;
  /** 关掉运动模糊（定格、定格式 spotlight 用） */
  still?: boolean;
}> = ({ shots, cues, children, still }) => {
  const f = useCurrentFrame();
  const a = camAt(shots, cues, f);
  const b = camAt(shots, cues, Math.max(0, f - 2));
  const { x, y } = clampCam(a.x, a.y, a.z);
  const { x: px, y: py } = clampCam(b.x, b.y, b.z);
  const speed = Math.hypot(x - px, y - py) * 0.5 + Math.abs(a.z - b.z) * 620;
  // 只在甩镜时糊：慢推永远清晰。模糊加在"没有 transform 的外壳"上，
  // 否则像素块会先被缩放再被抹，边缘会脏。
  const blur = still ? 0 : clamp((speed - 14) / 24, 0, 4.5);

  return (
    <AbsoluteFill style={{ filter: blur > 0.25 ? `blur(${blur}px)` : undefined }}>
      <AbsoluteFill
        style={{
          transform: `translate(${FRAME.w / 2 - x * a.z}px, ${FRAME.h / 2 - y * a.z}px) scale(${a.z})`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
