import React from "react";
import { C } from "./tokens";

// ==========================================================================
// 吉祥物 · 像素栅格
//
// 两套形象共用一个渲染器：
//   · worker —— 线仔，总线分析仪里的搬运工
//   · whale  —— 鲸鱼娘，系列那位解说员，这里按像素重新画（不是把立绘缩小）
//
// 为什么不直接缩图：缩出来的眼睛是几块中间色的糊，不能眨眼、不能看方向，
// 也没有肢体的第二姿势。像素必须"按低分辨率重画"，每一格都要有人做决定。
//
// 眼睛不画在栅格里，单独一层 —— "看哪里 / 眨眼 / 闭眼"都不用新图。
// ==========================================================================

export type Pose = "idle" | "walkA" | "walkB" | "jump" | "arms" | "land";
export type Shape = "worker" | "whale";

const INK = C.mInk;
const H = C.mHelmet;
const h = C.mHelmet2;
const S = C.mSkin;
const V = C.mVest;
const v = C.mVest2;
const P = C.mPants;
const W = C.mGlove;

// 鲸鱼娘的色（取自立绘：深蓝长发、青绿鳍、白上衣、红领结、蓝裙）
const A = "#3E4E8F";
const a = "#2A3568";
const F = "#3FBFA8";
const f = "#1F8E7E";
const R = "#C9424B";
const D = "#F7F9FF";
const d = "#D7DEF2";
const B = "#4A5FA8";
const b = "#37477F";

const PAL: Record<string, string> = { K: INK, H, h, S, V, v, P, W, A, a, F, f, R, D, d, B, b };

// ==========================================================================
// 线仔（14 × 15）
// ==========================================================================
const HEAD_W = [
  "....KKKKKK....",
  "...KHHHHHHK...",
  "..KHHHHHHHHK..",
  "..KhHHHHHHhK..",
  "...KSSSSSSK...",
  "...KSSSSSSK...",
  "....KSSSSK....",
];

const TORSO_DOWN = ["..KKVVVVVVKK..", ".KVKVVVVVVKVK.", ".KWKVVVVVVKWK.", "...KVVVVVVK...", "...KvvvvvvK..."];
const TORSO_UP = ["..WKSSSSSSKW..", "..KKKSSSSKKK..", "..KKVVVVVVKK..", ".KVKVVVVVVKVK.", ".KKKVVVVVVKKK.", "...KVVVVVVK..."];

const LEGS_IDLE = ["...KPP..PPK...", "...KPP..PPK...", "...KKK..KKK..."];
const LEGS_WALK_A = ["..KPP...PPK...", ".KPP.....PPK..", ".KKK.....KKK.."];
const LEGS_WALK_B = ["....KP..PK....", "....KP..PK....", "....KK..KK...."];
const LEGS_JUMP = ["...KPP..PPK...", "...KPPPPPPK...", "....KKKKKK...."];

const WORKER: Record<Pose, string[]> = {
  idle: [...HEAD_W, ...TORSO_DOWN, ...LEGS_IDLE],
  walkA: [...HEAD_W, ...TORSO_DOWN, ...LEGS_WALK_A],
  walkB: [...HEAD_W, ...TORSO_DOWN, ...LEGS_WALK_B],
  jump: [...HEAD_W, ...TORSO_UP, ...LEGS_JUMP],
  arms: [...HEAD_W, ...TORSO_UP, ...LEGS_IDLE],
  land: [...HEAD_W, ...TORSO_DOWN, "..KPPPPPPPPK..", "..KPP....PPK..", "...KK....KK..."],
};

// ==========================================================================
// 鲸鱼娘（15 × 21）
// ==========================================================================
const HEAD_A = [
  ".....KKKKK.....",
  "...KKAAAAAKK...",
  "..KAAAAAAAAAK..",
  ".KAAAAAAAAAAAK.",
  ".KAAaaaaaaaAAK.",
  ".KASSSSSSSSSAK.",
  ".KASSSSSSSSSAK.",
  ".KASSSSSSSSSAK.",
  ".KAASSSSSSSAAK.",
  "..KAAASSSAAAK..",
  "...KKAAAAAKK...",
];

const BODY_IDLE = [
  "..KKKDDDDDKKK..",
  "FFKKDDDDDDDKKFF",
  ".f.KDDDRDDDK.f.",
  "...KDDDDDDDK...",
  "...KBBBBBBBK...",
  "..KBBBBBBBBBK..",
  "..KBBBBBBBBBK..",
  "...KbbbbbbbK...",
];

const BODY_UP = [
  "..KKKDDDDDKKK..",
  "FFKKDDDDDDDKKFF",
  ".fKKDDDRDDDKKf.",
  "...KDDDDDDDK...",
  "...KBBBBBBBK...",
  "..KBBBBBBBBBK..",
  "..KBBBBBBBBBK..",
  "...KbbbbbbbK...",
];

const WHALE_LEGS = ["....KSSKSSK....", "....KKK.KKK...."];
const WHALE_LEGS_A = ["...KSSKSSK.....", "...KKK.KKK....."];
const WHALE_LEGS_B = [".....KSSKSSK...", ".....KKK.KKK..."];
const WHALE_LEGS_JUMP = ["...KSSSSSSK....", "...KKKKKKKK...."];

