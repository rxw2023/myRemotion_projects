import React from "react";
import { Sheet, PlateHead, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, curve, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Elbow, Head, MemBar, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S00 · 序：一张内存的地图
// ==========================================================================

const VP = { x: 360, y: 384, w: 150, h: 372 };
const FR = { x: 1010, y: 396, cell: 88, gap: 16, cols: 4, rows: 3 };

export const S00: React.FC = () => {
  const q = CUES.s00;
  const cells = Array.from({ length: FR.cols * FR.rows });
  const mapped = [1, 3, 6, 8, 10];

  return (
    <Sheet overlay={<PlateHead no="TABULA QUARTA" title="内存" sub="Memoria · 怎么分，怎么换" at={18} y={242} size={76} />}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Cut s={{ pts: [[706, 350], [1214, 350]], w: 2.2, at: 34, dur: 30, opt: { swell: 0.3 } }} />

        {/* 虚拟地址空间 */}
        <Tag x={VP.x} y={VP.y - 18} at={q[1].start + 6} text="虚拟地址空间" size={17} />
        {Array.from({ length: 8 }).map((_, i) => {
          const at = q[1].start + 10 + i * 5;
          const shape = rectPts(VP.x, VP.y + (i * VP.h) / 8, VP.w, VP.h / 8 - 4);
          return (
            <g key={i}>
              <Edge shape={shape} w={1.6} at={at} dur={9} />
              <SvgLabel text={`页 ${i}`} x={VP.x + VP.w / 2} y={VP.y + (i * VP.h) / 8 + 29} at={at + 4} size={14} anchor="middle" fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 页表 */}
        <Table
          x={640}
          y={462}
          colW={[110, 110]}
          head={["页号", "页框"]}
          rows={[
            ["0", "1"],
            ["1", "3"],
            ["2", "6"],
            ["3", "8"],
          ]}
          at={q[1].start + 18}
          rowH={38}
          headH={34}
          size={15}
        />

        {/* 物理内存 */}
        <Tag x={FR.x} y={FR.y - 18} at={q[1].start + 26} text="物理内存" size={17} />
        {cells.map((_, i) => {
          const c = i % FR.cols;
          const r = Math.floor(i / FR.cols);
          const x = FR.x + c * (FR.cell + FR.gap);
          const y = FR.y + r * (FR.cell + FR.gap);
          const at = q[1].start + 30 + i * 4;
          const used = mapped.indexOf(i) >= 0;
          return (
            <g key={i}>
              {used ? <Tone shape={rectPts(x, y, FR.cell, FR.cell)} at={at + 4} spacing={8} angle={52} width={1.1} flat /> : null}
              <Edge shape={rectPts(x, y, FR.cell, FR.cell)} w={1.6} at={at} dur={9} />
              <SvgLabel text={String(i)} x={x + FR.cell / 2} y={y + FR.cell / 2 + 6} at={at + 6} size={14} anchor="middle" fill={used ? P.ink : P.inkSoft} />
            </g>
          );
        })}

        {/* 映射：页 0 → 框 1，页 2 → 框 6 */}
        <Cut
          s={{
            pts: curve(
              [
                [VP.x + VP.w, VP.y + 25],
                [540, 380],
                [636, 420],
              ],
              false,
              8,
            ),
            w: 1.4,
            at: q[2].start,
            dur: 12,
            opt: { taperIn: 0.1, taperOut: 0.14 },
          }}
        />
        <Cut
          s={{
            pts: curve(
              [
                [866, 460],
                [930, 470],
                [FR.x, FR.y + 2 * (FR.cell + FR.gap) + 46],
              ],
              false,
              8,
            ),
            w: 1.4,
            at: q[2].start + 6,
            dur: 14,
            opt: { taperIn: 0.1, taperOut: 0.14 },
          }}
        />

        <CutText text="memoria" x={1430} y={742} at={q[3].start + 12} size={30} font={F.script} color={P.inkSoft} anchor="middle" />
        <Colophon at={q[3].start + 40} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S01 · 内存管理要做的四件事
// ==========================================================================

const GOALS = [
  ["隔离", "每个进程一个地址空间，互不可见", 210, 268],
  ["转换", "逻辑地址 → 物理地址，靠硬件完成", 880, 268],
  ["保护", "越界、越权，要能当场拦住", 210, 552],
  ["利用率", "让更多程序同时住进同样的内存", 880, 552],
] as const;

export const S01: React.FC = () => {
  const q = CUES.s01;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · I" title="四件事" sub="Quattuor Officia" />

        {GOALS.map(([t, s, x, y], i) => {
          const at = q[i + 1].start - 6;
          const X = Number(x);
          const Y = Number(y);
          return (
            <g key={t}>
              <Edge shape={rectPts(X, Y, 590, 236)} w={2} at={at} dur={12} double />
              <SvgLabel text={String(i + 1)} x={X + 22} y={Y + 38} at={at + 6} size={17} italic fill={P.inkSoft} />
              <Tag x={X + 52} y={Y + 44} at={at + 8} text={t} size={25} />
              <Tag x={X + 52} y={Y + 80} at={at + 12} text={s} size={14} kai color={P.inkSoft} />
              <Cut s={{ pts: [[X + 22, Y + 100], [X + 568, Y + 100]], w: 0.9, at: at + 14, dur: 10 }} />
            </g>
          );
        })}

        {/* ① 隔离：两个进程，一道墙 */}
        <g>
          <Edge shape={rectPts(260, 400, 150, 80)} w={1.6} at={q[1].start + 14} dur={9} />
          <SvgLabel text="进程 A" x={335} y={448} at={q[1].start + 18} size={15} anchor="middle" />
          <Edge shape={rectPts(500, 400, 150, 80)} w={1.6} at={q[1].start + 20} dur={9} />
          <SvgLabel text="进程 B" x={575} y={448} at={q[1].start + 24} size={15} anchor="middle" />
          <Cut s={{ pts: [[452, 388], [452, 492]], w: 4, at: q[1].start + 26, dur: 8 }} />
          <Cut s={{ pts: [[440, 388], [440, 492]], w: 1.6, at: q[1].start + 30, dur: 8 }} />
          <Cut s={{ pts: [[464, 388], [464, 492]], w: 1.6, at: q[1].start + 31, dur: 8 }} />
        </g>

        {/* ② 转换：地址穿过 MMU */}
        <g>
          <SvgLabel text="0x1A2B" x={888} y={448} at={q[2].start + 8} size={15} anchor="middle" />
          <Edge shape={rectPts(970, 410, 130, 72)} w={2} at={q[2].start + 12} dur={9} />
          <SvgLabel text="MMU" x={1035} y={452} at={q[2].start + 16} size={17} anchor="middle" />
          <Elbow from={[940, 446]} to={[966, 446]} at={q[2].start + 14} w={1.6} />
          <Elbow from={[1104, 446]} to={[1160, 446]} at={q[2].start + 18} w={1.6} />
          <SvgLabel text="0x3F08" x={1210} y={452} at={q[2].start + 22} size={16} anchor="middle" />
        </g>

        {/* ③ 保护：越界就被拦住 */}
        <g>
          <Cut s={{ pts: [[268, 706], [262, 706], [262, 664], [772, 664]], w: 1.8, at: q[3].start + 8, dur: 12 }} />
          <Cut s={{ pts: [[620, 620], [620, 700]], w: 2.2, at: q[3].start + 14, dur: 8 }} />
          <SvgLabel text="上限" x={620} y={612} at={q[3].start + 18} size={14} anchor="middle" fill={P.inkSoft} />
          <SvgLabel text="×" x={706} y={700} at={q[3].start + 22} size={26} anchor="middle" fill={P.madder} />
          <SvgLabel text="越界异常" x={706} y={738} at={q[3].start + 26} size={14} font={F.cnKai} anchor="middle" fill={P.madder} />
        </g>

        {/* ④ 利用率：同一块内存塞进多道程序 */}
        <MemBar
          x={934}
          y={652}
          w={470}
          h={64}
          at={q[4].start + 8}
          segs={[
            { ratio: 0.26, label: "A", kind: "used" },
            { ratio: 0.22, label: "B", kind: "hot" },
            { ratio: 0.3, label: "C", kind: "used" },
            { ratio: 0.22, label: "空闲" },
          ]}
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S02 · 单一连续 / 固定分区
// ==========================================================================

export const S02: React.FC = () => {
  const q = CUES.s02;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · II" title="从独占开始" sub="Continuum" />

        {/* 单一连续 */}
        <Tag x={240} y={300} at={2} text="单一连续分配" size={19} kai color={P.inkSoft} />
        <MemBar
          x={240}
          y={322}
          w={920}
          h={104}
          at={q[0].start + 6}
          segs={[
            { ratio: 0.22, label: "系统区", kind: "os" },
            { ratio: 0.42, label: "用户程序", kind: "used" },
            { ratio: 0.36, label: "未使用", kind: "free" },
          ]}
        />
        <Tag x={240} y={458} at={q[1].start + 4} text="一整片用户区，只放一道程序" size={16} kai color={P.inkSoft} />
        <Tag x={240} y={486} at={q[3].start} text="它等 I/O 时，CPU 就闲着" size={16} kai color={P.madder} />

        {/* 固定分区 */}
        <Tag x={240} y={554} at={q[4].start} text="固定分区分配" size={19} kai color={P.inkSoft} />
        <MemBar
          x={240}
          y={576}
          w={920}
          h={160}
          at={q[4].start + 8}
          segs={[
            { ratio: 0.13, label: "100K", kind: "os" },
            { ratio: 0.2, label: "150K", kind: "used" },
            { ratio: 0.26, label: "200K", kind: "hot" },
            { ratio: 0.16, label: "120K", kind: "free" },
          ]}
          stagger={10}
        />
        <Tag x={240} y={776} at={q[6].start} text="分区大小开机就定死，程序大小却各不相同" size={16} kai color={P.inkSoft} />
        <Tag x={240} y={808} at={q[7].start} text="大分区装小程序 → 内部碎片" size={17} kai color={P.madder} />

        {/* 分区说明表 */}
        <Tag x={1230} y={556} at={q[5].start} text="分区说明表" size={17} kai color={P.inkSoft} />
        <Table
          x={1230}
          y={576}
          colW={[86, 106, 96, 96]}
          head={["分区", "起始", "大小", "状态"]}
          rows={[
            ["1", "100K", "100K", "已分配"],
            ["2", "200K", "150K", "空闲"],
            ["3", "350K", "200K", "已分配"],
            ["4", "550K", "120K", "空闲"],
          ]}
          at={q[5].start + 6}
          rowH={38}
          headH={34}
          size={14}
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S03 · 动态分区与外部碎片
// ==========================================================================

export const S03: React.FC = () => {
  const q = CUES.s03;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · III" title="动态分区" sub="Partitio Dynamica" />

        {/* 阶段一 */}
        <Tag x={240} y={306} at={q[0].start} text="初始：一整块空闲" size={16} kai color={P.inkSoft} />
        <MemBar x={240} y={322} w={1000} h={78} at={q[0].start + 6} segs={[{ ratio: 1, label: "空闲 1000K", kind: "free" }]} />

        {/* 阶段二 */}
        <Tag x={240} y={438} at={q[1].start} text="装入 A、B" size={16} kai color={P.inkSoft} />
        <MemBar
          x={240}
          y={454}
          w={1000}
          h={78}
          at={q[1].start + 6}
          segs={[
            { ratio: 0.2, label: "A 200K", kind: "used" },
            { ratio: 0.3, label: "B 300K", kind: "hot" },
            { ratio: 0.5, label: "空闲", kind: "free" },
          ]}
        />

        {/* 阶段三：碎片 */}
        <Tag x={240} y={570} at={q[3].start} text="反复分配回收之后" size={16} kai color={P.inkSoft} />
        <MemBar
          x={240}
          y={586}
          w={1000}
          h={78}
          at={q[3].start + 6}
          segs={[
            { ratio: 0.2, label: "A 200K", kind: "used" },
            { ratio: 0.15, label: "空 150", kind: "free" },
            { ratio: 0.32, label: "C 320K", kind: "hot" },
            { ratio: 0.1, label: "空 100", kind: "free" },
            { ratio: 0.13, label: "D 130K", kind: "used" },
            { ratio: 0.1, label: "空 100", kind: "free" },
          ]}
          stagger={7}
        />

        {/* 碎片标注 */}
        <Cut s={{ pts: [[336, 700], [336, 736]], w: 1.1, at: q[4].start, dur: 8 }} />
        <Cut s={{ pts: [[686, 700], [686, 736]], w: 1.1, at: q[4].start + 3, dur: 8 }} />
        <Cut s={{ pts: [[1208, 700], [1208, 736]], w: 1.1, at: q[4].start + 6, dur: 8 }} />
        <SvgLabel text="三块小空区，谁也不够 250K" x={700} y={760} at={q[4].start + 10} size={15} font={F.cnKai} anchor="middle" fill={P.madder} />

        {/* 账 */}
        <Cut s={{ pts: [[1320, 300], [1320, 780]], w: 1, at: q[5].start, dur: 12 }} />
        <Tag x={1370} y={348} at={q[5].start + 4} text="空闲总量" size={16} kai color={P.inkSoft} />
        <SvgLabel text="450K" x={1370} y={396} at={q[5].start + 8} size={34} />
        <Tag x={1370} y={446} at={q[5].start + 10} text="最大连续" size={16} kai color={P.inkSoft} />
        <SvgLabel text="150K" x={1370} y={494} at={q[5].start + 14} size={34} fill={P.madder} />
        <Tag x={1370} y={544} at={q[5].start + 20} text="申请 250K → 失败" size={16} kai color={P.madder} />

        {/* 紧凑 */}
        <Tag x={1370} y={634} at={q[6].start} text="紧凑：挪成一块" size={16} kai color={P.inkSoft} />
        <MemBar x={1370} y={652} w={430} h={56} at={q[6].start + 6} segs={[{ ratio: 1, label: "空闲 450K", kind: "free" }]} />
        <Tag x={1370} y={748} at={q[6].start + 12} text="但要搬数据、改地址" size={14} kai color={P.madder} />

        <Tag x={240} y={844} at={q[7].start} text="出路：允许一个进程不连续地放" size={18} kai />
      </svg>
    </Sheet>
  );
};
