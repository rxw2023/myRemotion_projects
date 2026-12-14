import React, { useMemo } from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, curve, ellipsePts, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Badge, Card, Elbow, Head, Node, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S03 · 五态转换 + 线程
// ==========================================================================

const ST = {
  nw: { cx: 200, cy: 400, r: 44 },
  rd: { cx: 480, cy: 400, r: 52 },
  rn: { cx: 760, cy: 400, r: 52 },
  bl: { cx: 620, cy: 600, r: 52 },
  ed: { cx: 1020, cy: 400, r: 42 },
};

export const S03: React.FC = () => {
  const q = CUES.s03;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · III" title="状态与线程" sub="Status et Fila" />

        {/* 五个状态 */}
        <Tag x={150} y={268} at={2} text="一、五态" size={17} kai color={P.inkSoft} />
        {[
          { p: ST.nw, t: "创建", s: "new" },
          { p: ST.rd, t: "就绪", s: "ready" },
          { p: ST.rn, t: "运行", s: "running" },
          { p: ST.bl, t: "阻塞", s: "blocked" },
          { p: ST.ed, t: "终止", s: "terminated" },
        ].map((n, i) => (
          <Node key={n.t} {...n.p} at={8 + i * 12} label={n.t} sub={n.s} labelSize={n.p.r > 48 ? 22 : 19} />
        ))}

        {/* 创建 → 就绪 */}
        <Elbow from={[246, 400]} to={[424, 400]} at={q[0].start + 70} w={1.7} />
        {/* 就绪 → 运行 */}
        <Elbow from={[534, 400]} to={[704, 400]} at={q[1].start} w={1.9} label="调度" labelSize={14} />
        {/* 运行 → 就绪（时间片 / 抢占）：上方回线 */}
        <Cut s={{ pts: [[760, 346], [760, 286]], w: 1.6, at: q[1].start + 10, dur: 8 }} />
        <Cut s={{ pts: [[760, 286], [480, 286]], w: 1.6, at: q[1].start + 16, dur: 14, opt: { taperIn: 0.12, taperOut: 0.12 } }} />
        <Elbow from={[480, 286]} to={[480, 344]} at={q[1].start + 26} first="h" w={1.6} />
        <Tag x={620} y={272} at={q[1].start + 30} text="时间片完 / 被抢占" size={14} anchor="middle" kai color={P.inkSoft} />
        {/* 运行 → 终止 */}
        <Elbow from={[814, 400]} to={[974, 400]} at={q[2].start} w={1.7} />
        <Tag x={894} y={380} at={q[2].start + 10} text="结束" size={14} anchor="middle" kai color={P.inkSoft} />
        {/* 运行 → 阻塞 */}
        <Cut
          s={{
            pts: curve([[734, 440], [700, 500], [664, 552]], false, 8),
            w: 1.7,
            at: q[2].start + 8,
            dur: 12,
            opt: { taperIn: 0.08, taperOut: 0.12 },
          }}
        />
        <Cut s={{ pts: [[672, 548], [664, 552], [666, 542]], w: 1.8, at: q[2].start + 20, dur: 4 }} />
        <Tag x={742} y={512} at={q[2].start + 22} text="等 I/O · 等锁" size={14} kai color={P.inkSoft} />
        {/* 阻塞 → 就绪 */}
        <Cut
          s={{
            pts: curve([[576, 566], [510, 512], [488, 456]], false, 8),
            w: 1.9,
            at: q[3].start,
            dur: 12,
            opt: { taperIn: 0.08, taperOut: 0.12 },
          }}
        />
        <Cut s={{ pts: [[482, 462], [488, 456], [496, 464]], w: 1.9, at: q[3].start + 12, dur: 4 }} />
        <Tag x={494} y={566} at={q[3].start + 14} text="事件到达 · 唤醒" size={14} kai color={P.inkSoft} anchor="end" />

        {/* 阻塞不能直接转运行 */}
        <Cut
          s={{
            pts: curve([[640, 654], [740, 690], [800, 630]], false, 8),
            w: 1.4,
            at: q[4].start,
            dur: 14,
            opt: { taperIn: 0.1, taperOut: 0.2 },
          }}
        />
        <SvgLabel text="×" x={748} y={702} at={q[4].start + 12} size={26} font={F.roman} anchor="middle" />
        <Tag x={790} y={686} at={q[4].start + 16} text="阻塞不直接转运行，必须先回就绪队列" size={14} kai color={P.inkSoft} />

        {/* 右半：进程与线程 */}
        <Tag x={1180} y={268} at={q[6].start} text="二、线程：进程里的执行流" size={17} kai color={P.inkSoft} />
        <Edge shape={rectPts(1180, 288, 600, 340)} w={3} at={q[6].start + 6} dur={20} double />
        <SvgLabel text="进程 = 资源边界" x={1198} y={320} at={q[6].start + 16} size={18} font={F.cn} />

        {/* 共享区（不填色，免得压字） */}
        <Edge shape={rectPts(1200, 340, 560, 54)} w={1.7} at={q[7].start} dur={12} />
        <SvgLabel text="共享：代码 · 数据 · 全局变量 · 堆 · 文件" x={1216} y={374} at={q[7].start + 8} size={16} font={F.cn} />

        {/* 三个线程 */}
        {["主线程", "线程 2", "线程 3"].map((t, i) => {
          const at = q[8].start - 40 + i * 14;
          const x = 1200 + i * 192;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 414, 176, 186)} w={2} at={at} dur={14} />
              <Tag x={x + 88} y={446} at={at + 6} text={t} size={17} anchor="middle" />
              <Cut s={{ pts: [[x + 16, 462], [x + 160, 462]], w: 1, at: at + 8, dur: 8 }} />
              {["PC", "寄存器", "栈"].map((r, k) => (
                <g key={r}>
                  <Cut s={{ pts: [[x + 22, 492 + k * 36], [x + 34, 492 + k * 36]], w: 1.6, at: at + 12 + k * 5, dur: 4 }} />
                  <Tag x={x + 44} y={498 + k * 36} at={at + 13 + k * 5} text={r} size={14} kai color={P.inkSoft} />
                </g>
              ))}
            </g>
          );
        })}
        <SvgLabel text="私有" x={1764} y={640} at={q[8].start + 50} size={14} font={F.cnKai} anchor="end" fill={P.inkSoft} />

        {/* PCB : TCB */}
        <Edge shape={rectPts(1180, 664, 288, 150)} w={2.2} at={q[9].start} dur={14} />
        <SvgLabel text="PCB" x={1198} y={700} at={q[9].start + 6} size={21} font={F.roman} />
        <Tag x={1198} y={734} at={q[9].start + 10} text="一进程一份 · 管资源" size={14} kai color={P.inkSoft} />
        <Tag x={1198} y={764} at={q[9].start + 14} text="地址空间 / 文件 / 权限" size={13} kai color={P.inkSoft} />

        <Edge shape={rectPts(1520, 664, 260, 150)} w={2.2} at={q[9].start + 10} dur={14} />
        <SvgLabel text="TCB" x={1538} y={700} at={q[9].start + 16} size={21} font={F.roman} />
        <Tag x={1538} y={734} at={q[9].start + 20} text="一线程一份 · 管现场" size={14} kai color={P.inkSoft} />
        <Tag x={1538} y={764} at={q[9].start + 24} text="PC / 寄存器 / 栈 / 状态" size={13} kai color={P.inkSoft} />

        <SvgLabel text="1 : N" x={1494} y={744} at={q[9].start + 28} size={22} font={F.italic} anchor="middle" italic />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S04 · 调度指标 + 三级调度
