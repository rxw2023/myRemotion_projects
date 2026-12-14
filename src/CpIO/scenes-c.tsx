import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Card, Head, Tag } from "../shared/cp/parts";
import { SeekChart } from "./seek";
import { CUES } from "./timings";

const Wire: React.FC<{ from: [number, number]; to: [number, number]; at: number; w?: number }> = ({
  from,
  to,
  at,
  w = 1.6,
}) => {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <Cut s={{ pts: [from, to], w, at, dur: 12, opt: { taperIn: 0.06, taperOut: 0.12 } }} />
      <Cut s={{ pts: [polar(to[0], to[1], 9, ang + 152), to, polar(to[0], to[1], 9, ang - 152)], w: w * 1.05, at: at + 10, dur: 4 }} />
    </g>
  );
};

// ==========================================================================
// S08 · 磁盘结构
// ==========================================================================

const D = { cx: 470, cy: 580, r: 228 };

export const S08: React.FC = () => {
  const q = CUES.s08;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · VIII" title="一片盘" sub="Structura Disci" />

        {/* 盘片 */}
        <Cut s={{ pts: ellipsePts(D.cx, D.cy, D.r, D.r, 120), w: 2.4, at: q[0].start, dur: 16, opt: { swell: 0.2 } }} />
        {[0.78, 0.56, 0.34].map((k, i) => (
          <Cut
            key={k}
            s={{ pts: ellipsePts(D.cx, D.cy, D.r * k, D.r * k, 96), w: 1.1, at: q[1].start + i * 4, dur: 12 }}
          />
        ))}
        <Cut s={{ pts: ellipsePts(D.cx, D.cy, 44, 44, 48), w: 1.6, at: q[1].start, dur: 10 }} />

        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * 360) / 8 + 12;
          return (
            <Cut
              key={i}
              s={{ pts: [polar(D.cx, D.cy, 44, a), polar(D.cx, D.cy, D.r, a)], w: 0.8, at: q[1].start + 14 + i * 3, dur: 8 }}
              color={P.inkFaint}
            />
          );
        })}

        {/* 磁臂 */}
        <Cut
          s={{ pts: [[862, 286], [D.cx + 86, D.cy - 132]], w: 4.5, at: q[3].start, dur: 16, opt: { taperIn: 0.35, taperOut: 0.08 } }}
        />
        <Edge shape={rectPts(D.cx + 48, D.cy - 152, 46, 30)} w={2} at={q[3].start + 12} dur={8} />
        <SvgLabel text="磁头" x={D.cx + 112} y={D.cy - 138} at={q[3].start + 16} size={14} fill={P.inkSoft} />

        {/* 标注 */}
        <Cut s={{ pts: [[D.cx - 150, D.cy - 138], [D.cx - 266, D.cy - 186]], w: 0.9, at: q[1].start + 30, dur: 10 }} />
        <SvgLabel text="磁道" x={D.cx - 276} y={D.cy - 190} at={q[1].start + 36} size={16} anchor="end" />
        <Cut s={{ pts: [[D.cx + 196, D.cy + 96], [D.cx + 320, D.cy + 140]], w: 0.9, at: q[1].start + 38, dur: 10 }} />
        <SvgLabel text="扇区" x={D.cx + 330} y={D.cy + 146} at={q[1].start + 44} size={16} />
        <SvgLabel text="（一个扇形小格）" x={D.cx + 330} y={D.cy + 172} at={q[1].start + 48} size={12} font={F.cnKai} fill={P.inkSoft} />

        {/* 三段时间 */}
        <Tag x={880} y={330} at={q[3].start} text="读一次要三段" size={18} />
        {[
          ["寻道", "移动磁臂到目标磁道", 0.52, P.madder],
          ["旋转延迟", "等扇区转过来，平均半圈", 0.32, P.ochre],
          ["传输", "把扇区读出来", 0.16, P.verdigris],
        ].map(([t, s, r, c], i) => {
          const y = 348 + i * 132;
          const w = Number(r) * 900;
          const at = q[3].start + 8 + i * 12;
          return (
            <g key={String(t)}>
              <Tone shape={rectPts(880, y, w, 78)} at={at + 3} spacing={9} angle={52} width={1} flat />
              <Edge shape={rectPts(880, y, w, 78)} w={1.6} at={at} dur={9} />
              <SvgLabel text={String(t)} x={906} y={y + 48} at={at + 5} size={18} halo />
              <SvgLabel text={String(s)} x={906} y={y + 104} at={at + 7} size={13} font={F.cnKai} fill={P.inkSoft} />
              <SvgLabel text={`${Math.round(Number(r) * 100)}%`} x={880 + w + 14} y={y + 48} at={at + 9} size={16} fill={String(c)} />
            </g>
          );
        })}

        <Tag x={880} y={764} at={q[6].start} text="寻道最贵 → 调度算法全在打它的主意" size={17} kai color={P.madder} />

        {/* 柱面 */}
        <Cut s={{ pts: [[150, 856], [1740, 856]], w: 0.6, at: q[7].start, dur: 10 }} />
        <Tag x={160} y={890} at={q[7].start + 4} text="柱面 = 各盘面上半径相同的磁道；按柱面服务，磁臂只动一次" size={14} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S09 · 格式化与分区
