import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { S00, S01, S02 } from "./scenes-a";
import { S03, S04, S05, S06 } from "./scenes-b";
import { SCENE_FRAMES, SCENE_ORDER } from "./timings";

const SCENES: Record<string, React.FC> = { s00: S00, s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const TOTAL_FRAMES = SCENE_ORDER.reduce((a, id) => a + SCENE_FRAMES[id], 0);

/**
 * 《操作系统 · 三张图版》— 408 操作系统 · 铜版画（Copperplate Engraving）
 *
 *   s00 开场：三张图版
 *   s01 概念：一层软件 + 四个特征（并发/共享/虚拟/异步）
 *   s02 概念：四代演进 + 引导
 *   s03 环境：两种特权级 + 系统调用
 *   s04 环境：链接与装入
 *   s05 结构：分层 / 微内核 / 宏内核
 *   s06 结构：虚拟机 + 收口
 *
 * 全片只有一种笔：被雕刀推开的变宽线；只有一种色：印完之后手工上的水彩。
 * 没有淡入淡出 —— 线是刻出来的，字是凿出来的，纸是换上去的。
 */
export const CpOS: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <Series>
      {SCENE_ORDER.map((id) => {
        const Scene = SCENES[id];
        return (
          <Series.Sequence key={id} durationInFrames={SCENE_FRAMES[id]}>
            <Scene />
            <Audio src={staticFile(`cp-os/${id}.wav`)} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