// ==========================================================================

const AX = { x: 236, y: 432, w: 1240 };
const xAt = (v: number) => AX.x + (v / 12) * AX.w;

export const S04: React.FC = () => {
  const q = CUES.s04;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · IV" title="调度的量" sub="Mensurae Schedulationis" />

        {/* 时间轴 */}
        <Cut s={{ pts: [[AX.x - 20, AX.y], [AX.x + AX.w + 34, AX.y]], w: 2, at: 4, dur: 20, opt: { swell: 0.24 } }} />
        {[0, 2, 4, 6, 8, 10, 12].map((t, i) => (
          <g key={t}>
            <Cut s={{ pts: [[xAt(t), AX.y - 7], [xAt(t), AX.y + 7]], w: 1.05, at: 10 + i, dur: 4 }} />
            <SvgLabel text={String(t)} x={xAt(t)} y={AX.y + 28} at={14 + i} size={15} anchor="middle" fill={P.inkSoft} />
          </g>
        ))}
        <SvgLabel text="t" x={AX.x + AX.w + 52} y={AX.y + 5} at={26} size={17} italic fill={P.inkSoft} />

        {/* 一段执行：AT=0，等 2 格，跑 8 格 */}
        <Tag x={AX.x} y={330} at={q[1].start} text="一个进程的时间账" size={18} kai color={P.inkSoft} />

        {/* 等待段 */}
        <Edge shape={rectPts(xAt(0), 388, xAt(2) - xAt(0), 56)} w={1.5} at={q[1].start + 6} dur={10} />
        <Tone shape={rectPts(xAt(0), 388, xAt(2) - xAt(0), 56)} at={q[1].start + 10} spacing={7} angle={-44} width={1} flat />
        <SvgLabel text="WT" x={(xAt(0) + xAt(2)) / 2} y={380} at={q[1].start + 14} size={16} anchor="middle" />

        {/* 执行段 */}
        <Edge shape={rectPts(xAt(2), 388, xAt(10) - xAt(2), 56)} w={1.9} at={q[1].start + 10} dur={14} />
        <Tone shape={rectPts(xAt(2), 388, xAt(10) - xAt(2), 56)} at={q[1].start + 16} spacing={8} angle={52} width={1.2} flat />
        <SvgLabel text="BT = 8" x={(xAt(2) + xAt(10)) / 2} y={422} at={q[1].start + 22} size={18} anchor="middle" fill={P.paperLight} />

        {/* 四个刻度标记 */}
        <Cut s={{ pts: [[xAt(0), 372], [xAt(0), 466]], w: 1.2, at: q[1].start + 2, dur: 8 }} />
        <SvgLabel text="AT" x={xAt(0) - 8} y={368} at={q[1].start + 4} size={16} anchor="end" />
        <Cut s={{ pts: [[xAt(10), 372], [xAt(10), 466]], w: 1.2, at: q[1].start + 4, dur: 8 }} />
        <SvgLabel text="CT" x={xAt(10) + 8} y={368} at={q[1].start + 6} size={16} />

        {/* 周转：从 AT 到 CT 的长线 */}
        <Cut s={{ pts: [[xAt(0), 486], [xAt(10), 486]], w: 1.6, at: q[2].start, dur: 14, opt: { swell: 0.2 } }} />
        <Cut s={{ pts: [[xAt(0), 478], [xAt(0), 494]], w: 1.4, at: q[2].start + 2, dur: 4 }} />
        <Cut s={{ pts: [[xAt(10), 478], [xAt(10), 494]], w: 1.4, at: q[2].start + 4, dur: 4 }} />
        <SvgLabel text="TAT = CT − AT = WT + BT" x={(xAt(0) + xAt(10)) / 2} y={516} at={q[2].start + 10} size={19} anchor="middle" />

        {/* 系统层面 */}
        <Edge shape={rectPts(1520, 388, 250, 128)} w={1.8} at={q[3].start} dur={14} />
        <Tag x={1538} y={418} at={q[3].start + 6} text="系统层面" size={17} />
        <Tag x={1538} y={452} at={q[3].start + 10} text="CPU 利用率" size={15} kai />
        <Tag x={1538} y={482} at={q[3].start + 14} text="系统吞吐量" size={15} kai />

        {/* 三级调度 */}
        <Tag x={236} y={590} at={q[4].start} text="三级调度" size={18} kai color={P.inkSoft} />

        <Card x={210} y={616} w={280} h={150} at={q[4].start + 8} title="作业池" sub="磁盘上的后备作业">
          <Tag x={226} y={726} at={q[4].start + 16} text="高级调度 · 长程" size={14} kai color={P.inkSoft} />
        </Card>

        <Card x={610} y={616} w={310} h={150} at={q[4].start + 12} title="内存 · 就绪队列" sub="processus parati">
          <Tag x={626} y={726} at={q[4].start + 20} text="初级调度 · 短程" size={14} kai color={P.inkSoft} />
        </Card>

        <Edge shape={rectPts(610, 820, 310, 64)} w={1.6} at={q[4].start + 20} dur={12} />
        <SvgLabel text="挂起区（磁盘）" x={765} y={858} at={q[4].start + 26} size={16} anchor="middle" fill={P.inkSoft} />

        <Elbow from={[492, 690]} to={[604, 690]} at={q[4].start + 24} label="高级" labelSize={14} />
        <Elbow from={[700, 770]} to={[700, 816]} at={q[4].start + 30} first="v" w={1.4} />
        <Elbow from={[840, 816]} to={[840, 770]} at={q[4].start + 34} first="v" w={1.4} />
        <SvgLabel text="中级 · 挂起与恢复" x={940} y={858} at={q[4].start + 38} size={14} fill={P.inkSoft} />

        {/* CPU */}
        <Cut s={{ pts: ellipsePts(1082, 690, 76, 76, 72), w: 2.8, at: q[4].start + 34, dur: 16, opt: { swell: 0.2 } }} />
        <SvgLabel text="CPU" x={1082} y={698} at={q[4].start + 42} size={24} anchor="middle" tracking={2} />
        <Elbow from={[922, 690]} to={[1000, 690]} at={q[4].start + 38} label="初级" labelSize={14} />

        <Tag x={1082} y={800} at={q[5].start} text="最频繁" size={16} anchor="middle" kai color={P.inkSoft} />
        <Tag x={1082} y={826} at={q[5].start + 4} text="几十毫秒一次" size={14} anchor="middle" kai color={P.inkSoft} />

        {/* 时机与抢占 */}
        <Tag x={1240} y={590} at={q[6].start} text="何时调度" size={18} kai color={P.inkSoft} />
        <Edge shape={rectPts(1240, 616, 520, 92)} w={1.7} at={q[6].start + 4} dur={12} />
        <Tag x={1258} y={648} at={q[6].start + 10} text="结束 / 主动阻塞" size={15} />
        <Tag x={1470} y={648} at={q[6].start + 14} text="必然调度" size={15} kai color={P.madder} />

        <Edge shape={rectPts(1240, 724, 520, 92)} w={1.7} at={q[7].start} dur={12} />
        <Tag x={1258} y={756} at={q[7].start + 6} text="新进程到达 / 时间片用完" size={15} />
        <Tag x={1470} y={756} at={q[7].start + 10} text="看是否抢占" size={15} kai color={P.inkSoft} />

        <Cut s={{ pts: [[1240, 850], [1760, 850]], w: 1, at: q[8].start, dur: 10 }} />
        <Tag x={1240} y={882} at={q[8].start + 4} text="检验：新来的，能不能打断正在跑的？" size={16} kai color={P.inkSoft} />
        <Tag x={1240} y={912} at={q[9].start} text="能 → 抢占　　不能 → 非抢占" size={18} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 五种算法
// ==========================================================================

type Seg = readonly [start: number, len: number, label: string];
type Row = { name: string; sub: string; segs: Seg[] };

const ROWS: Row[] = [
  {
    name: "FCFS",
    sub: "先来先服务",
    segs: [
      [0, 5, "P1"],
      [5, 3, "P2"],
      [8, 8, "P3"],
      [16, 6, "P4"],
    ],
  },
  {
    name: "SJF",
    sub: "最短作业优先",
    segs: [
      [0, 5, "P1"],
      [5, 3, "P2"],
      [8, 6, "P4"],
      [14, 8, "P3"],
    ],
  },
  {
    name: "RR",
    sub: "时间片轮转 q=3",
    segs: [
      [0, 3, "P1"],
      [3, 3, "P2"],
      [6, 3, "P3"],
      [9, 3, "P4"],
      [12, 2, "P1"],
      [14, 3, "P3"],
      [17, 3, "P4"],
      [20, 2, "P3"],
    ],
  },
  {
    name: "MLFQ",
    sub: "多级反馈队列",
    segs: [
      [0, 3, "P1"],
      [3, 2, "P2"],
      [5, 4, "P4"],
      [9, 4, "P3"],
      [13, 3, "P1"],
      [16, 6, "P3"],
    ],
  },
];

const GX = { x: 250, y: 330, w: 1180 };
const gx = (v: number) => GX.x + (v / 22) * GX.w;

export const S05: React.FC = () => {
  const q = CUES.s05;

  const rows = useMemo(() => ROWS, []);

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · V" title="五种算法" sub="Quinque Algorithmi" />

        {/* 作业表 */}
        <Tag x={250} y={276} at={2} text="同一组作业：P1(0,5)　P2(1,3)　P3(2,8)　P4(3,6)" size={16} kai color={P.inkSoft} />

        {/* 时间刻度 */}
        {[0, 5, 10, 15, 20].map((t, i) => (
          <g key={t}>
            <Cut s={{ pts: [[gx(t), 300], [gx(t), 306]], w: 1, at: 4 + i, dur: 4 }} />
            <SvgLabel text={String(t)} x={gx(t)} y={296} at={6 + i} size={13} anchor="middle" fill={P.inkSoft} />
          </g>
        ))}

        {rows.map((row, ri) => {
          const y = GX.y + ri * 116;
          const at = q[ri === 0 ? 0 : ri === 1 ? 1 : ri === 2 ? 5 : 8].start;
          return (
            <g key={row.name}>
              <SvgLabel text={row.name} x={150} y={y + 30} at={at} size={22} font={F.roman} />
              <SvgLabel text={row.sub} x={150} y={y + 54} at={at + 2} size={13} font={F.cnKai} fill={P.inkSoft} />
              <Cut s={{ pts: [[GX.x, y + 70], [gx(22), y + 70]], w: 1, at, dur: 12, opt: { swell: 0.2 } }} />
              {row.segs.map(([s, len, label], si) => (
                <Bar2 key={si} x={gx(s)} y={y} w={gx(s + len) - gx(s)} h={54} at={at + 6 + si * 3} label={label} angle={si % 2 === 0 ? 52 : -44} />
              ))}
            </g>
          );
        })}

        {/* RR 的队列语义 */}
        <Tag x={150} y={768} at={q[5].start} text="RR：队首跑一个时间片，没完就回队尾" size={16} kai color={P.inkSoft} />

        {/* 时间片的两端 */}
        <Tag x={150} y={806} at={q[7].start} text="片太大 → 退化成 FCFS" size={16} />
        <Tag x={150} y={836} at={q[7].start + 6} text="片太小 → 全是切换开销" size={16} />

        {/* 切换开销 */}
        <Tag x={1000} y={800} at={q[9].start} text="上下文切换：保存现场 · 换页表 · 刷快表" size={15} kai color={P.inkSoft} />

        {/* 抢占 / 非抢占标记 */}
        <Badge cx={1790} cy={356} r={15} at={q[4].start} text="非" />
        <Badge cx={1790} cy={472} r={15} at={q[4].start + 6} text="非" />
        <Badge cx={1790} cy={588} r={15} at={q[5].start} text="抢" />
        <Badge cx={1790} cy={704} r={15} at={q[8].start} text="抢" />
        <SvgLabel text="是否抢占" x={1790} y={310} at={q[4].start + 10} size={13} anchor="middle" fill={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

/** 甘特条（本幕自带，带斜线填充与刻名） */
const Bar2: React.FC<{ x: number; y: number; w: number; h: number; at: number; angle: number; label: string }> = ({
  x,
  y,
  w,
  h,
  at,
  angle,
  label,
}) => {
  const shape = rectPts(x, y, w, h);
  return (
    <g>
      <Tone shape={shape} at={at} spacing={7} angle={angle} width={1.1} flat />
      <Edge shape={shape} w={1.7} at={at - 1} dur={10} />
      {w > 46 ? (
        <g>
          <rect x={x + w / 2 - label.length * 7 - 8} y={y + h / 2 - 15} width={label.length * 14 + 16} height={26} fill={P.paperLight} />
          <SvgLabel text={label} x={x + w / 2} y={y + h / 2 + 6} at={at + 6} size={17} anchor="middle" />
        </g>
      ) : null}
    </g>
  );
};
