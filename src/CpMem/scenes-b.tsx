import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, rectPts } from "../shared/cp/ink";
import { P } from "../shared/cp/tokens";
import { CodeLine, Elbow, Head, MemBar, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S04 · 四种适应算法
// ==========================================================================

const BLOCKS = [8, 22, 20, 14, 10, 24];
const TOTAL = BLOCKS.reduce((a, b) => a + b, 0);

/** 一行：空闲块序列 + 选中的那一块 */
const AllocRow: React.FC<{
  y: number;
  at: number;
  pick: number;
  name: string;
  note: string;
}> = ({ y, at, pick, name, note }) => {
  const x0 = 400;
  const w = 1080;
  let acc = 0;
  return (
    <g>
      <Tag x={180} y={y + 26} at={at} text={name} size={19} />
      <Tag x={180} y={y + 54} at={at + 4} text={note} size={13} kai color={P.inkSoft} />
      {BLOCKS.map((b, i) => {
        const bx = x0 + (acc / TOTAL) * w;
        const bw = (b / TOTAL) * w;
        acc += b;
        const on = i === pick;
        const shape = rectPts(bx, y, bw, 68);
        return (
          <g key={i}>
            {on ? <Tone shape={shape} at={at + 10 + i} spacing={7} angle={52} width={1.2} flat /> : null}
            <Edge shape={shape} w={on ? 2.6 : 1.5} at={at + i * 2} dur={9} />
            {on ? <rect x={bx + bw / 2 - 18} y={y + 24} width={36} height={26} fill={P.paper} /> : null}
            <SvgLabel text={String(b)} x={bx + bw / 2} y={y + 42} at={at + 4 + i * 2} size={16} anchor="middle" />
          </g>
        );
      })}
      <SvgLabel text={`选 ${BLOCKS[pick]}`} x={x0 + w + 20} y={y + 42} at={at + 18} size={17} fill={P.madder} />
    </g>
  );
};

export const S04: React.FC = () => {
  const q = CUES.s04;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · IV" title="四种适应" sub="Quattuor Adaptationes" />

        <Tag x={400} y={286} at={2} text="空闲块　8 · 22 · 20 · 14 · 10 · 24　　申请 16" size={17} kai color={P.inkSoft} />

        <AllocRow y={330} at={q[1].start} pick={1} name="首次适应" note="从头找，第一个够大" />
        <AllocRow y={456} at={q[2].start} pick={2} name="临近适应" note="从上次位置往后找" />
        <AllocRow y={582} at={q[3].start} pick={2} name="最佳适应" note="够用的里面选最小" />
        <AllocRow y={708} at={q[5].start} pick={5} name="最坏适应" note="选最大，切完还够大" />

        {/* 利用率 */}
        <Cut s={{ pts: [[180, 812], [1760, 812]], w: 1.1, at: q[7].start, dur: 12 }} />
        <Tag x={180} y={852} at={q[7].start + 4} text="利用率 = 申请量 ÷ 分区大小" size={18} />
        <SvgLabel text="16 / 20 = 80%" x={700} y={852} at={q[7].start + 8} size={17} font="'Consolas',monospace" fill={P.inkSoft} />
        <Tag x={180} y={886} at={q[8].start} text="最佳适应 = 利用率最高，不等于最好用" size={16} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 页式管理
// ==========================================================================

const PG = { x: 300, y: 300, w: 140, h: 400 };
const PF = { x: 1230, y: 320, cell: 88, gap: 16, cols: 4, rows: 3 };

export const S05: React.FC = () => {
  const q = CUES.s05;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · V" title="页式" sub="Paginatio" />

        {/* 虚拟地址空间 */}
        <Tag x={PG.x} y={PG.y - 18} at={q[1].start + 4} text="虚拟地址空间" size={16} />
        {Array.from({ length: 8 }).map((_, i) => {
          const at = q[1].start + 8 + i * 4;
          const shape = rectPts(PG.x, PG.y + (i * PG.h) / 8, PG.w, PG.h / 8 - 4);
          return (
            <g key={i}>
              <Edge shape={shape} w={1.5} at={at} dur={8} />
              <SvgLabel text={`页 ${i}`} x={PG.x + PG.w / 2} y={PG.y + (i * PG.h) / 8 + 28} at={at + 3} size={14} anchor="middle" fill={P.inkSoft} />
            </g>
          );
        })}
        <Tag x={PG.x} y={PG.y + PG.h + 30} at={q[0].start} text="大小固定" size={14} kai color={P.inkSoft} />

        {/* 页表 */}
        <Tag x={560} y={330} at={q[3].start} text="页表" size={17} kai color={P.inkSoft} />
        <Table
          x={560}
          y={350}
          colW={[104, 104]}
          head={["页号", "页框"]}
          rows={[
            ["0", "1"],
            ["1", "5"],
            ["2", "2"],
            ["3", "9"],
            ["4", "6"],
          ]}
          at={q[3].start + 4}
          rowH={36}
          headH={32}
          size={14}
        />

        {/* 物理页框 */}
        <Tag x={PF.x} y={PF.y - 18} at={q[1].start + 20} text="物理内存 · 页框" size={16} />
        {Array.from({ length: PF.cols * PF.rows }).map((_, i) => {
          const c = i % PF.cols;
          const r = Math.floor(i / PF.cols);
          const x = PF.x + c * (PF.cell + PF.gap);
          const y = PF.y + r * (PF.cell + PF.gap);
          const at = q[1].start + 24 + i * 3;
          const used = [1, 5, 2, 9, 6].indexOf(i) >= 0;
          return (
            <g key={i}>
              {used ? <Tone shape={rectPts(x, y, PF.cell, PF.cell)} at={at + 3} spacing={8} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(x, y, PF.cell, PF.cell)} w={1.5} at={at} dur={8} />
              <SvgLabel text={String(i)} x={x + PF.cell / 2} y={y + PF.cell / 2 + 5} at={at + 4} size={13} anchor="middle" fill={used ? P.ink : P.inkSoft} />
            </g>
          );
        })}

        {/* 页表就是映射：一个箭头，不画一堆穿表的线 */}
        <Elbow from={[790, 596]} to={[1190, 596]} at={q[2].start + 8} w={2} label="照表找框" labelSize={15} />
        <Tag x={790} y={640} at={q[2].start + 16} text="页号查表 → 页框号 → 拼偏移" size={14} kai color={P.inkSoft} />

        {/* 碎片 */}
        <Tag x={980} y={760} at={q[5].start} text="外部碎片：基本消除" size={16} kai color={P.verdigris} />
        <Tag x={980} y={794} at={q[6].start} text="页内碎片：最后一页填不满" size={16} kai color={P.madder} />
        <Tag x={980} y={846} at={q[8].start} text="页是机械切的，不认逻辑" size={16} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S06 · 段式管理
// ==========================================================================

export const S06: React.FC = () => {
  const q = CUES.s06;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · VI" title="段式" sub="Segmentatio" />

        {/* 逻辑地址 */}
        <Tag x={220} y={296} at={q[2].start} text="逻辑地址" size={16} kai color={P.inkSoft} />
        <Edge shape={rectPts(220, 314, 170, 76)} w={1.8} at={q[2].start + 4} dur={10} />
        <Edge shape={rectPts(390, 314, 170, 76)} w={1.8} at={q[2].start + 6} dur={10} />
        <SvgLabel text="2" x={305} y={362} at={q[2].start + 10} size={26} anchor="middle" />
        <SvgLabel text="300" x={475} y={362} at={q[2].start + 12} size={26} anchor="middle" />
        <SvgLabel text="段号" x={305} y={410} at={q[2].start + 14} size={13} anchor="middle" fill={P.inkSoft} />
        <SvgLabel text="段内偏移" x={475} y={410} at={q[2].start + 16} size={13} anchor="middle" fill={P.inkSoft} />

        {/* 段表 */}
        <Tag x={220} y={472} at={q[3].start} text="段表" size={16} kai color={P.inkSoft} />
        <Table
          x={220}
          y={492}
          colW={[96, 132, 108]}
          head={["段号", "基址", "长度"]}
          rows={[
            ["0", "1500", "200"],
            ["1", "1800", "100"],
            ["2", "3000", "800"],
            ["3", "2400", "100"],
          ]}
          at={q[3].start + 4}
          rowH={42}
          headH={34}
          size={15}
          mark={[2]}
        />

        {/* 段的划分 */}
        <Tag x={760} y={296} at={q[1].start} text="按逻辑结构切" size={16} kai color={P.inkSoft} />
        {[
          ["代码段", "只读 · 可执行"],
          ["数据段", "读写"],
          ["堆段", "向上长"],
          ["栈段", "向下长"],
        ].map(([t, s], i) => {
          const at = q[1].start + 6 + i * 8;
          const y = 320 + i * 62;
          return (
            <g key={t}>
              <Edge shape={rectPts(760, y, 300, 48)} w={1.5} at={at} dur={8} />
              <Tag x={776} y={y + 30} at={at + 3} text={t} size={16} />
              <SvgLabel text={s} x={1044} y={y + 30} at={at + 5} size={12} anchor="end" fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 物理内存 */}
        <Tag x={1180} y={296} at={q[7].start} text="物理内存" size={16} kai color={P.inkSoft} />
        <MemBar
          x={1180}
          y={318}
          w={560}
          h={100}
          at={q[7].start + 4}
          segs={[
            { ratio: 0.16, label: "空", kind: "free" },
            { ratio: 0.2, label: "段0", kind: "used" },
            { ratio: 0.12, label: "段1", kind: "hot" },
            { ratio: 0.16, label: "空", kind: "free" },
            { ratio: 0.36, label: "段2", kind: "used" },
          ]}
          stagger={7}
        />
        <Tag x={1180} y={452} at={q[7].start + 14} text="段内连续，段间不连续" size={14} kai color={P.inkSoft} />

        {/* 越界检查 */}
        <Tag x={1180} y={512} at={q[4].start} text="先查越界" size={16} kai color={P.inkSoft} />
        <CodeLine x={1180} y={552} at={q[4].start + 4} text="300 < 800   ✓" size={20} color={P.verdigris} />
        <Tag x={1180} y={590} at={q[5].start} text="超了就是段越界异常" size={14} kai color={P.madder} />

        {/* 物理地址 */}
        <Tag x={1180} y={644} at={q[6].start} text="物理地址 = 基址 + 偏移" size={16} kai color={P.inkSoft} />
        <SvgLabel text="3000 + 300 = 3300" x={1180} y={690} at={q[6].start + 6} size={26} font="'Consolas',monospace" />

        {/* 优缺点 */}
        <Cut s={{ pts: [[220, 812], [1760, 812]], w: 1, at: q[8].start, dur: 12 }} />
        <Tag x={220} y={852} at={q[8].start + 4} text="长处：按逻辑单位设权限、做共享" size={17} kai color={P.verdigris} />
        <Tag x={220} y={886} at={q[8].start + 10} text="短处：段内仍要连续，还有外部碎片" size={17} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S07 · 段页式
// ==========================================================================

export const S07: React.FC = () => {
  const q = CUES.s07;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · VII" title="段页式" sub="Segmentatio Paginata" />

        {/* 地址三段 */}
        <Tag x={220} y={300} at={q[1].start} text="逻辑地址拆成三段" size={16} kai color={P.inkSoft} />
        {[
          ["段号", 150, 0],
          ["段内页号", 210, 1],
          ["页内偏移", 190, 2],
        ].map(([t, w, i], idx) => {
          const ww = Number(w);
          const x = 220 + [0, 150, 360][idx];
          const at = q[1].start + 6 + idx * 8;
          return (
            <g key={String(t)}>
              <Edge shape={rectPts(x, 320, ww, 76)} w={2} at={at} dur={10} />
              <SvgLabel text={String(t)} x={x + ww / 2} y={368} at={at + 4} size={17} anchor="middle" />
            </g>
          );
        })}
        <SvgLabel text="2" x={295} y={470} at={q[1].start + 30} size={22} anchor="middle" fill={P.inkSoft} />
        <SvgLabel text="1" x={465} y={470} at={q[1].start + 32} size={22} anchor="middle" fill={P.inkSoft} />
        <SvgLabel text="0x0C4" x={675} y={470} at={q[1].start + 34} size={18} anchor="middle" fill={P.inkSoft} />

        {/* 段表 */}
        <Tag x={220} y={530} at={q[2].start} text="段表：只给页表的位置" size={16} kai color={P.inkSoft} />
        <Table
          x={220}
          y={550}
          colW={[90, 140, 110]}
          head={["段号", "页表地址", "长度"]}
          rows={[
            ["0", "PT0", "3 页"],
            ["1", "PT1", "2 页"],
            ["2", "PT2", "4 页"],
          ]}
          at={q[2].start + 4}
          rowH={44}
          headH={34}
          size={15}
          mark={[2]}
        />

        {/* 页表 */}
        <Tag x={700} y={530} at={q[3].start} text="页表：页号 → 页框" size={16} kai color={P.inkSoft} />
        <Table
          x={700}
          y={550}
          colW={[100, 110]}
          head={["页号", "页框"]}
          rows={[
            ["0", "12"],
            ["1", "7"],
            ["2", "3"],
            ["3", "9"],
          ]}
          at={q[3].start + 4}
          rowH={36}
          headH={32}
          size={14}
        />

        {/* 箭头：段表 → 页表 → 物理 */}
        <Elbow from={[564, 634]} to={[694, 610]} at={q[3].start + 10} w={1.5} />
        <Elbow from={[916, 600]} to={[1040, 600]} at={q[3].start + 16} w={1.5} />

        <Tag x={1060} y={540} at={q[4].start} text="两次查表" size={16} kai color={P.madder} />
        <Tag x={1060} y={572} at={q[4].start + 4} text="多一次访存，所以更慢" size={14} kai color={P.inkSoft} />

        {/* 结果 */}
        <Tag x={1060} y={640} at={q[5].start} text="物理地址" size={16} kai color={P.inkSoft} />
        <SvgLabel text="框 3 × 页大小 + 偏移" x={1060} y={686} at={q[5].start + 6} size={19} font="'Consolas',monospace" />

        {/* 对照 */}
        <Cut s={{ pts: [[220, 790], [1760, 790]], w: 1, at: q[6].start, dur: 12 }} />
        <Tag x={220} y={830} at={q[6].start + 4} text="逻辑上分段：保护、共享还在" size={17} kai color={P.verdigris} />
        <Tag x={900} y={830} at={q[6].start + 10} text="物理上分页：外部碎片没了" size={17} kai color={P.verdigris} />
        <Tag x={220} y={876} at={q[6].start + 16} text="代价：段表 + 多张页表，地址翻译更复杂" size={16} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};
