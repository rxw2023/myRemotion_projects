import React from "react";
import { Sheet, PlateHead, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { CodeLine, Elbow, Head, Node, Tag, Badge, MONO } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S00 · 序：三道题
// ==========================================================================

const CARDS = [
  { x: 210, t: "生产者消费者", s: "productor · consumptor" },
  { x: 730, t: "读者写者", s: "lector · scriptor" },
  { x: 1250, t: "哲学家就餐", s: "philosophi" },
] as const;

export const S00: React.FC = () => {
  const q = CUES.s00;
  return (
    <Sheet overlay={<PlateHead no="TABULA TERTIA" title="三道同步题" sub="Tres Quaestiones" at={20} y={376} size={80} />}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Cut s={{ pts: [[706, 470], [1214, 470]], w: 2.4, at: 40, dur: 34, opt: { swell: 0.3 } }} />
        <Cut s={{ pts: [[880, 486], [1040, 486]], w: 1, at: 70, dur: 16, opt: { swell: 0.2 } }} />

        {CARDS.map((c, i) => {
          const at = q[0].start + 12 + i * 26;
          return (
            <g key={c.t}>
              <Edge shape={rectPts(c.x, 540, 460, 220)} w={2.1} at={at} dur={20} double />
              <SvgLabel text={["I", "II", "III"][i]} x={c.x + 20} y={572} at={at + 8} size={16} tracking={3} fill={P.inkSoft} />
              <SvgLabel text={c.t} x={c.x + 230} y={716} at={at + 14} size={26} font={F.cn} anchor="middle" tracking={5} />
              <SvgLabel text={c.s} x={c.x + 230} y={742} at={at + 18} size={14} anchor="middle" italic fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 图 I：两个方块夹着缓冲区 */}
        <Edge shape={rectPts(250, 596, 50, 48)} w={1.7} at={q[0].start + 30} dur={10} />
        {[0, 1, 2].map((k) => (
          <Edge key={k} shape={rectPts(330 + k * 36, 596, 32, 48)} w={1.5} at={q[0].start + 34 + k * 4} dur={8} />
        ))}
        <Edge shape={rectPts(456, 596, 50, 48)} w={1.7} at={q[0].start + 40} dur={10} />
        <Cut s={{ pts: [[302, 620], [326, 620]], w: 1.5, at: q[0].start + 44, dur: 6 }} />
        <Cut s={{ pts: [[440, 620], [452, 620]], w: 1.5, at: q[0].start + 46, dur: 6 }} />

        {/* 图 II：三个读者 + 一个写者 */}
        {[0, 1, 2].map((k) => (
          <Cut key={k} s={{ pts: ellipsePts(790 + k * 42, 636 - (k === 1 ? 26 : 0), 15, 15, 24), w: 1.6, at: q[0].start + 42 + k * 5, dur: 8 }} />
        ))}
        <Edge shape={rectPts(902, 592, 54, 48)} w={1.7} at={q[0].start + 56} dur={10} />
        <Tone shape={rectPts(902, 592, 54, 48)} at={q[0].start + 62} spacing={7} angle={52} width={1} flat />
        <Edge shape={rectPts(1000, 592, 44, 48)} w={1.7} at={q[0].start + 60} dur={10} />
        <Cut s={{ pts: [[1044, 616], [1058, 616]], w: 1.4, at: q[0].start + 66, dur: 6 }} />
        <SvgLabel text="锁" x={1030} y={586} at={q[0].start + 68} size={13} font={F.cnKai} anchor="middle" fill={P.madder} />

        {/* 图 III：圆桌与五把叉子 */}
        <Cut s={{ pts: ellipsePts(1460, 620, 52, 52, 48), w: 1.8, at: q[0].start + 50, dur: 12 }} />
        {[0, 1, 2, 3, 4].map((k) => {
          const p = polar(1460, 620, 52, -90 + k * 72);
          const f = polar(1460, 620, 74, -90 + k * 72 + 36);
          return (
            <g key={k}>
              <Cut s={{ pts: ellipsePts(p[0], p[1], 8, 8, 16), w: 1.4, at: q[0].start + 56 + k * 4, dur: 5 }} />
              <Cut s={{ pts: [f, polar(1460, 620, 90, -90 + k * 72 + 36)], w: 1.2, at: q[0].start + 60 + k * 4, dur: 4 }} />
            </g>
          );
        })}

      </svg>

      <CutText
        text="翻译：人 → 进程，物 → 资源，动作 → 信号量"
        x={960}
        y={832}
        at={q[2].start + 10}
        size={27}
        font={F.cnKai}
        color={P.inkSoft}
        anchor="middle"
        tracking={4}
      />
      <CutText text="tres quaestiones" x={960} y={884} at={q[3].start + 20} size={28} font={F.script} color={P.inkSoft} anchor="middle" />
      <Colophon at={q[3].start + 54} />
    </Sheet>
  );
};

// ==========================================================================
// S01 · 四步法与三类信号量
// ==========================================================================

const STEPS = [
  ["找进程与循环", "谁在反复做，就写成一个循环"],
  ["找互斥", "几方抢同一块资源 → mutex = 1"],
  ["找前驱", "B 必须在 A 之后 → s = 0"],
  ["找资源数量", "有 n 份可用 → sem = n"],
] as const;

export const S01: React.FC = () => {
  const q = CUES.s01;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · I" title="翻译四步" sub="Quattuor Gradus" />

        {/* 四步 */}
        {STEPS.map(([t, s], i) => {
          const at = q[i + 1].start - 6;
          const y = 306 + i * 116;
          return (
            <g key={t}>
              <Badge cx={214} cy={y} r={19} at={at} text={String(i + 1)} />
              <Tag x={252} y={y + 8} at={at + 4} text={t} size={25} />
              <Tag x={252} y={y + 44} at={at + 8} text={s} size={16} kai color={P.inkSoft} />
              {i < 3 ? <Cut s={{ pts: [[214, y + 30], [214, y + 86]], w: 0.9, at: at + 10, dur: 8 }} /> : null}
            </g>
          );
        })}

        {/* 三类初值 */}
        <Tag x={1080} y={286} at={q[5].start} text="初值决定用途" size={19} kai color={P.inkSoft} />
        {[
          ["1", "互斥", "锁：一次进一个", 0],
          ["0", "同步", "前驱：等一件事发生", 1],
          ["n", "资源", "计数：还有几份可用", 2],
        ].map(([v, k, s, i]) => {
          const at = q[5].start + 8 + Number(i) * 10;
          const y = 306 + Number(i) * 96;
          return (
            <g key={String(k)}>
              <Edge shape={rectPts(1080, y, 660, 78)} w={1.8} at={at} dur={12} />
              <SvgLabel text={String(v)} x={1128} y={y + 54} at={at + 6} size={40} font={F.roman} anchor="middle" />
              <Tag x={1176} y={y + 34} at={at + 8} text={String(k)} size={21} />
              <Tag x={1176} y={y + 60} at={at + 10} text={String(s)} size={14} kai color={P.inkSoft} />
            </g>
          );
        })}

        {/* 顺序：先资源，后互斥 */}
        <Cut s={{ pts: [[1080, 640], [1740, 640]], w: 1, at: q[7].start - 6, dur: 12 }} />
        <Tag x={1080} y={672} at={q[7].start} text="顺序：先资源，后互斥" size={17} kai color={P.inkSoft} />

        <Edge shape={rectPts(1080, 692, 660, 62)} w={1.6} at={q[7].start + 4} dur={10} />
        <CodeLine x={1100} y={730} at={q[7].start + 8} text="P(资源)  →  P(互斥)" size={19} />
        <SvgLabel text="✓" x={1712} y={730} at={q[7].start + 12} size={18} anchor="middle" fill={P.verdigris} />

        <Edge shape={rectPts(1080, 770, 660, 62)} w={1.6} at={q[8].start} dur={10} />
        <CodeLine x={1100} y={808} at={q[8].start + 4} text="P(互斥)  →  P(资源)" size={19} color={P.madder} />
        <SvgLabel text="×" x={1712} y={808} at={q[8].start + 8} size={20} anchor="middle" fill={P.madder} />
        <Tag x={1080} y={856} at={q[8].start + 12} text="抱着锁等资源 → 别人进不来" size={15} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S02 · 生产者消费者
// ==========================================================================

const BUF2 = { x: 556, y: 424, w: 134, n: 6, h: 108 };
const cellX = (i: number) => BUF2.x + i * BUF2.w;

export const S02: React.FC = () => {
  const q = CUES.s02;
  const filled = [0, 2];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · II" title="生产者与消费者" sub="Productor et Consumptor" />

        {/* 两个角色 */}
        <Node cx={300} cy={478} r={58} at={q[0].start + 6} label="生产者" sub="producer" labelSize={20} />
        <Node cx={1620} cy={478} r={58} at={q[0].start + 10} label="消费者" sub="consumer" labelSize={20} />

        {/* 缓冲区 */}
        {Array.from({ length: BUF2.n }).map((_, i) => {
          const at = q[0].start + 18 + i * 6;
          const shape = rectPts(cellX(i), BUF2.y, BUF2.w, BUF2.h);
          const isFull = filled.indexOf(i) >= 0;
          return (
            <g key={i}>
              {isFull ? <Tone shape={shape} at={at} spacing={9} angle={52} width={1.1} flat /> : null}
              <Edge shape={shape} w={1.6} at={at} dur={10} />
              {isFull ? <SvgLabel text="item" x={cellX(i) + BUF2.w / 2} y={BUF2.y + 62} at={at + 8} size={15} anchor="middle" /> : null}
            </g>
          );
        })}
        <Elbow from={[360, 478]} to={[550, 478]} at={q[0].start + 26} w={1.8} />
        <Elbow from={[1362, 478]} to={[1556, 478]} at={q[0].start + 28} w={1.8} />

        {/* 三个信号量 */}
        {[
          ["empty = n", "空位数", 640],
          ["full = 0", "数据数", 960],
          ["mutex = 1", "缓冲区互斥", 1274],
        ].map(([a, b, x], i) => {
          const at = q[2].start + i * 8 - 60;
          return (
            <g key={String(a)}>
              <SvgLabel text={String(a)} x={Number(x)} y={348} at={at} size={20} font={MONO} anchor="middle" />
              <Tag x={Number(x)} y={374} at={at + 4} text={String(b)} size={14} anchor="middle" kai color={P.inkSoft} />
            </g>
          );
        })}

        {/* 两种关系 */}
        <Tag x={960} y={286} at={q[1].start + 6} text="互斥：缓冲区　　同步：空位与数据" size={17} anchor="middle" kai color={P.inkSoft} />

        {/* 伪代码 */}
        <Tag x={180} y={636} at={q[3].start + 4} text="producer()" size={16} kai color={P.inkSoft} />
        <CodeLine x={180} y={676} at={q[3].start + 8} text="P(empty);" size={20} />
        <CodeLine x={180} y={710} at={q[4].start} text="P(mutex);" size={20} />
        <CodeLine x={180} y={744} at={q[4].start + 6} text="put(item);" size={20} color={P.inkSoft} />
        <CodeLine x={180} y={778} at={q[5].start} text="V(mutex);" size={20} />
        <CodeLine x={180} y={812} at={q[5].start + 6} text="V(full);" size={20} />

        <Tag x={760} y={636} at={q[6].start} text="consumer()" size={16} kai color={P.inkSoft} />
        <CodeLine x={760} y={676} at={q[6].start + 4} text="P(full);" size={20} />
        <CodeLine x={760} y={710} at={q[6].start + 8} text="P(mutex);" size={20} />
        <CodeLine x={760} y={744} at={q[6].start + 12} text="get(item);" size={20} color={P.inkSoft} />
        <CodeLine x={760} y={778} at={q[6].start + 16} text="V(mutex);" size={20} />
        <CodeLine x={760} y={812} at={q[6].start + 20} text="V(empty);" size={20} />

        {/* 守恒 */}
        <Cut s={{ pts: [[1080, 700], [1740, 700]], w: 1, at: q[7].start, dur: 12 }} />
        <Tag x={1080} y={740} at={q[7].start + 4} text="P 降一格，V 升一格" size={17} />
        <Tag x={1080} y={772} at={q[7].start + 8} text="empty + full 恒等于 n" size={16} kai color={P.inkSoft} />
        <Tag x={1080} y={834} at={q[8].start} text="三个信号量，各记一件事" size={16} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