const WHALE: Record<Pose, string[]> = {
  idle: [...HEAD_A, ...BODY_IDLE, ...WHALE_LEGS],
  walkA: [...HEAD_A, ...BODY_IDLE, ...WHALE_LEGS_A],
  walkB: [...HEAD_A, ...BODY_IDLE, ...WHALE_LEGS_B],
  jump: [...HEAD_A, ...BODY_UP, ...WHALE_LEGS_JUMP],
  arms: [...HEAD_A, ...BODY_UP, ...WHALE_LEGS],
  land: [...HEAD_A, ...BODY_IDLE, "..KSSK..KSSK...", "...KK....KK...."],
};

interface ShapeSpec {
  poses: Record<Pose, string[]>;
  w: number;
  h: number;
  eyeRow: number;
  eyes: number[];
  eyeColor: string;
  crate: { x: number; y: number };
  zzz: { x: number; y: number };
}

const SHAPES: Record<Shape, ShapeSpec> = {
  worker: { poses: WORKER, w: 14, h: 15, eyeRow: 4, eyes: [5, 8], eyeColor: "#1B2230", crate: { x: 3.2, y: -4.6 }, zzz: { x: 10, y: -2 } },
  whale: { poses: WHALE, w: 15, h: 21, eyeRow: 6, eyes: [5, 9], eyeColor: "#26355E", crate: { x: 3.6, y: -4 }, zzz: { x: 11, y: -1.6 } },
};

/** 站立时的高度（cell=5），场景里算"脚踩在哪条边"要用 */
export const MASCOT_H = { worker: 15 * 5, whale: 21 * 5 };

export const Mascot: React.FC<{
  x: number;
  y: number;
  cell?: number;
  shape?: Shape;
  pose?: Pose;
  face?: "l" | "r";
  look?: "c" | "l" | "r" | "u" | "d";
  blink?: boolean;
  shut?: boolean;
  squash?: number;
  carry?: boolean;
  zzz?: boolean;
  opacity?: number;
}> = ({ x, y, cell = 5, shape = "worker", pose = "idle", face = "r", look = "c", blink = false, shut = false, squash = 1, carry, zzz, opacity = 1 }) => {
  const sp = SHAPES[shape];
  const rows = sp.poses[pose] ?? sp.poses.idle;
  const w = sp.w * cell;
  const ht = sp.h * cell;

  const dx = look === "l" ? -0.22 : look === "r" ? 0.22 : 0;
  const dy = look === "u" ? -0.16 : look === "d" ? 0.16 : 0;
  const shutEye = shut || blink;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: ht,
        opacity,
        transform: `scale(${face === "l" ? -1 : 1}, ${squash})`,
        transformOrigin: "center bottom",
      }}
    >
      <svg width={w} height={ht} viewBox={`0 0 ${sp.w} ${sp.h}`} shapeRendering="crispEdges" style={{ display: "block", overflow: "visible" }}>
        {rows.map((row, ry) =>
          row.split("").map((ch, cx) => {
            const fill = PAL[ch];
            if (!fill) return null;
            return <rect key={`${ry}-${cx}`} x={cx} y={ry} width={1.005} height={1.005} fill={fill} />;
          }),
        )}
        {sp.eyes.map((cx) => (
          <rect
            key={cx}
            x={cx + dx}
            y={sp.eyeRow + dy + (shutEye ? 0.52 : 0.22)}
            width={0.95}
            height={shutEye ? 0.2 : 0.72}
            fill={sp.eyeColor}
            opacity={shutEye ? 0.75 : 1}
          />
        ))}
      </svg>

      {carry ? <BitCrate x={cell * sp.crate.x} y={-cell * 2.4} cell={cell} /> : null}
      {zzz ? <Zzz x={cell * sp.zzz.x} y={cell * sp.zzz.y} cell={cell} /> : null}
    </div>
  );
};

/** 一个字节箱：搬运用 */
export const BitCrate: React.FC<{ x: number; y: number; cell?: number; hot?: boolean }> = ({ x, y, cell = 4, hot }) => (
  <svg
    width={cell * 8}
    height={cell * 6}
    viewBox="0 0 8 6"
    shapeRendering="crispEdges"
    style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
  >
    <rect x={0} y={0} width={8} height={6} fill={hot ? C.data : C.mCrate} />
    <rect x={0} y={0} width={8} height={1} fill={hot ? "#5C8CFF" : "#3FC7C2"} />
    <rect x={0} y={5} width={8} height={1} fill={C.mCrate2} />
    <rect x={2} y={2} width={1} height={2} fill="#FFFFFF" />
    <rect x={4} y={2} width={2} height={1} fill="#FFFFFF" />
    <rect x={4} y={3} width={1} height={1} fill="#FFFFFF" />
  </svg>
);

const Zzz: React.FC<{ x: number; y: number; cell: number }> = ({ x, y, cell }) => (
  <svg width={cell * 6} height={cell * 4} viewBox="0 0 6 4" shapeRendering="crispEdges" style={{ position: "absolute", left: x, top: y }}>
    <path d="M0 0h3v1H1.6v1H0z" fill={C.ink3} />
    <path d="M3 1.4h2.4v.8H4.8v.8H3z" fill={C.ink4} />
    <rect x={4.4} y={3.2} width={1} height={0.8} fill={C.ink4} />
  </svg>
);

/** 落地扬尘：三粒像素，越落越散 */
export const Dust: React.FC<{ x: number; y: number; t: number; cell?: number }> = ({ x, y, t, cell = 4 }) => {
  if (t <= 0 || t >= 1) return null;
  const spread = 4 + t * 16;
  const lift = t * 6;
  return (
    <>
      {[-1, 0, 1].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: x + k * spread,
            top: y - lift - (k === 0 ? 4 : 0),
            width: cell,
            height: cell,
            background: C.line2,
            opacity: 1 - t,
          }}
        />
      ))}
    </>
  );
};
