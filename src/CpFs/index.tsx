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
 * 《操作系统 · 文件图版》— 408 操作系统 · 铜版画（第五期）
 *
 *   s00 序：一条路径，三层结构
 *   s01 目录项 / inode / 数据块
 *   s02 inode 记什么、不记什么
 *   s03 fd 表 / 系统打开表 / inode 表
 *   s04 五个系统调用（延迟写、预读）
 *   s05 逻辑结构
 *   s06 物理结构：连续 / 链式 / FAT
 *   s07 物理结构：索引 / 多级 / 混合
 *   s08 目录与路径解析
 *   s09 硬链接 / 软链接
 *   s10 扇区 / 盘块 / 分区 / 超级块
 *   s11 空闲表 / 链表 / 位图 / 成组链接
 *   s12 VFS 与挂载
 *   s13 收口：一条路径
 *
 * 素材三页：file 讲怎么记与怎么存，dir 讲名字怎么管，file_system 讲整盘怎么铺。
 */
export const CpFs: React.FC = () => (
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
            <Audio src={staticFile(`cp-fs/${id}.wav`)} />
            <Subs cues={CUES[id]} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
