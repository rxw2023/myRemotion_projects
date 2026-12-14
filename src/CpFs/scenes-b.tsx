import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Card, Elbow, Head, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

/** 一格一条的磁盘块带 */
const Strip: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  n: number;
  at: number;
  used?: readonly number[];
  hot?: readonly number[];
  labels?: readonly string[];
  size?: number;
}> = ({ x, y, w, h, n, at, used = [], hot = [], labels, size = 12 }) => {
  const cw = w / n;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const bx = x + i * cw;
        const t = at + i * 1.6;
        const on = used.indexOf(i) >= 0;
        const hi = hot.indexOf(i) >= 0;
        return (
          <g key={i}>
            {on ? <Tone shape={rectPts(bx, y, cw - 2, h)} at={t + 4} spacing={7} angle={hi ? -44 : 52} width={1} flat /> : null}
            <Edge shape={rectPts(bx, y, cw - 2, h)} w={hi ? 2.2 : on ? 1.5 : 1} at={t} dur={7} />
            <SvgLabel
              text={labels ? labels[i] : String(i)}
              x={bx + cw / 2 - 1}
              y={y + h / 2 + 5}
              at={t + 4}
              size={size}
              anchor="middle"
              fill={on ? P.ink : P.inkSoft}
              halo={on}
            />
          </g>
        );
      })}
    </g>
  );
};

// ==========================================================================
// S04 · 五个系统调用
// ==========================================================================

const CALLS: readonly [string, string][] = [
  ["open", "查存在、查权限、建 fd"],
  ["close", "删 fd、减计数、到零才释放"],
  ["read", "内核 → 用户缓冲区"],
  ["write", "用户缓冲区 → 页缓存"],
  ["lseek", "显式移动偏移量"],
];

