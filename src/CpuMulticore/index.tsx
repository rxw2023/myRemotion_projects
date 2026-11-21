import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CueProvider } from "../shared/px/ui";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02, S03, S04 } from "./scenes-a";
import { S05, S06, S07, S08, S09 } from "./scenes-b";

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
};

const BGM_VOL = 0.06;

/**
 * 《多处理机》— 408 计算机组成原理 · 亮色像素科技风 + 鲸鱼娘解说
 *
 * 全片只有一个坐标系：横轴指令流（1 / 多），纵轴数据流（1 / 多）。
 *   四个格子就是弗林分类（s02–s05）；
 *   多核是 MIMD 那一格放大（s06），超线程是"多指令流但共享执行单元"（s07）；
 *   多核之间怎么通信，是共享内存与互连（s08）。
 *
 * 这一章是低频考点，所以不追求覆盖，只把三个易错点钉死：
 *   SIMD/SIMT、物理核/逻辑核、并发/并行。
 */
export const CpuMulticore: React.FC = () => {
  return (
    <CueProvider cues={CUES}>
      <AbsoluteFill style={{ backgroundColor: "#F2F5F8" }}>
        <TransitionSeries>
          {SCENE_ORDER.map((id, i) => {
            const Scene = SCENES[id];
            return (
              <React.Fragment key={id}>
                <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES[id]}>
                  <Audio src={staticFile(`cpu-multicore/${id}.wav`)} />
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
