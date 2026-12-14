import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Head, Table, Tag } from "../shared/cp/parts";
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
// S04 · 单缓冲与双缓冲
// ==========================================================================

const X0 = 520;
const UW = 11.6; // 每秒一格：100 → 1160px

const Slot: React.FC<{
  t0: number;
  t1: number;
  y: number;
  at: number;
  label: string;
  kind: "dev" | "cpu";
}> = ({ t0, t1, y, at, label, kind }) => {
  const x = X0 + t0 * UW;
  const w = (t1 - t0) * UW;
  const shape = rectPts(x, y, w, 56);
  return (
    <g>
      <Tone shape={shape} at={at} spacing={kind === "dev" ? 6 : 9} angle={kind === "dev" ? -44 : 52} width={1} flat />
      <Edge shape={shape} w={1.6} at={at} dur={8} />
      <SvgLabel text={label} x={x + w / 2} y={y + 35} at={at + 5} size={14} anchor="middle" halo />
    </g>
  );
};

export const S04: React.FC = () => {
  const q = CUES.s04;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · IV" title="一块垫子" sub="Unus et Duo" />

        {/* 单缓冲 */}
        <Tag x={150} y={300} at={q[1].start} text="单缓冲" size={22} />
        <Tag x={150} y={330} at={q[1].start + 4} text="写的时候不能读" size={13} kai color={P.inkSoft} />

        <SvgLabel text="设备" x={500} y={386} at={q[1].start + 8} size={13} anchor="end" fill={P.inkSoft} />
        <SvgLabel text="CPU" x={500} y={462} at={q[1].start + 8} size={13} anchor="end" fill={P.inkSoft} />

        <Slot t0={0} t1={25} y={358} at={q[1].start + 10} label="写块 1" kind="dev" />
        <Slot t0={45} t1={70} y={358} at={q[1].start + 22} label="写块 2" kind="dev" />
        <Slot t0={25} t1={45} y={434} at={q[2].start} label="处理 1" kind="cpu" />
        <Slot t0={70} t1={90} y={434} at={q[2].start + 8} label="处理 2" kind="cpu" />

        <SvgLabel text="串行：总时间 = 两者相加" x={1320} y={522} at={q[3].start} size={15} font={F.cnKai} fill={P.madder} />

        {/* 双缓冲 */}
        <Cut s={{ pts: [[150, 536], [1740, 536]], w: 0.8, at: q[4].start, dur: 12 }} />
        <Tag x={150} y={578} at={q[4].start + 4} text="双缓冲" size={22} />
        <Tag x={150} y={608} at={q[4].start + 8} text="一格在写，一格在读" size={13} kai color={P.inkSoft} />

        <SvgLabel text="设备" x={500} y={664} at={q[4].start + 10} size={13} anchor="end" fill={P.inkSoft} />
        <SvgLabel text="CPU" x={500} y={740} at={q[4].start + 10} size={13} anchor="end" fill={P.inkSoft} />

        <Slot t0={0} t1={25} y={636} at={q[4].start + 12} label="写块 1" kind="dev" />
        <Slot t0={25} t1={50} y={636} at={q[4].start + 18} label="写块 2" kind="dev" />
        <Slot t0={50} t1={75} y={636} at={q[4].start + 24} label="写块 3" kind="dev" />
        <Slot t0={25} t1={45} y={712} at={q[5].start} label="处理 1" kind="cpu" />
        <Slot t0={50} t1={70} y={712} at={q[5].start + 6} label="处理 2" kind="cpu" />
        <Slot t0={75} t1={95} y={712} at={q[5].start + 12} label="处理 3" kind="cpu" />

        {/* 并行竖线 */}
        {[25, 50].map((t, i) => (
          <Cut
            key={t}
            s={{ pts: [[X0 + t * UW, 630], [X0 + t * UW, 774]], w: 0.8, at: q[5].start + 18 + i * 6, dur: 8 }}
            color={P.verdigris}
          />
        ))}
        <SvgLabel text="上下重叠 = 并行" x={1320} y={800} at={q[5].start + 26} size={15} font={F.cnKai} fill={P.verdigris} />

        <Cut s={{ pts: [[150, 812], [1740, 812]], w: 0.8, at: q[6].start, dur: 10 }} />
        <Tag x={150} y={846} at={q[6].start + 4} text="缓冲不是让设备变快，是让等待重叠" size={18} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 循环缓冲与缓冲池
// ==========================================================================

const RING = { cx: 520, cy: 560, r: 186 };

export const S05: React.FC = () => {
  const q = CUES.s05;
  const N = 8;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · V" title="环与池" sub="Circulus et Lacus" />

        {/* 环 */}
        <Tag x={180} y={330} at={q[1].start} text="循环缓冲" size={22} />
        <Tag x={180} y={360} at={q[1].start + 4} text="写到尾就绕回头" size={13} kai color={P.inkSoft} />

        {Array.from({ length: N }).map((_, i) => {
          const a = -90 + (i * 360) / N;
          const p = polar(RING.cx, RING.cy, RING.r, a);
          const at = q[1].start + 8 + i * 4;
          const filled = i < 5;
          return (
            <g key={i}>
              {filled ? (
                <Tone
                  shape={rectPts(p[0] - 44, p[1] - 26, 88, 52)}
                  at={at + 3}
                  spacing={6}
                  angle={52}
                  width={1}
                  flat
                />
              ) : null}
              <Edge shape={rectPts(p[0] - 44, p[1] - 26, 88, 52)} w={1.5} at={at} dur={7} />
              <SvgLabel text={`b${i}`} x={p[0]} y={p[1] + 6} at={at + 4} size={15} anchor="middle" halo={filled} />
            </g>
          );
        })}

        {/* 读写指针 */}
        <Cut s={{ pts: [[RING.cx - 8, RING.cy], [RING.cx + 8, RING.cy]], w: 1.4, at: q[2].start, dur: 6 }} />
        <Wire from={[RING.cx, RING.cy + 22]} to={[RING.cx, RING.cy + 108]} at={q[2].start + 6} w={1.6} />
        <SvgLabel text="写指针" x={RING.cx + 14} y={RING.cy + 96} at={q[2].start + 10} size={13} anchor="start" fill={P.madder} />
        <Wire from={[RING.cx - 40, RING.cy - 40]} to={[RING.cx - 128, RING.cy - 128]} at={q[2].start + 14} w={1.6} />
        <SvgLabel text="读指针" x={RING.cx - 138} y={RING.cy - 132} at={q[2].start + 18} size={13} anchor="end" fill={P.verdigris} />

        <Tag x={180} y={790} at={q[3].start} text="只要写指针没追上读指针，就能接着写" size={15} kai color={P.inkSoft} />

        {/* 缓冲池 */}
        <Cut s={{ pts: [[940, 316], [940, 820]], w: 0.8, at: q[4].start, dur: 14 }} />
        <Tag x={1010} y={330} at={q[4].start + 4} text="缓冲池" size={22} />
        <Tag x={1010} y={360} at={q[4].start + 8} text="全系统共用的一组缓冲" size={13} kai color={P.inkSoft} />

        {Array.from({ length: 9 }).map((_, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const x = 1010 + c * 172;
          const y = 400 + r * 132;
          const at = q[4].start + 12 + i * 4;
          const busy = i === 1 || i === 4 || i === 6;
          return (
            <g key={i}>
              {busy ? <Tone shape={rectPts(x, y, 156, 108)} at={at + 3} spacing={8} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(x, y, 156, 108)} w={busy ? 2 : 1.2} at={at} dur={8} />
              <SvgLabel text={busy ? "占用" : "空闲"} x={x + 78} y={y + 62} at={at + 5} size={16} anchor="middle" fill={busy ? P.ink : P.verdigris} halo={busy} />
            </g>
          );
        })}

        <Tag x={1010} y={800} at={q[5].start} text="申请 · 归还 · 池空就等" size={15} kai color={P.inkSoft} />
        <Tag x={1010} y={836} at={q[6].start} text="一层层加上去，复杂度也是" size={14} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S06 · 设备分配
// ==========================================================================

export const S06: React.FC = () => {
  const q = CUES.s06;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · VI" title="谁在用" sub="Distributio" />

        {/* DCT */}
        <Tag x={150} y={326} at={q[1].start} text="设备控制表 DCT" size={16} kai color={P.inkSoft} />
        <Table
          x={150}
          y={344}
          colW={[140, 100, 140, 120]}
          head={["设备", "状态", "等待队列", "控制器"]}
          rows={[
            ["PRN0", "忙", "P3 · P7", "ctl-1"],
            ["sda", "闲", "—", "ctl-2"],
            ["kbd", "闲", "—", "ctl-3"],
          ]}
          at={q[1].start + 4}
          rowH={54}
          headH={38}
          size={15}
          mark={[0]}
        />
        <Tag x={150} y={548} at={q[1].start + 30} text="每个设备一张：状态 · 队列 · 控制器" size={13} kai color={P.inkSoft} />

        {/* LUT */}
        <Tag x={820} y={326} at={q[5].start} text="逻辑设备表 LUT" size={16} kai color={P.inkSoft} />
        <Table
          x={820}
          y={344}
          colW={[190, 190]}
          head={["逻辑名", "物理名"]}
          rows={[
            ["打印机", "PRN0"],
            ["磁盘", "sda"],
            ["终端", "pty1"],
          ]}
          at={q[5].start + 4}
          rowH={54}
          headH={38}
          size={15}
        />
        <Wire from={[1310, 372]} to={[1370, 372]} at={q[5].start + 18} w={1.6} />
        <Tag x={820} y={548} at={q[6].start} text="用户说名字，内核认设备" size={13} kai color={P.inkSoft} />

        {/* 三种使用方式 */}
        <Tag x={1400} y={326} at={q[7].start} text="使用方式" size={16} kai color={P.inkSoft} />
        {["独占", "共享", "虚拟（假脱机）"].map((t, i) => {
          const y = 344 + i * 72;
          const at = q[7].start + 6 + i * 8;
          return (
            <g key={t}>
              <Edge shape={rectPts(1400, y, 300, 58)} w={1.5} at={at} dur={8} />
              <SvgLabel text={t} x={1550} y={y + 37} at={at + 4} size={16} anchor="middle" />
            </g>
          );
        })}

        {/* 分配时机 */}
        <Cut s={{ pts: [[150, 614], [1740, 614]], w: 0.8, at: q[2].start, dur: 12 }} />
        <Tag x={150} y={652} at={q[2].start + 4} text="分配时机" size={15} kai color={P.inkSoft} />
        <Tag x={420} y={652} at={q[2].start + 8} text="静态：作业一开始就要，跑完才还" size={16} kai />
        <Tag x={1060} y={652} at={q[3].start} text="动态：用时才要，用完立刻还" size={16} kai color={P.verdigris} />
        <Tag x={150} y={700} at={q[4].start} text="动态分配利用率高，但要判断安全性 —— 不安全就可能死锁" size={15} kai color={P.madder} />
        <Tag x={150} y={748} at={q[7].start + 20} text="独占 / 共享 / 虚拟：同一台设备，三种被占用的方式" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S07 · SPOOLing
// ==========================================================================

export const S07: React.FC = () => {
  const q = CUES.s07;
  const procs = ["字处理", "报表", "网页"];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · VII" title="假脱机" sub="SPOOLing" />

        {/* 用户进程 */}
        <Tag x={150} y={330} at={q[0].start} text="用户进程" size={15} kai color={P.inkSoft} />
        {procs.map((t, i) => {
          const y = 356 + i * 104;
          const at = q[0].start + 6 + i * 8;
          return (
            <g key={t}>
              <Edge shape={rectPts(150, y, 230, 76)} w={1.6} at={at} dur={8} />
              <SvgLabel text={t} x={265} y={y + 46} at={at + 4} size={17} anchor="middle" />
              <Wire from={[386, y + 38]} to={[520, y + 38]} at={at + 10} w={1.5} />
            </g>
          );
        })}

        {/* 输出井 */}
        <Tag x={540} y={330} at={q[1].start} text="磁盘 · 输出井" size={15} kai color={P.inkSoft} />
        <Edge shape={rectPts(540, 352, 380, 330)} w={2.2} at={q[1].start + 4} dur={12} double />
        {["任务 A", "任务 B", "任务 C"].map((t, i) => {
          const y = 372 + i * 100;
          const at = q[2].start + i * 8;
          return (
            <g key={t}>
              <Tone shape={rectPts(560, y, 340, 78)} at={at + 3} spacing={8} angle={52} width={1} flat />
              <Edge shape={rectPts(560, y, 340, 78)} w={1.4} at={at} dur={7} />
              <SvgLabel text={t} x={590} y={y + 46} at={at + 5} size={15} halo />
            </g>
          );
        })}
        <SvgLabel text="排队" x={730} y={664} at={q[2].start + 30} size={13} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        {/* 守护进程 */}
        <Wire from={[926, 500]} to={[1040, 500]} at={q[3].start} w={1.6} />
        <Edge shape={rectPts(1050, 440, 250, 120)} w={2} at={q[3].start + 6} dur={10} double />
        <SvgLabel text="守护进程" x={1175} y={488} at={q[3].start + 12} size={18} anchor="middle" />
        <SvgLabel text="按顺序取" x={1175} y={520} at={q[3].start + 16} size={13} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        {/* 打印机 */}
        <Wire from={[1306, 500]} to={[1420, 500]} at={q[3].start + 20} w={1.6} />
        <Edge shape={rectPts(1430, 420, 260, 160)} w={2.4} at={q[3].start + 24} dur={12} double />
        <SvgLabel text="打印机" x={1560} y={490} at={q[3].start + 30} size={20} anchor="middle" />
        <SvgLabel text="独占设备" x={1560} y={524} at={q[3].start + 34} size={13} font={F.cnKai} fill={P.madder} anchor="middle" />

        {/* 结论 */}
        <Cut s={{ pts: [[150, 736], [1740, 736]], w: 0.8, at: q[4].start, dur: 12 }} />
        <Tag x={150} y={774} at={q[4].start + 4} text="提交完就能走，不用等纸出来" size={17} kai color={P.verdigris} />
        <Tag x={150} y={812} at={q[5].start} text="一台独占设备 → 被改造成共享设备" size={18} kai />
        <Tag x={150} y={850} at={q[6].start} text="代价：磁盘空间 + 一个一直在跑的后台程序" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
