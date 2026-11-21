import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CueProvider } from "../shared/px/ui";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02, S03, S04, S05 } from "./scenes-a";
import { S06, S07, S08, S09, S10, S11 } from "./scenes-b";

export { TOTAL_FRAMES };

const SCENES = {
  s00: S00,
  s01: S01,
  s02: S02,
  s03: S03,
  s04: S04,
  s05: S05,
  s06: S06,
  s07: S07,
  s08: S08,
  s09: S09,
  s10: S10,
  s11: S11,
};

const BGM_VOL = 0.06;

/**
 * 《指令流水线》— 408 计算机组成原理 · 亮色像素科技风 + 鲸鱼娘解说
 *
 * 全片只有一张图：横轴周期、纵轴指令的时空图。
 *   五个阶段先占满它的列（s01），冒险就是这张图上"撞了"的格子（s07–s10）。
 * 所以顺序是：阶段 → 为什么要重叠 → 怎么画 → 靠什么锁住 → 两个指标 → 三类冒险 → 高级流水线。
 *
 * 鲸鱼娘在右下角常驻，关键处（s03 时空图、s07 冲突列、s09 气泡）走上来指。
 * 立绘见 public/shared/whale/whale.png，动作逻辑见 shared/px/mascot.tsx。
 */
export const CpuPipeline: React.FC = () => {
  return (
    <CueProvider cues={CUES}>
      <AbsoluteFill style={{ backgroundColor: "#F2F5F8" }}>
        <TransitionSeries>
          {SCENE_ORDER.map((id, i) => {
            const Scene = SCENES[id];
            return (
              <React.Fragment key={id}>
                <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES[id]}>
                  <Audio src={staticFile(`cpu-pipeline/${id}.wav`)} />
                  <Scene />
                </TransitionSeries.Sequence>
                {i < SCENE_ORDER.length - 1 ? (
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </TransitionSeries>

        <Audio
          src={staticFile("shared/bgm.mp3")}
          loop
          volume={(frame) =>
            interpolate(frame, [0, 75, TOTAL_FRAMES - 150, TOTAL_FRAMES], [0, BGM_VOL, BGM_VOL, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </AbsoluteFill>
    </CueProvider>
  );
};
