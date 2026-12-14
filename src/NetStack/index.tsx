import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { pushCut } from "@remotion/transitions/push-cut";
import { CueProvider } from "../shared/ls/cues";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02, S03, S04, S05, S06, S07, S08, S09 } from "./scenes";

export { TOTAL_FRAMES };

const SCENES = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09 };
const BGM_VOL = 0.05;

/**
 * 《计算机网络概述》— 一集
 *
 * 分层、设备、协议三页压成一集。
 *   s00 总览          s01 七层塔        s02 每层功能
 *   s03 点到点/端到端  s04 三张模型      s05 PDU 与封装
 *   s06 冲突域/广播域  s07 设备表        s08 协议与端口
 *   s09 收口
 */
export const NetStack: React.FC = () => (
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
