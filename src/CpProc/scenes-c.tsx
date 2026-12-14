import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { ArcArrow, Card, CodeLine, Elbow, Head, Node, Num, Tag, MONO } from "../shared/cp/parts";
import { Wash } from "../shared/cp/wash";
import { CUES } from "./timings";

// ==========================================================================
// S06 · 临界区 / 互斥的四种实现
// ==========================================================================

const CS = { x: 700, y: 300, w: 460, h: 226 };

export const S06: React.FC = () => {
  const q = CUES.s06;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · VI" title="临界区" sub="Sectio Critica" />

        {/* 两个进程 */}
        <Node cx={470} cy={398} r={64} at={2} label="进程 A" sub="producer" labelSize={23} />
        <Node cx={1400} cy={398} r={64} at={8} label="进程 B" sub="consumer" labelSize={23} />

        {/* 同时冲进去 */}
        <Elbow from={[538, 398]} to={[694, 398]} at={q[0].start + 14} w={2} />
        <Elbow from={[1332, 398]} to={[1176, 398]} at={q[0].start + 18} w={2} />
        <Tag x={616} y={372} at={q[0].start + 20} text="同时" size={16} anchor="middle" kai color={P.madder} />
        <Tag x={1254} y={372} at={q[0].start + 22} text="同时" size={16} anchor="middle" kai color={P.madder} />

        {/* 临界区 */}
        <Wash cx={CS.x + CS.w / 2} cy={CS.y + CS.h / 2} rx={CS.w * 0.52} ry={CS.h * 0.56} color={P.rose} at={q[1].start - 20} opacity={0.13} blur={24} />
        <Card x={CS.x} y={CS.y} w={CS.w} h={CS.h} at={q[1].start - 20} title="临界区" sub="critical section" />
        <CodeLine x={CS.x + 24} y={CS.y + 108} at={q[1].start + 4} text="count = count + 1" size={22} />
        <CodeLine x={CS.x + 24} y={CS.y + 142} at={q[1].start + 8} text="buf[i] = item" size={22} color={P.inkSoft} />
        <Tag x={CS.x + 24} y={CS.y + 194} at={q[1].start + 14} text="一次只许一个进程进" size={16} kai color={P.inkSoft} />

        {/* 临界资源：被保护的那块 */}
        <Cut s={{ pts: [[1168, 470], [1246, 470]], w: 1.3, at: q[2].start, dur: 10 }} />
        <Tag x={1258} y={463} at={q[2].start + 6} text="临界资源" size={17} />
        <Tag x={1258} y={490} at={q[2].start + 10} text="共享变量 / 打印机 / 缓冲区" size={14} kai color={P.inkSoft} />

        {/* 共享 ≠ 临界 */}
        <Tag x={960} y={568} at={q[3].start} text="共享资源  ≠  临界资源：需要互斥访问的才是" size={18} anchor="middle" kai color={P.inkSoft} />

        {/* 指令被拆开 */}
        <Tag x={150} y={624} at={q[4].start} text="一条语句 = 三条指令" size={16} kai color={P.inkSoft} />
        <CodeLine x={150} y={664} at={q[4].start + 4} text="load  r1, count" size={19} />
        <CodeLine x={150} y={696} at={q[4].start + 8} text="add   r1, 1" size={19} />
        <CodeLine x={150} y={728} at={q[4].start + 12} text="store r1, count" size={19} />
        <SvgLabel text="×" x={340} y={700} at={q[4].start + 18} size={22} anchor="middle" fill={P.madder} />
        <Tag x={358} y={700} at={q[4].start + 22} text="可能在这被切走" size={14} kai color={P.madder} />

        <Tag x={150} y={784} at={q[5].start} text="互斥 ≠ 不被中断" size={17} />
        <Tag x={150} y={812} at={q[5].start + 4} text="只保证：你被切走时别人进不来" size={14} kai color={P.inkSoft} />

        {/* 四条实现路径 */}
        {["软件算法", "硬件原子", "锁", "信号量"].map((t, i) => {
          const at = q[6].start + i * 10;
          const x = 512 + i * 152;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 620, 138, 54)} w={1.7} at={at} dur={10} />
              <Tag x={x + 69} y={653} at={at + 4} text={t} size={16} anchor="middle" />
            </g>
          );
        })}
        <Tag x={512} y={604} at={q[6].start} text="四条路" size={14} kai color={P.inkSoft} />

        {/* 错误方案：只用一个标志变量 */}
        <Tag x={512} y={714} at={q[7].start} text="错法一：只用一个标志" size={15} kai color={P.inkSoft} />
        <CodeLine x={512} y={748} at={q[7].start + 4} text="A: 读 lock = 0" size={17} />
        <CodeLine x={512} y={776} at={q[7].start + 8} text="B: 读 lock = 0" size={17} />
        <CodeLine x={512} y={804} at={q[7].start + 12} text="A: 写 lock = 1 → 进" size={17} />
        <CodeLine x={512} y={832} at={q[7].start + 16} text="B: 写 lock = 1 → 也进" size={17} />
        <SvgLabel text="×" x={846} y={800} at={q[7].start + 24} size={26} font={F.roman} anchor="middle" />
        <Tag x={512} y={866} at={q[7].start + 26} text="检查与修改不是一步" size={14} kai color={P.madder} />

        {/* 错误方案二：严格轮流 */}
        <Tag x={1150} y={624} at={q[8].start} text="错法二：严格轮流" size={15} kai color={P.inkSoft} />
        <CodeLine x={1150} y={662} at={q[8].start + 4} text="while (turn != 0);" size={18} />
        <CodeLine x={1150} y={692} at={q[8].start + 8} text="critical;" size={18} />
        <CodeLine x={1150} y={722} at={q[8].start + 12} text="turn = 1;" size={18} />
        <Tag x={1150} y={766} at={q[8].start + 16} text="对方不来，你就干等" size={14} kai color={P.madder} />
        <Tag x={1150} y={794} at={q[8].start + 20} text="违背：空闲让进" size={14} kai color={P.madder} />

        {/* Peterson */}
        <Tag x={1150} y={836} at={q[9].start} text="Peterson：意愿 + 轮到谁" size={15} kai color={P.inkSoft} />
        <CodeLine x={1150} y={866} at={q[9].start + 4} text="flag[0]=1; turn=1;" size={17} />
        <SvgLabel text="仅两线程" x={1720} y={866} at={q[9].start + 10} size={13} anchor="end" italic fill={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S07 · 原子指令 / 自旋锁 / 信号量
// ==========================================================================

export const S07: React.FC = () => {
  const q = CUES.s07;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · VII" title="原子与信号量" sub="Atomica et Semaphorum" />

        {/* 原子性 */}
        <Edge shape={rectPts(160, 272, 336, 86)} w={2.2} at={q[0].start} dur={12} double />
        <CodeLine x={184} y={322} at={q[0].start + 8} text="test_and_set(&lock)" size={18} />
        <SvgLabel text="不可分割：要么全做，要么不做" x={160} y={386} at={q[0].start + 14} size={14} font={F.cnKai} fill={P.inkSoft} />

        {/* TAS */}
        <Tag x={160} y={434} at={q[1].start} text="TAS · 测试并设置" size={16} kai color={P.inkSoft} />
        <CodeLine x={160} y={470} at={q[1].start + 4} text="old = *lock;" size={18} />
        <CodeLine x={160} y={500} at={q[1].start + 8} text="*lock = 1;" size={18} />
        <CodeLine x={160} y={530} at={q[1].start + 12} text="return old;" size={18} />
        <Tag x={160} y={568} at={q[1].start + 16} text="旧值 0 → 抢到" size={15} kai color={P.inkSoft} />

        {/* CAS */}
        <Tag x={160} y={620} at={q[2].start} text="CAS · 比较并交换" size={16} kai color={P.inkSoft} />
        <CodeLine x={160} y={656} at={q[2].start + 4} text="if (*lock == 0)" size={18} />
        <CodeLine x={160} y={686} at={q[2].start + 8} text="  *lock = 1;" size={18} />
        <Tag x={160} y={722} at={q[2].start + 12} text="失败不报错，只返回 false" size={14} kai color={P.inkSoft} />

        {/* 自旋锁 */}
        <Tag x={560} y={434} at={q[3].start} text="自旋锁" size={16} kai color={P.inkSoft} />
        <ArcArrow cx={660} cy={520} r={76} a0={0} a1={300} at={q[3].start + 4} w={2.2} />
        <CodeLine x={612} y={528} at={q[3].start + 10} text="while" size={20} />
        <Tag x={700} y={632} at={q[3].start + 20} text="抢不到就原地打转" size={14} anchor="middle" kai color={P.inkSoft} />
        <Tag x={700} y={658} at={q[3].start + 22} text="费 CPU，但不切换" size={14} anchor="middle" kai color={P.inkSoft} />

        {/* 四条原则 */}
        <Tag x={160} y={798} at={q[4].start} text="同步四原则" size={16} kai color={P.inkSoft} />
        {["空闲让进", "忙则等待", "有限等待", "让权等待"].map((t, i) => {
          const at = q[4].start + 6 + i * 8;
          const x = 160 + i * 178;
          return (
            <g key={t}>
              <Tag x={x} y={853} at={at} text={`· ${t}`} size={17} />
            </g>
          );
        })}

        {/* 信号量 */}
        <Tag x={980} y={300} at={q[5].start} text="信号量 S：一个整数，两个原子操作" size={17} kai color={P.inkSoft} />
        <Cut s={{ pts: ellipsePts(1120, 452, 92, 92, 80), w: 2.8, at: q[5].start + 6, dur: 16, opt: { swell: 0.18 } }} />
        <Cut s={{ pts: ellipsePts(1120, 452, 84, 84, 72), w: 0.8, at: q[5].start + 10, dur: 14 }} />
        <Num x={1120} y={470} at={q[5].start + 14} text="2" size={54} />
        <SvgLabel text="S" x={1120} y={330} at={q[5].start + 16} size={26} anchor="middle" italic />

        {/* 阻塞队列 */}
        <Tag x={1290} y={368} at={q[5].start + 18} text="阻塞队列" size={15} kai color={P.inkSoft} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Edge shape={rectPts(1290, 386 + i * 62, 190, 50)} w={1.6} at={q[5].start + 20 + i * 4} dur={10} />
            <Tag x={1306} y={419 + i * 62} at={q[5].start + 24 + i * 4} text={`T${i + 1}`} size={17} />
          </g>
        ))}

        {/* P */}
        <Elbow from={[1218, 452]} to={[1284, 452]} at={q[6].start} w={2} label="P" labelSize={20} />
        <Tag x={980} y={592} at={q[6].start + 8} text="P：S &gt; 0 就减一进去" size={16} />
        <Tag x={980} y={620} at={q[6].start + 12} text="　　 S = 0 就阻塞，排队" size={16} kai color={P.inkSoft} />

        {/* V */}
        <Elbow from={[1284, 560]} to={[1218, 560]} at={q[7].start} w={2} label="V" labelSize={20} />
        <Tag x={980} y={686} at={q[7].start + 8} text="V：先把 S 加一" size={16} />
        <Tag x={980} y={714} at={q[7].start + 12} text="　　 原值为 0 → 唤醒一个" size={16} kai color={P.inkSoft} />

        {/* 初值三用途 */}
        <Cut s={{ pts: [[980, 762], [1760, 762]], w: 1.2, at: q[8].start, dur: 12 }} />
        <Tag x={980} y={800} at={q[8].start + 4} text="初值定用途" size={16} kai color={P.inkSoft} />
        {[
          ["S = 1", "当锁"],
          ["S = 0", "当前驱"],
          ["S = n", "当资源数"],
        ].map(([a, b], i) => {
          const at = q[8].start + 8 + i * 10;
          return (
            <g key={a}>
              <SvgLabel text={a} x={1100 + i * 230} y={846} at={at} size={26} font={F.roman} anchor="middle" />
              <Tag x={1100 + i * 230} y={878} at={at + 4} text={b} size={15} anchor="middle" kai color={P.inkSoft} />
            </g>
          );
        })}
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S08 · 生产者消费者
// ==========================================================================