// ==========================================================================

export const S09: React.FC = () => {
  const q = CUES.s09;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · IX" title="铺底子" sub="Formatio" />

        {/* 物理格式化 */}
        <Tag x={160} y={316} at={q[1].start} text="物理格式化（低级）" size={18} />
        <Cut s={{ pts: ellipsePts(330, 452, 112, 112, 90), w: 1.8, at: q[1].start + 6, dur: 12 }} />
        {[0.8, 0.58, 0.36].map((k, i) => (
          <Cut key={k} s={{ pts: ellipsePts(330, 452, 112 * k, 112 * k, 80), w: 0.9, at: q[1].start + 10 + i * 3, dur: 9 }} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i * 360) / 6 + 15;
          return <Cut key={i} s={{ pts: [polar(330, 452, 26, a), polar(330, 452, 112, a)], w: 0.6, at: q[1].start + 16 + i * 2, dur: 6 }} color={P.inkFaint} />;
        })}
        <Tag x={160} y={596} at={q[1].start + 24} text="划磁道 · 切扇区 · 写控制信息" size={14} kai color={P.inkSoft} />
        <Tag x={160} y={626} at={q[1].start + 28} text="出厂就做完了" size={13} kai color={P.inkSoft} />

        {/* 逻辑格式化 */}
        <Tag x={560} y={316} at={q[2].start} text="逻辑格式化（高级）" size={18} />
        <Tag x={560} y={346} at={q[2].start + 4} text="在分区里建文件系统" size={13} kai color={P.inkSoft} />
        {[
          ["超级块", 0.16, "os"],
          ["inode 位图", 0.16, "used"],
          ["数据位图", 0.16, "used"],
          ["inode 区", 0.2, "hot"],
          ["数据区", 0.32, "free"],
        ].map(([t, r, k], i) => {
          const w = Number(r) * 480;
          const x = 560 + [0, 0.16, 0.32, 0.48, 0.68][i] * 480;
          const at = q[2].start + 8 + i * 6;
          return (
            <g key={String(t)}>
              {k === "os" ? <Tone shape={rectPts(x, 372, w, 66)} at={at + 3} spacing={8} angle={-44} width={1.1} flat /> : null}
              {k === "used" ? <Tone shape={rectPts(x, 372, w, 66)} at={at + 3} spacing={9} angle={52} width={1} flat /> : null}
              {k === "hot" ? <Tone shape={rectPts(x, 372, w, 66)} at={at + 3} spacing={9} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(x, 372, w, 66)} w={1.3} at={at} dur={7} />
              <SvgLabel text={String(t)} x={x + w / 2} y={414} at={at + 4} size={12} anchor="middle" halo />
            </g>
          );
        })}
        <Tag x={560} y={478} at={q[2].start + 40} text="超级块 · 位图 · inode 区 · 数据区" size={13} kai color={P.inkSoft} />
        <Tag x={560} y={512} at={q[3].start} text="一个管物理表面，一个管逻辑结构" size={14} kai color={P.madder} />

        {/* 分区 */}
        <Cut s={{ pts: [[160, 620], [1740, 620]], w: 0.8, at: q[4].start, dur: 12 }} />
        <Tag x={160} y={660} at={q[4].start + 4} text="分区" size={18} />
        {[
          ["MBR", 0.12],
          ["分区 1", 0.3],
          ["分区 2", 0.28],
          ["分区 3", 0.3],
        ].map(([t, r], i) => {
          const acc = [0, 0.12, 0.42, 0.7][i];
          const x = 160 + acc * 1580;
          const w = Number(r) * 1580;
          const at = q[4].start + 8 + i * 8;
          return (
            <g key={String(t)}>
              <Tone shape={rectPts(x, 678, w, 72)} at={at + 3} spacing={10} angle={i === 0 ? -44 : 52} width={1} flat />
              <Edge shape={rectPts(x, 678, w, 72)} w={1.8} at={at} dur={9} />
              <SvgLabel text={String(t)} x={x + w / 2} y={721} at={at + 5} size={16} anchor="middle" halo />
            </g>
          );
        })}
        <Tag x={160} y={782} at={q[5].start} text="分区表在第一扇区：MBR 4 个主分区 · GPT 128 个" size={15} kai color={P.inkSoft} />
        <Tag x={160} y={814} at={q[6].start} text="坏块：标记出来，绕开它" size={15} kai color={P.madder} />
        <Tag x={160} y={848} at={q[7].start} text="到这一步，磁盘才变成文件系统能用的样子" size={16} kai />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S10 · 引导流程
