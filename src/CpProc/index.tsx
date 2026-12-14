import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { Subs } from "../shared/cp/subs";
import { S00, S01, S02 } from "./scenes-a";
import { S03, S04, S05 } from "./scenes-b";
import { S06, S07, S08 } from "./scenes-c";
import { S09, S10 } from "./scenes-d";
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
};

export const TOTAL_FRAMES = SCENE_ORDER.reduce((a, id) => a + SCENE_FRAMES[id], 0);

/**
 * 《操作系统 · 进程图版》— 408 操作系统 · 铜版画（Copperplate Engraving）
 *
 *   s00 序：五张底稿
 *   s01 进程：程序 / 进程 / PCB
 *   s02 派生：fork / COW / exec / 僵尸孤儿 / 地址空间
 *   s03 状态：五态转换 + 线程
 *   s04 调度：五个量 / 三级调度 / 抢占
 *   s05 算法：FCFS / SJF / RR / MLFQ + 切换开销
 *   s06 同步：临界区 / 四种实现 / 两个错法
 *   s07 原子：TAS / CAS / 自旋锁 / 信号量 P V
 *   s08 经典：四步法 / 生产者消费者 / 管程
 *   s09 死锁：四条件 / 预防 / 银行家
 *   s10 收口：资源分配图 / 解除 / 五张图版
 *
 * 接上一期《三张图版》最后一句"下一张图版，从进程开始"。
 * 全片一种笔（被雕刀推开的变宽线）、一种色（印完手上的水彩）；
 * 字幕不淡入，是印上去的；底噪是一张旧唱片式的 BGM，压在旁白下面。
 */
export const CpProc: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <Audio
      src={staticFile("shared/bgm.mp3")}
      loop
      volume={(f) => {
        const fin = Math.min(1, f / 90);
        const fout = Math.min(1, (TOTAL_FRAMES - f) / 150);
        return 0.12 * Math.max(0, Math.min(fin, fout));
      }}
    />
    <Series>
      {SCENE_ORDER.map((id) => {
        const Scene = SCENES[id];
        return (
          <Series.Sequence key={id} durationInFrames={SCENE_FRAMES[id]}>
            <Scene />
            <Audio src={staticFile(`cp-proc/${id}.wav`)} />
            <Subs cues={CUES[id]} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