const BUF = { x: 420, y: 438, cell: 150, n: 6, h: 104 };
const cellX = (i: number) => BUF.x + i * BUF.cell;

export const S08: React.FC = () => {
  const q = CUES.s08;
  const filled = [1, 4];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · VIII" title="生产者与消费者" sub="Productor et Consumptor" />

        {/* 四步法 */}
        {["找进程与循环", "找互斥", "找前驱", "找资源数"].map((t, i) => {
          const at = q[1].start + i * 10;
          const x = 300 + i * 320;
          return (
            <g key={t}>
              <Cut s={{ pts: ellipsePts(x + 18, 282, 15, 15, 30), w: 1.7, at, dur: 8 }} />
              <SvgLabel text={String(i + 1)} x={x + 18} y={288} at={at + 3} size={15} anchor="middle" />
              <Tag x={x + 44} y={289} at={at + 4} text={t} size={17} />
            </g>
          );
        })}
        <Cut s={{ pts: [[280, 310], [1700, 310]], w: 1, at: q[1].start - 4, dur: 14 }} />

        {/* 生产者 */}
        <Node cx={252} cy={500} r={64} at={q[2].start} label="生产者" sub="producer" labelSize={21} />
        {/* 消费者 */}
        <Node cx={1498} cy={500} r={64} at={q[2].start + 6} label="消费者" sub="consumer" labelSize={21} />

        {/* 缓冲区 */}
        {Array.from({ length: BUF.n }).map((_, i) => {
          const at = q[2].start + 12 + i * 6;
          const shape = rectPts(cellX(i), BUF.y, BUF.cell, BUF.h);
          const isFull = filled.indexOf(i) >= 0;
          return (
            <g key={i}>
              {isFull ? <Tone shape={shape} at={at} spacing={8} angle={52} width={1.1} flat /> : null}
              {isFull ? null : <Tone shape={shape} at={at} spacing={26} angle={8} width={0.7} flat />}
              <Edge shape={shape} w={1.8} at={at} dur={10} />
              {isFull ? <SvgLabel text="item" x={cellX(i) + BUF.cell / 2} y={BUF.y + 60} at={at + 8} size={16} anchor="middle" /> : null}
            </g>
          );
        })}
        <ArrowLine from={[318, 500]} to={[414, 500]} at={q[2].start + 24} />
        <ArrowLine from={[1326, 500]} to={[1432, 500]} at={q[2].start + 26} />

        {/* 三个信号量 */}
        {[
          ["empty = n", "空位数", 470],
          ["full = 0", "数据数", 900],
          ["mutex = 1", "缓冲区互斥", 1290],
        ].map(([a, b, x], i) => {
          const at = q[2].start + 30 + i * 8;
          return (
            <g key={a}>
              <SvgLabel text={String(a)} x={Number(x)} y={388} at={at} size={19} font={MONO} anchor="middle" />
              <Tag x={Number(x)} y={412} at={at + 4} text={String(b)} size={14} anchor="middle" kai color={P.inkSoft} />
            </g>
          );
        })}

        {/* 两段伪代码 */}
        <Tag x={150} y={606} at={q[3].start} text="producer()" size={16} kai color={P.inkSoft} />
        <CodeLine x={150} y={642} at={q[3].start + 4} text="P(empty);" size={19} />
        <CodeLine x={150} y={674} at={q[3].start + 8} text="P(mutex);" size={19} />
        <CodeLine x={150} y={706} at={q[3].start + 12} text="put(item);" size={19} color={P.inkSoft} />
        <CodeLine x={150} y={738} at={q[3].start + 16} text="V(mutex);" size={19} />
        <CodeLine x={150} y={770} at={q[3].start + 20} text="V(full);" size={19} />

        <Tag x={860} y={606} at={q[4].start} text="consumer()" size={16} kai color={P.inkSoft} />
        <CodeLine x={860} y={642} at={q[4].start + 4} text="P(full);" size={19} />
        <CodeLine x={860} y={674} at={q[4].start + 8} text="P(mutex);" size={19} />
        <CodeLine x={860} y={706} at={q[4].start + 12} text="get(item);" size={19} color={P.inkSoft} />
        <CodeLine x={860} y={738} at={q[4].start + 16} text="V(mutex);" size={19} />
        <CodeLine x={860} y={770} at={q[4].start + 20} text="V(empty);" size={19} />

        {/* 方向：资源在前，互斥在后 */}
        <Cut s={{ pts: [[600, 660], [790, 660]], w: 1.1, at: q[5].start, dur: 12 }} />
        <SvgLabel text="先资源" x={694} y={648} at={q[5].start + 10} size={14} anchor="middle" font={F.cnKai} fill={P.inkSoft} />

        {/* 错误顺序 */}
        <Tag x={1140} y={640} at={q[5].start + 4} text="颠倒会怎样" size={15} kai color={P.inkSoft} />
        <CodeLine x={1140} y={676} at={q[5].start + 8} text="P(mutex);" size={17} color={P.madder} />
        <CodeLine x={1140} y={706} at={q[5].start + 12} text="P(empty);   ← 卡在这" size={17} color={P.madder} />
        <Tag x={1140} y={744} at={q[5].start + 18} text="抱着锁等空位" size={14} kai color={P.madder} />
        <Tag x={1140} y={772} at={q[5].start + 22} text="消费者也进不来 → 死锁" size={14} kai color={P.madder} />

        {/* 检查三件事 */}
        <Cut s={{ pts: [[150, 800], [1030, 800]], w: 1, at: q[6].start, dur: 12 }} />
        {["互斥成对", "同步方向", "资源守恒"].map((t, i) => {
          const at = q[6].start + 8 + i * 10;
          return (
            <g key={t}>
              <Cut s={{ pts: [[152 + i * 300, 844], [162 + i * 300, 854], [180 + i * 300, 826]], w: 1.9, at, dur: 8 }} />
              <Tag x={196 + i * 300} y={846} at={at + 4} text={t} size={16} />
            </g>
          );
        })}

        {/* 管程 */}
        <Edge shape={rectPts(1140, 808, 580, 86)} w={2} at={q[7].start} dur={14} double />
        <SvgLabel text="管程 monitor" x={1156} y={842} at={q[7].start + 6} size={17} font={F.cn} />
        <Tag x={1156} y={874} at={q[7].start + 10} text="共享数据 + 方法 + 条件变量：进来自动加锁" size={14} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

/** 细箭头（不带弯） */
const ArrowLine: React.FC<{ from: readonly [number, number]; to: readonly [number, number]; at: number }> = ({ from, to, at }) => {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <Cut s={{ pts: [from, to], w: 2, at, dur: 8, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
      <Cut s={{ pts: [polar(to[0], to[1], 9, ang + 155), to, polar(to[0], to[1], 9, ang - 155)], w: 2.1, at: at + 7, dur: 4 }} />
    </g>
  );
};
