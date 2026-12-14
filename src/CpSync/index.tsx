import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { Subs } from "../shared/cp/subs";
import { S00, S01, S02 } from "./scenes-a";
import { S03, S04, S05, S06 } from "./scenes-b";
import { S07, S08 } from "./scenes-c";
import { CUES, SCENE_FRAMES, SCENE_ORDER } from "./timings";

const SCENES: Record<string, React.FC> = {
  s00: S00,
  s01: S01,
  s02: S02,
  s03: S03,
  s04: S04,
  s05: S05,
  s06: S06,
  s07: S07,
  s08: S08,
};

export const TOTAL_FRAMES = SCENE_ORDER.reduce((a, id) => a + SCENE_FRAMES[id], 0);

/**
 * 《操作系统 · 三道同步题》— 408 操作系统 · 铜版画
 *
 *   s00 序：三道题
 *   s01 翻译四步 + 三类初值
 *   s02 生产者消费者
 *   s03 三处丢分（顺序 / 范围 / 成对）
 *   s04 读者写者：为什么读者能并发
 *   s05 读者优先：第一个锁门，最后一个开门
 *   s06 三种策略与饥饿
 *   s07 哲学家就餐：环与破环
 *   s08 一张对照表
 *
 * 素材只有一页讲义（process/problem），所以刀口对着"翻译"这件事：
 * 三道题共用四步，差别只在关系和初值。图版延续《进程图版》的纸、墨、水彩。
 */
export const CpSync: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <Audio
      src={staticFile("shared/bgm.mp3")}
      loop
      volume={(f) => {
        const fin = Math.min(1, f / 90);
        const fout = Math.min(1, (TOTAL_FRAMES - f) / 150);
        return 0.1 * Math.max(0, Math.min(fin, fout));
      }}
    />
    <Series>
      {SCENE_ORDER.map((id) => {
        const Scene = SCENES[id];
        return (
          <Series.Sequence key={id} durationInFrames={SCENE_FRAMES[id]}>
            <Scene />
            <Audio src={staticFile(`cp-sync/${id}.wav`)} />
            <Subs cues={CUES[id]} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
