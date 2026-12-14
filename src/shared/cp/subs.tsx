// 铜版画的字幕带：不淡入、不滑动 —— 整句是"印上去"的，一行一条 rule。
//
// 为什么硬切：墨不会渐渐变浓。句与句之间的 4 帧空隙用"延时到下句起点"吃掉，
// 所以看起来是上一句被下一句直接盖住，而不是闪一下。

import React from "react";
import { useCurrentFrame } from "remotion";
import { F, P, W } from "./tokens";

/** 与本片 timings.ts 的 Cue 结构相同，但不 import 任何一期（shared 不能反向依赖） */
export interface CueLike {
  text: string;
  start: number;
  end: number;
}

export const Subs: React.FC<{ cues: CueLike[]; y?: number }> = ({ cues, y = 924 }) => {
  const f = useCurrentFrame();
  if (!cues || cues.length === 0) return null;

  let i = -1;
  for (let k = 0; k < cues.length; k++) if (f >= cues[k].start) i = k;
  if (i < 0) return null;

  const next = i + 1 < cues.length ? cues[i + 1].start : cues[i].end + 12;
  if (f >= next) return null;

  const text = cues[i].text;
  const size = text.length > 30 ? 34 : text.length > 24 ? 38 : 42;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* 纸晕：把底下的排线擦掉，字幕才读得清；边缘是渐隐，不是半透明灰块 */}
      <div
        style={{
          position: "absolute",
          left: W / 2 - 760,
          top: y - 70,
          width: 1520,
          height: 190,
          background: `radial-gradient(58% 62% at 50% 44%, ${P.paperLight} 0%, rgba(247,240,222,0.92) 46%, rgba(247,240,222,0) 100%)`,
        }}
      />
      {/* 字幕上的双线 */}
      <svg width={W} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={W / 2 - 300} y1={y - 34} x2={W / 2 + 300} y2={y - 34} stroke={P.ink} strokeWidth={1.5} />
        <line x1={W / 2 - 92} y1={y - 26} x2={W / 2 + 92} y2={y - 26} stroke={P.inkHair} strokeWidth={0.8} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: y,
          fontFamily: F.cn,
          fontSize: size,
          lineHeight: 1.42,
          letterSpacing: 1.6,
          color: P.ink,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          textShadow: `0 0 14px ${P.paperLight}, 0 0 6px ${P.paperLight}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
