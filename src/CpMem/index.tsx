import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { Subs } from "../shared/cp/subs";
import { S00, S01, S02, S03 } from "./scenes-a";
import { S04, S05, S06, S07 } from "./scenes-b";
import { S08, S09, S10 } from "./scenes-c";
import { S11, S12 } from "./scenes-d";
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
  s09: S09,
  s10: S10,
  s11: S11,
  s12: S12,
};

export const TOTAL_FRAMES = SCENE_ORDER.reduce((a, id) => a + SCENE_FRAMES[id], 0);

/**
 * 《操作系统 · 内存图版》— 408 操作系统 · 铜版画
 *
 *   s00 序：虚拟地址 → 页表 → 物理页框
 *   s01 四件事：隔离 / 转换 / 保护 / 利用率
 *   s02 单一连续 + 固定分区（内部碎片）
 *   s03 动态分区（外部碎片、紧凑）
 *   s04 四种适应算法
 *   s05 页式
 *   s06 段式
 *   s07 段页式
 *   s08 虚拟存储器
 *   s09 驻留集与抖动
 *   s10 FIFO / OPT / LRU
 *   s11 Clock / 改进型 / LFU
 *   s12 收口：一条线
 *
 * 素材两页：concepts 讲"怎么分"，management 讲"怎么换"。
 * 前半用一条演进线（连续→离散→虚拟），后半用一条引用串把三种算法并排跑一遍。
 */
export const CpMem: React.FC = () => (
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
            <Audio src={staticFile(`cp-mem/${id}.wav`)} />
            <Subs cues={CUES[id]} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