// ==========================================================================

const BOOT: readonly [string, string][] = [
  ["ROM", "固件先跑，初始化硬件"],
  ["MBR", "第一个扇区，找活动分区"],
  ["引导扇区", "GRUB，装内核"],
  ["初始化程序", "交给内核"],
];

export const S10: React.FC = () => {
  const q = CUES.s10;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · X" title="开机四步" sub="Quattuor Gradus" />

        {/* 磁盘示意 */}
        <Tag x={160} y={310} at={q[1].start} text="磁盘" size={14} kai color={P.inkSoft} />
        {[
          ["MBR", 0, 0.08],
          ["分区 1 · 活动", 0.08, 0.42],
          ["分区 2", 0.5, 0.5],
        ].map(([t, a, r], i) => {
          const x = 160 + Number(a) * 1500;
          const w = Number(r) * 1500;
          const at = q[1].start + 4 + i * 6;
          return (
            <g key={String(t)}>
              <Tone shape={rectPts(x, 326, w, 62)} at={at + 3} spacing={i === 0 ? 4 : 10} angle={i === 0 ? -44 : 52} width={1} flat />
              <Edge shape={rectPts(x, 326, w, 62)} w={1.6} at={at} dur={8} />
              <SvgLabel text={String(t)} x={x + w / 2} y={366} at={at + 4} size={14} anchor="middle" halo />
            </g>
          );
        })}
        <SvgLabel text="第 0 号扇区" x={280} y={414} at={q[1].start + 14} size={12} font={F.cnKai} fill={P.madder} anchor="middle" />

        {/* 四步 */}
        {BOOT.map(([t, s], i) => {
          const x = 160 + i * 420;
          const at = q[i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 4 : 5].start + 10;
          return (
            <g key={t}>
              <Card x={x} y={492} w={360} h={156} at={at} title={t}>
                <Tag x={x + 26} y={592} at={at + 10} text={s} size={14} kai color={P.inkSoft} />
              </Card>
              {i < 3 ? <Wire from={[x + 366, 570]} to={[x + 414, 570]} at={at + 22} w={2} /> : null}
            </g>
          );
        })}

        <Cut s={{ pts: [[160, 726], [1740, 726]], w: 0.8, at: q[6].start, dur: 12 }} />
        <Tag x={160} y={764} at={q[6].start + 4} text="ROM → MBR → 引导扇区 → 初始化程序" size={19} kai />
        <Tag x={160} y={804} at={q[6].start + 10} text="每一步只干一件事：把下一段代码读进内存，然后交权" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S11 · 调度（上）：FCFS 与 SSTF
// ==========================================================================

const FCFS = [100, 55, 58, 39, 18, 90, 160, 150, 38, 184];
const SSTF = [100, 90, 58, 55, 39, 38, 18, 150, 160, 184];

export const S11: React.FC = () => {
  const q = CUES.s11;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · XI" title="先来与最近" sub="FCFS · SSTF" />

        <Tag x={150} y={268} at={q[1].start} text="请求　55 · 58 · 39 · 18 · 90 · 160 · 150 · 38 · 184　　起点 100" size={15} kai color={P.inkSoft} />

        <SeekChart
          x0={150}
          w={740}
          at={q[2].start}
          seq={FCFS}
          label="FCFS"
          sub="按到达顺序"
          total="总移动 498"
          markStart
        />
        <SeekChart
          x0={1000}
          w={740}
          at={q[4].start}
          seq={SSTF}
          label="SSTF"
          sub="每次挑最近的"
          color={P.azurite}
          total="总移动 248"
        />

        <Cut s={{ pts: [[150, 812], [1740, 812]], w: 0.8, at: q[8].start, dur: 10 }} />
        <Tag x={150} y={846} at={q[8].start + 4} text="SSTF 省了一半的移动，但远处的请求可能一直等不到 —— 会饿死" size={15} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};
