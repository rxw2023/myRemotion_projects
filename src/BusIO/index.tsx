import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { pushCut } from "@remotion/transitions/push-cut";
import { CueProvider } from "../shared/ls/cues";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02 } from "./scenes-a";
import { S03, S04, S05, S06 } from "./scenes-b";

export { TOTAL_FRAMES };

const SCENES = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };
const BGM_VOL = 0.05;

/**
 * 《I/O 系统》— 408 计算机组成原理 · Living Screencast（第二集）
 *
 * 接着上一期《总线》：同一台 BusLab，装了 I/O 模块。
 *   s00 总线的两头        s01 接口五个功能     s02 端口与编址
 *   s03 四种方式总览      s04 查询 vs 中断     s05 DMA
 *   s06 抢总线 · 通道 · 收口
 *
 * 全片的骨架是一条时间轴：CPU 等不等、搬不搬，四种方式就是四种填法。
 */
export const BusIO: React.FC = () => (
  <CueProvider cues={CUES}>
    <AbsoluteFill style={{ backgroundColor: "#DCE5F0" }}>
      <TransitionSeries>
        {SCENE_ORDER.map((id, i) => {
          const Scene = SCENES[id];
          return (
            <React.Fragment key={id}>
              <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES[id]}>
                <Scene />
              </TransitionSeries.Sequence>
              {i < SCENE_ORDER.length - 1 ? (
                <TransitionSeries.Transition
                  presentation={pushCut({ flashOpacity: 0.1, flashFrames: 1 })}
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
          interpolate(frame, [0, 90, TOTAL_FRAMES - 180, TOTAL_FRAMES], [0, BGM_VOL, BGM_VOL, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  </CueProvider>
);
