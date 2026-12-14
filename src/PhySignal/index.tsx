import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { pushCut } from "@remotion/transitions/push-cut";
import { CueProvider } from "../shared/ls/cues";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02, S03, S04, S05, S06, S07, S08 } from "./scenes";

export { TOTAL_FRAMES };

const SCENES = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08 };
const BGM_VOL = 0.05;

/**
 * 《物理层 · 信号》— 第 1 集
 *
 * 物理层的第一半：先量指标，再算极限，最后换波形。
 *   s00 四类接口特性      s01 码元与波特        s02 带宽与吞吐量
 *   s03 时延与管道        s04 奈奎斯特          s05 香农
 *   s06 五种编码          s07 四种调制          s08 收口
 *
 * 第二集《交换》（PhySwitch）讲剩下 10 条：三种交换方式 + 物理层设备。
 */
export const PhySignal: React.FC = () => (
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
