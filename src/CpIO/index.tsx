import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { Subs } from "../shared/cp/subs";
import { S00, S01, S02, S03 } from "./scenes-a";
import { S04, S05, S06, S07 } from "./scenes-b";
import { S08, S09, S10, S11 } from "./scenes-c";
import { S12, S13 } from "./scenes-d";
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
  s13: S13,
};

export const TOTAL_FRAMES = SCENE_ORDER.reduce((a, id) => a + SCENE_FRAMES[id], 0);

/**
 * 《操作系统 · 设备图版》— 408 操作系统 · 铜版画（第六期，收官）
 *
 *   s00 序：CPU — 控制器 — 设备
 *   s01 三类接口：块 / 字符 / 网络
 *   s02 三种控制：查询 / 中断 / DMA
 *   s03 五层软件
 *   s04 单缓冲 / 双缓冲
 *   s05 循环缓冲 / 缓冲池
 *   s06 设备分配：DCT / LUT
 *   s07 SPOOLing
 *   s08 磁盘结构：磁道 / 扇区 / 三段访问时间
 *   s09 物理格式化 / 分区 / 逻辑格式化
 *   s10 引导流程：ROM → MBR → 引导扇区 → 初始化
 *   s11 FCFS / SSTF
 *   s12 SCAN / C-SCAN
 *   s13 收口
 *
 * 素材三页：devices 讲怎么接，management 讲怎么管，disks 讲怎么调度。
 * 前八幕一条竖线（设备 → 控制 → 软件 → 缓冲 → 分配 → 盘），后四幕一台调度机器。
 */
export const CpIO: React.FC = () => (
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
            <Audio src={staticFile(`cp-io/${id}.wav`)} />
            <Subs cues={CUES[id]} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