export const S04: React.FC = () => {
  const q = CUES.s04;
  const hot = [1, 3, 4, 5, 7];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · IV" title="系统调用" sub="Vocatio Systematis" />

        {/* 五个调用 */}
        {CALLS.map(([name, desc], i) => {
          const y = 278 + i * 96;
          const on = hot.indexOf(i) >= 0;
          return (
            <g key={name}>
              <SvgLabel text={name} x={160} y={y + 32} at={q[0].start + i * 6} size={30} font={MONO} fill={on ? P.madder : P.ink} />
              <SvgLabel text={desc} x={160} y={y + 60} at={q[0].start + i * 6 + 4} size={15} font={F.cnKai} fill={P.inkSoft} />
              <Cut s={{ pts: [[160, y + 76], [680, y + 76]], w: 0.7, at: q[0].start + i * 6 + 6, dur: 8 }} />
            </g>
          );
        })}
        <SvgLabel text="一切皆文件" x={160} y={786} at={q[0].start + 40} size={16} font={F.cnKai} fill={P.inkSoft} />

        {/* 数据通路 */}
        <Card x={820} y={330} w={760} h={112} at={q[4].start} title="用户缓冲区" sub="user space">
          <Tag x={846} y={416} at={q[4].start + 10} text="buf　count 字节" size={16} kai color={P.inkSoft} />
        </Card>
        <Card x={820} y={500} w={760} h={112} at={q[5].start} title="页缓存" sub="page cache" fill>
          <Tag x={846} y={586} at={q[5].start + 10} text="攒够了再一起刷" size={16} kai color={P.madder} halo />
        </Card>
        <Card x={820} y={670} w={760} h={112} at={q[5].start + 24} title="磁盘" sub="discus" />

        <Elbow from={[930, 496]} to={[930, 452]} at={q[4].start + 14} first="v" w={2} />
        <Tag x={950} y={472} at={q[4].start + 16} text="read" size={15} kai color={P.verdigris} />
        <Elbow from={[1090, 452]} to={[1090, 496]} at={q[4].start + 20} first="v" w={2} />
        <Tag x={1110} y={472} at={q[4].start + 22} text="write" size={15} kai color={P.madder} />
        <Elbow from={[930, 622]} to={[930, 664]} at={q[5].start + 32} first="v" w={2} />
        <Tag x={950} y={644} at={q[5].start + 34} text="刷盘" size={15} kai color={P.inkSoft} />

        {/* 偏移量 */}
        <Tag x={1620} y={368} at={q[4].start + 26} text="偏移量自动推进" size={14} kai color={P.inkSoft} />
        <Cut s={{ pts: [[1620, 392], [1780, 392]], w: 1.4, at: q[4].start + 30, dur: 10, opt: { taperIn: 0.1, taperOut: 0.2 } }} />
        <SvgLabel text="0 → 5 → 10" x={1620} y={430} at={q[4].start + 34} size={16} font={MONO} fill={P.inkSoft} />

        {/* 两句话 */}
        <Tag x={820} y={818} at={q[6].start} text="延迟写怕断电 → 要紧数据显式 fsync" size={15} kai color={P.madder} />
        <Tag x={820} y={850} at={q[7].start} text="顺序读 → 预读后面几页 → 一次 I/O 换一批命中" size={15} kai color={P.verdigris} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 逻辑结构
// ==========================================================================

export const S05: React.FC = () => {
  const q = CUES.s05;
  const rnd = ["3", "7", "1", "8", "2", "6", "4", "5"];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · V" title="两种摆法" sub="Ordo Logicis" />

        {/* 顺序文件 */}
        <Tag x={180} y={392} at={q[1].start} text="顺序文件" size={22} />
        <Tag x={180} y={424} at={q[1].start + 4} text="记录一条接一条" size={14} kai color={P.inkSoft} />
        <Strip
          x={440}
          y={368}
          w={1180}
          h={78}
          n={8}
          at={q[2].start}
          used={[0, 1, 2, 3, 4]}
          hot={[4]}
          labels={["1", "2", "3", "4", "5", "6", "7", "8"]}
          size={18}
        />
        <Tag x={440} y={476} at={q[2].start + 26} text="读第 5 条：先过前 4 条" size={15} kai color={P.inkSoft} />
        <Cut s={{ pts: [[500, 470], [1080, 470]], w: 1.2, at: q[2].start + 30, dur: 16, opt: { taperIn: 0.1, taperOut: 0.25 } }} />

        {/* 随机文件 */}
        <Tag x={180} y={610} at={q[1].start + 8} text="随机文件" size={22} />
        <Tag x={180} y={642} at={q[1].start + 12} text="按关键字排，可直接定位" size={14} kai color={P.inkSoft} />
        <Strip x={440} y={586} w={1180} h={78} n={8} at={q[3].start} hot={[5]} labels={rnd} size={18} />

        {/* 直达：按关键字落到第 6 格 */}
        <Tag x={1160} y={716} at={q[3].start + 20} text="按关键字算位置，直接落到第 6 条" size={14} kai color={P.verdigris} anchor="middle" />
        <Cut s={{ pts: [[1200, 708], [1200, 676]], w: 1.6, at: q[3].start + 24, dur: 8 }} />
        <Cut s={{ pts: [[1194, 684], [1200, 676], [1206, 684]], w: 1.6, at: q[3].start + 30, dur: 3 }} />

        <Cut s={{ pts: [[180, 790], [1740, 790]], w: 0.8, at: q[4].start, dur: 12 }} />
        <Tag x={180} y={826} at={q[4].start + 4} text="一个适合批量扫，一个适合点查；真正决定性能的，是物理结构" size={17} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S06 · 物理结构（上）：连续 / 链式 / FAT
// ==========================================================================

const N16 = 16;
const CONT = [5, 6, 7, 8, 9, 10];
const CHAIN = [1, 6, 10, 14];
const FAT_USED = [1, 8, 3, 12];

export const S06: React.FC = () => {
  const q = CUES.s06;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · VI" title="摊在盘上" sub="Structura Physica I" />

        {/* 连续分配 */}
        <Tag x={170} y={356} at={q[1].start} text="连续分配" size={21} />
        <Tag x={170} y={386} at={q[1].start + 4} text="目录记：起始块 + 块数" size={13} kai color={P.inkSoft} />
        <Strip x={520} y={330} w={1060} h={86} n={N16} at={q[1].start + 6} used={CONT} hot={[5, 10]} size={14} />
        <Tag x={520} y={456} at={q[1].start + 34} text="19 … 24，六块连着" size={15} kai color={P.inkSoft} />

        {/* 链式分配 */}
        <Tag x={170} y={524} at={q[4].start} text="链式分配" size={21} />
        <Tag x={170} y={554} at={q[4].start + 4} text="每块末尾存下一块号" size={13} kai color={P.inkSoft} />
        <Strip x={520} y={504} w={1060} h={86} n={N16} at={q[4].start + 6} used={CHAIN} hot={CHAIN} size={14} />

        {/* 链上的箭头 */}
        {CHAIN.slice(0, -1).map((_, i) => {
          const cw = 1060 / N16;
          const cx1 = 520 + CHAIN[i] * cw + cw / 2;
          const cx2 = 520 + CHAIN[i + 1] * cw + cw / 2;
          const at = q[4].start + 26 + i * 10;
          return (
            <g key={i}>
              <Cut s={{ pts: [[cx1, 500], [cx1, 486], [cx2, 486], [cx2, 500]], w: 1.4, at, dur: 10, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
              <Cut s={{ pts: [[cx2 - 5, 492], [cx2, 500], [cx2 + 5, 492]], w: 1.4, at: at + 8, dur: 3 }} />
            </g>
          );
        })}
        <Tag x={520} y={622} at={q[4].start + 44} text="块 2 → 7 → 11 → 15 → 结束（-1 表示终止）" size={15} kai color={P.inkSoft} />

        {/* FAT */}
        <Cut s={{ pts: [[170, 650], [1750, 650]], w: 0.8, at: q[5].start, dur: 12 }} />
        <Tag x={170} y={700} at={q[5].start + 4} text="文件分配表 FAT" size={21} />
        <Tag x={170} y={730} at={q[5].start + 8} text="链接集中到一张表" size={13} kai color={P.inkSoft} />
        <Strip x={520} y={676} w={1060} h={76} n={N16} at={q[5].start + 10} used={FAT_USED} hot={FAT_USED} size={13} />

        <Table
          x={520}
          y={772}
          colW={[120, 120, 120, 120]}
          head={["块 2", "块 7", "块 11", "块 15"]}
          rows={[["→ 7", "→ 11", "→ 15", "—"]]}
          at={q[6].start}
          rowH={30}
          headH={28}
          size={13}
          stagger={4}
        />
        <Tag x={1060} y={808} at={q[6].start + 10} text="表常驻内存，顺着表跳" size={14} kai color={P.verdigris} />
        <Tag x={1060} y={840} at={q[7].start} text="代价：盘越大表越大" size={14} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S07 · 物理结构（下）：索引 / 多级 / 混合
// ==========================================================================

const IDX_BLK = { x: 300, y: 330, w: 210, h: 150 };
const DATA = { x: 900, y: 336, cell: 96, gap: 16 };

export const S07: React.FC = () => {
  const q = CUES.s07;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · VII" title="索引与混合" sub="Structura Physica II" />

        {/* 索引块 */}
        <Tag x={IDX_BLK.x} y={IDX_BLK.y - 14} at={q[0].start} text="索引块" size={16} kai color={P.inkSoft} />
        <Edge shape={rectPts(IDX_BLK.x, IDX_BLK.y, IDX_BLK.w, IDX_BLK.h)} w={2} at={q[0].start + 4} dur={12} double />
        {["200", "201", "202", "…", "1100"].map((t, i) => (
          <SvgLabel key={i} text={t} x={IDX_BLK.x + 105} y={IDX_BLK.y + 30 + i * 26} at={q[0].start + 10 + i * 4} size={14} font={MONO} anchor="middle" fill={P.inkSoft} />
        ))}

        <Elbow from={[IDX_BLK.x + IDX_BLK.w + 8, IDX_BLK.y + 40]} to={[DATA.x - 18, IDX_BLK.y + 40]} at={q[1].start} dash />

        {["块 200", "块 201", "块 202"].map((t, i) => {
          const x = DATA.x + i * (DATA.cell + DATA.gap);
          const at = q[1].start + 10 + i * 6;
          return (
            <g key={t}>
              <Tone shape={rectPts(x, DATA.y, DATA.cell, DATA.cell)} at={at + 4} spacing={7} angle={52} width={1} flat />
              <Edge shape={rectPts(x, DATA.y, DATA.cell, DATA.cell)} w={1.6} at={at} dur={8} />
              <SvgLabel text={t} x={x + DATA.cell / 2} y={DATA.y + DATA.cell / 2 + 5} at={at + 6} size={14} anchor="middle" halo />
            </g>
          );
        })}

        {/* 算一笔 */}
        <Cut s={{ pts: [[300, 520], [1740, 520]], w: 0.8, at: q[2].start, dur: 12 }} />
        <Tag x={300} y={556} at={q[2].start + 4} text="文件 4 MB · 块 4 KB · 块号 4 B" size={17} />
        <Tag x={300} y={592} at={q[3].start} text="4 MB ÷ 4 KB = 1024 块　｜　4 KB ÷ 4 B = 1024 个号" size={16} kai color={P.verdigris} />
        <Tag x={300} y={626} at={q[3].start + 6} text="一个索引块，正好记下全部块号" size={14} kai color={P.inkSoft} />

        {/* 多级 */}
        <Tag x={300} y={684} at={q[4].start} text="文件再大 → 索引块里放索引块" size={16} />
        <Edge shape={rectPts(300, 700, 120, 54)} w={1.5} at={q[4].start + 6} dur={8} />
        <SvgLabel text="一级" x={360} y={732} at={q[4].start + 10} size={13} anchor="middle" />
        <Elbow from={[428, 727]} to={[520, 727]} at={q[4].start + 12} dash />
        <Edge shape={rectPts(530, 700, 120, 54)} w={1.5} at={q[4].start + 14} dur={8} />
        <SvgLabel text="二级" x={590} y={732} at={q[4].start + 18} size={13} anchor="middle" />
        <Elbow from={[658, 727]} to={[740, 727]} at={q[4].start + 20} dash />
        <Edge shape={rectPts(750, 700, 120, 54)} w={1.5} at={q[4].start + 22} dur={8} />
        <SvgLabel text="数据块" x={810} y={732} at={q[4].start + 26} size={13} anchor="middle" />
        <Tag x={900} y={732} at={q[5].start} text="小文件：两个块也占一整个索引块" size={14} kai color={P.madder} />

        {/* 混合索引 */}
        <Cut s={{ pts: [[300, 788], [1740, 788]], w: 1, at: q[6].start, dur: 12 }} />
        <Tag x={300} y={822} at={q[6].start + 4} text="混合索引 · inode 内" size={16} />
        {["直接 ×12", "一级", "二级", "三级"].map((t, i) => {
          const x = 620 + i * 210;
          const at = q[7].start + i * 8;
          const on = i > 0;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 796, 190, 46)} w={on ? 1.8 : 1.2} at={at} dur={8} />
              <SvgLabel text={t} x={x + 95} y={823} at={at + 4} size={13} anchor="middle" fill={on ? P.madder : P.ink} />
            </g>
          );
        })}
        <SvgLabel text="↘ 大文件才走到后面几级" x={1450} y={868} at={q[7].start + 34} size={12} font={F.cnKai} fill={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
