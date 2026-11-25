import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { pushCut } from "@remotion/transitions/push-cut";
import { CueProvider } from "../shared/ls/cues";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02 } from "./scenes-a";
import { S03, S04 } from "./scenes-b";
import { S05, S06 } from "./scenes-c";

export { TOTAL_FRAMES };

const SCENES = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

const BGM_VOL = 0.05;

/**
 * 《总线》— 408 计算机组成原理 · Living Screencast 风格
 *
 * 全片是一段"录屏"：一台叫 BusLab 的总线分析仪，一镜到底，七个视图。
 * 光标是用户，像素小人"线仔"是软件的执行力 —— 它跑过的每一格，界面就变一次。
 *
 * 七幕对应课件的高频考点：
 *   s00 冷开场（空状态）   s01 三条信号线      s02 拓扑：单/多/分层
 *   s03 事务四拍           s04 同步与异步定时   s05 突发与带宽   s06 四个坑
 *
 * 转场用 push-cut：录屏里真正会出现的"推一下再切"，不是叠化。
 */
export const BusLab: React.FC = () => (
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
