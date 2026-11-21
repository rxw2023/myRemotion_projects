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
 * 《中断与异常》— 408 计算机组成原理 · 亮色像素科技风
 *
 * 视觉语言与前面几期（shared/b3b 深色 3b1b 风）完全分开，见 shared/px：
 *   浅灰方格纸 + 直角硬边 + 4px 实心投影 + 步进动效 + 棋盘格 dither。
 * 像素风的三根柱子不是配色，是直角、跳帧、dither；只改明暗会变成"浅色科技风"。
 *
 * 全片一条主线：**中断 = 在一条正在跑的时间线上插队**。
 *   只问三件事：谁在打断我（s02–s03）→ 它插进来后谁做了什么（s04–s07）
 *   → 谁能插它的队（s08–s11）。
 * 视觉两名主角：一条时间线（Track）、一张屏蔽字（BitRow）。
 *
 * 12 场：主题 / 时间线 / 三个开关 / 中断vs异常 / 向量表 / 硬件半场 /
 *        软件半场 / 断点vs现场 / 优先级 / 单重与多重 / 屏蔽字 / NMI与收口
 */
export const CpuInterrupt: React.FC = () => {
  return (
    <CueProvider cues={CUES}>
      <AbsoluteFill style={{ backgroundColor: "#F2F5F8" }}>
        <TransitionSeries>
          {SCENE_ORDER.map((id, i) => {
            const Scene = SCENES[id];
            return (
              <React.Fragment key={id}>
                <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES[id]}>
                  <Audio src={staticFile(`cpu-interrupt/${id}.wav`)} />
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
