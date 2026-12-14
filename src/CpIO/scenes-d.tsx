import React from "react";
import { Sheet, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, ellipsePts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Head, Seal, Tag } from "../shared/cp/parts";
import { SeekChart } from "./seek";
import { CUES } from "./timings";

// ==========================================================================
// S12 · 调度（下）：SCAN 与 C-SCAN
// ==========================================================================

const SCAN = [100, 150, 160, 184, 90, 58, 55, 39, 38, 18];
const CSCAN = [100, 150, 160, 184, 18, 38, 39, 55, 58, 90];

export const S12: React.FC = () => {
  const q = CUES.s12;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · XII" title="电梯与环" sub="SCAN · C-SCAN" />

        <Tag x={150} y={268} at={q[0].start} text="同一组请求，磁头从 100 向内走" size={15} kai color={P.inkSoft} />

        <SeekChart
          x0={150}
          w={740}
          at={q[1].start}
          seq={SCAN}
          label="SCAN"
          sub="走到头再掉头"
          total="总移动 250"
          markStart
        />
        <SeekChart
          x0={1000}
          w={740}
          at={q[4].start}
          seq={CSCAN}
          label="C-SCAN"
          sub="只往一个方向"
          color={P.azurite}
          total="总移动 322"
          dashIdx={3}
        />

        <Cut s={{ pts: [[150, 812], [1740, 812]], w: 0.8, at: q[8].start, dur: 10 }} />
        <Tag x={150} y={846} at={q[8].start + 4} text="灰线是空跑回去的那一趟 —— 多走 72 个磁道，换来每个磁道等待时间一样" size={15} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S13 · 收口
// ==========================================================================

const STEPS = [
  ["三类设备", "块 · 字符 · 网络"],
  ["三种控制", "查询 · 中断 · DMA"],
  ["五层软件", "用户 → 硬件"],
  ["四种调度", "FCFS · SSTF · SCAN · C-SCAN"],
] as const;

export const S13: React.FC = () => {
  const q = CUES.s13;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · XIII" title="一竖一横" sub="Ordo et Via" />

        {/* 一竖：从上到下 */}
        <Cut s={{ pts: [[620, 300], [620, 640]], w: 2, at: q[0].start, dur: 18, opt: { swell: 0.2 } }} />
        {STEPS.map(([t, s], i) => {
          const y = 300 + i * 112;
          const at = q[0].start + 6 + i * 10;
          return (
            <g key={t}>
              <Cut s={{ pts: ellipsePts(620, y + 20, 9, 9, 20), w: 2.2, at, dur: 6 }} />
              <SvgLabel text={t} x={646} y={y + 26} at={at + 4} size={22} />
              <SvgLabel text={s} x={820} y={y + 26} at={at + 7} size={14} font={F.cnKai} fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 缓冲与分配 */}
        <Cut s={{ pts: [[1060, 300], [1060, 640]], w: 0.8, at: q[1].start, dur: 12 }} />
        <Tag x={1120} y={330} at={q[1].start + 4} text="缓冲" size={20} />
        <Tag x={1120} y={368} at={q[1].start + 8} text="单 · 双 · 循环 · 池" size={15} kai color={P.inkSoft} />
        <Tag x={1120} y={412} at={q[1].start + 14} text="让等待重叠" size={14} kai color={P.madder} />

        <Tag x={1120} y={506} at={q[2].start} text="分配与假脱机" size={20} />
        <Tag x={1120} y={544} at={q[2].start + 4} text="DCT · LUT · SPOOLing" size={15} kai color={P.inkSoft} />
        <Tag x={1120} y={588} at={q[2].start + 10} text="让独占变共享" size={14} kai color={P.madder} />

        {/* 磁盘三步 */}
        <Cut s={{ pts: [[240, 700], [1680, 700]], w: 0.8, at: q[3].start, dur: 12 }} />
        <Tag x={240} y={740} at={q[3].start + 4} text="磁盘三步" size={17} kai color={P.inkSoft} />
        {["寻道", "旋转", "传输"].map((t, i) => (
          <Tag key={t} x={520 + i * 260} y={742} at={q[3].start + 8 + i * 6} text={t} size={22} />
        ))}
        <Tag x={1300} y={742} at={q[3].start + 26} text="寻道最贵" size={16} kai color={P.madder} />

        {/* 一句话 */}
        <Tag x={960} y={806} at={q[4].start + 6} text="用最少的磁臂移动，服务最多的请求" size={26} anchor="middle" kai />

        <CutText text="machina, memoria, motus" x={960} y={852} at={q[5].start} size={20} font={F.script} color={P.inkSoft} anchor="middle" />

        <Seal cx={1640} cy={300} r={62} at={q[5].start + 10} text="操作系统" />
      </svg>

      <Colophon at={q[5].start + 24} />
    </Sheet>
  );
};
