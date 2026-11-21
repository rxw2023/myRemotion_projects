import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CueProvider } from "../shared/b3b/ui";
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

const BGM_VOL = 0.08;

/**
 * 《控制器》— 408 计算机组成原理 · CPU
 *
 * 接《CPU 的结构》：上一期把 CPU 拆成数据通路 + 控制器，这一期拆控制器。
 *
 * 全片一条主线：**控制器是一部按时钟走针的开关表**。
 *   输入 = 译码结果 + 节拍；输出 = 一串开关的通断。
 * 硬布线把这本表焊进电路（s06），微程序把它存进控制存储器（s07–s08），
 * 中间的拍表（s04/s05）就是这本表的字面形态 —— 也是手写题的答案形态。
 *
 * 12 场六块：主题 / 三个功能三个部件 / 三类控制信号 / RTL 语法 /
 *            取指六拍 / 执行五拍 / 硬布线 / 微程序结构 / 微程序流程 /
 *            三层 / 三种编码 / 对比收口
 *
 * 总帧数 = Σ场景帧 − Σ转场帧（12 个场景、11 段 8 帧淡入淡出）。
 *
 * 音频：DeepSeek TTS（voice stella，pcm 24kHz）一句一请求 ——
 * 见 scripts/cpu-controller/generate_tts.py。
 */
export const CpuController: React.FC = () => {
  return (
    <CueProvider cues={CUES}>
      <AbsoluteFill style={{ backgroundColor: "#1C1C1C" }}>
        <TransitionSeries>
          {SCENE_ORDER.map((id, i) => {
            const Scene = SCENES[id];
            return (
              <React.Fragment key={id}>
                <TransitionSeries.Sequence durationInFrames={SCENE_FRAMES[id]}>
                  <Audio src={staticFile(`cpu-controller/${id}.wav`)} />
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
