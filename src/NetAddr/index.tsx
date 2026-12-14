import React from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { pushCut } from "@remotion/transitions/push-cut";
import { CueProvider } from "../shared/ls/cues";
import { CUES, SCENE_FRAMES, SCENE_ORDER, TOTAL_FRAMES, TRANSITION_FRAMES } from "./timings";
import { S00, S01, S02, S03, S04 } from "./scenes-a";
import { S05, S06, S07, S08, S09 } from "./scenes-b";

export { TOTAL_FRAMES };

const SCENES = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09 };
const BGM_VOL = 0.05;

/**
 * 《网络层 · 地址》— 408 计算机网络 · Living Screencast 第三集
 *
 * 还是那台虚构软件（上一集叫 BusLab），换成了「报文分析仪 PacketLab」。
 *   s00 第三层在哪，干五件事      s01 32 位 → 点分十进制 → 网络号/主机号
 *   s02 哪些地址不给主机用        s03 分类寻址 A~E 与它的毛病
 *   s04 CIDR：掩码与与运算        s05 子网划分：二叉树对折
 *   s06 子网聚合：叶子收回父节点   s07 首部 20 字节五行
 *   s08 分片：MTU 与偏移          s09 校验和与 TTL
 *
 * 全片只有一条图形：一条 32 位、宽 912px 的带子。
 * 拆它、盖它、对折它、拼它、用它当尺子画首部、用它算偏移。
 */
export const NetAddr: React.FC = () => (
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
