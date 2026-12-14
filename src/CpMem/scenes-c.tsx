import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, curve, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Head, RefRow, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S08 · 虚拟存储器
// ==========================================================================

export const S08: React.FC = () => {
  const q = CUES.s08;
  const resident = [0, 2, 5, 8];
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · VIII" title="虚拟存储器" sub="Memoria Virtualis" />

        {/* 虚拟地址空间 */}
        <Tag x={280} y={296} at={q[1].start} text="虚拟地址空间" size={16} kai color={P.inkSoft} />
        {Array.from({ length: 10 }).map((_, i) => {
          const at = q[1].start + 6 + i * 4;
          const y = 316 + i * 46;
          const inMem = resident.indexOf(i) >= 0;
          return (
            <g key={i}>
              {inMem ? <Tone shape={rectPts(280, y, 200, 40)} at={at + 3} spacing={8} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(280, y, 200, 40)} w={1.4} at={at} dur={8} />
              {inMem ? <rect x={352} y={y + 8} width={56} height={24} fill={P.paper} /> : null}
              <SvgLabel text={`页 ${i}`} x={380} y={y + 26} at={at + 3} size={15} anchor="middle" />
              <SvgLabel text={inMem ? "内存" : "外存"} x={496} y={y + 26} at={at + 5} size={13} fill={inMem ? P.verdigris : P.inkSoft} />
            </g>
          );
        })}

        {/* 物理内存 */}
        <Tag x={700} y={296} at={q[5].start} text="物理内存" size={16} kai color={P.inkSoft} />
        {Array.from({ length: 6 }).map((_, i) => {
          const at = q[5].start + 6 + i * 4;
          const y = 320 + i * 66;
          const used = i < 4;
          return (
            <g key={i}>
              {used ? <Tone shape={rectPts(700, y, 230, 56)} at={at + 3} spacing={9} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(700, y, 230, 56)} w={1.5} at={at} dur={8} />
              {used ? <rect x={778} y={y + 16} width={74} height={26} fill={P.paper} /> : null}
              <SvgLabel text={used ? `页 ${resident[i]}` : "空闲"} x={815} y={y + 35} at={at + 4} size={15} anchor="middle" fill={used ? P.ink : P.inkSoft} />
            </g>
          );
        })}

        {/* 外存 */}
        <Tag x={1120} y={296} at={q[6].start} text="外存 · 交换区" size={16} kai color={P.inkSoft} />
        <Edge shape={rectPts(1120, 320, 300, 396)} w={2.2} at={q[6].start + 4} dur={14} double />
        {[0, 1, 2, 3, 4].map((i) => (
          <Cut key={i} s={{ pts: [[1146, 366 + i * 74], [1394, 366 + i * 74]], w: 1.1, at: q[6].start + 10 + i * 4, dur: 8 }} />
        ))}
        <SvgLabel text="暂不用的页" x={1270} y={700} at={q[6].start + 30} size={14} anchor="middle" fill={P.inkSoft} />

        {/* 缺页调入 */}
        <Cut
          s={{
            pts: curve(
              [
                [1120, 500],
                [1000, 540],
                [934, 520],
              ],
              false,
              8,
            ),
            w: 1.8,
            at: q[6].start + 18,
            dur: 12,
            opt: { taperIn: 0.08, taperOut: 0.12 },
          }}
        />
        <SvgLabel text="缺页调入" x={1028} y={568} at={q[6].start + 24} size={14} font={F.cnKai} anchor="middle" fill={P.verdigris} />

        {/* 置换换出 */}
        <Cut
          s={{
            pts: curve(
              [
                [700, 600],
                [560, 620],
                [420, 660],
              ],
              false,
              8,
            ),
            w: 1.6,
            at: q[7].start,
            dur: 12,
            opt: { taperIn: 0.1, taperOut: 0.16 },
          }}
        />
        <SvgLabel text="选一页换出" x={620} y={742} at={q[7].start + 6} size={15} font={F.cnKai} anchor="middle" fill={P.madder} />

        {/* 要点 */}
        <Tag x={1480} y={352} at={q[2].start} text="局部性原理" size={17} kai color={P.inkSoft} />
        <Tag x={1480} y={388} at={q[2].start + 4} text="一段时间只碰少量页" size={14} kai color={P.inkSoft} />
        <Tag x={1480} y={452} at={q[3].start} text="地址空间 > 物理内存" size={16} kai />
        <Tag x={1480} y={516} at={q[4].start} text="有效位：在不在内存" size={15} kai color={P.inkSoft} />
        <Tag x={1480} y={580} at={q[5].start} text="不在 → 缺页" size={15} kai color={P.madder} />
        <Tag x={1480} y={644} at={q[7].start} text="满了 → 置换" size={15} kai color={P.madder} />
        <Tag x={1480} y={740} at={q[7].start + 8} text="虚拟内存 = 请求调页 + 置换" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S09 · 驻留集与抖动
// ==========================================================================

export const S09: React.FC = () => {
  const q = CUES.s09;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · IX" title="驻留集与抖动" sub="Residentia et Thrashing" />

        {/* 进程的页 */}
        <Tag x={200} y={296} at={q[0].start} text="进程的 8 页" size={16} kai color={P.inkSoft} />
        {Array.from({ length: 8 }).map((_, i) => {
          const at = q[0].start + 6 + i * 5;
          const y = 320 + i * 46;
          const inMem = i < 3;
          return (
            <g key={i}>
              {inMem ? <Tone shape={rectPts(200, y, 200, 40)} at={at + 3} spacing={8} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(200, y, 200, 40)} w={1.4} at={at} dur={8} />
              {inMem ? <rect x={272} y={y + 8} width={56} height={24} fill={P.paper} /> : null}
              <SvgLabel text={`页 ${i}`} x={300} y={y + 26} at={at + 3} size={15} anchor="middle" />
              <SvgLabel text={inMem ? "驻留" : "在磁盘"} x={420} y={y + 26} at={at + 6} size={13} fill={inMem ? P.verdigris : P.inkSoft} />
            </g>
          );
        })}

        {/* 抖动曲线：驻留集 → CPU 利用率 */}
        <Tag x={700} y={296} at={q[2].start} text="驻留集大小 → CPU 利用率" size={16} kai color={P.inkSoft} />
        <Cut s={{ pts: [[700, 660], [700, 344]], w: 1.8, at: q[2].start + 4, dur: 12 }} />
        <Cut s={{ pts: [[700, 660], [1260, 660]], w: 1.8, at: q[2].start + 8, dur: 12 }} />
        <SvgLabel text="CPU 利用率" x={700} y={330} at={q[2].start + 10} size={13} fill={P.inkSoft} />
        <SvgLabel text="驻留集" x={1270} y={666} at={q[2].start + 12} size={13} anchor="end" fill={P.inkSoft} />

        {/* 曲线：上升 → 峰值 → 骤降 */}
        <Cut
          s={{
            pts: curve(
              [
                [700, 660],
                [800, 560],
                [880, 430],
                [940, 400],
                [1000, 470],
                [1080, 620],
                [1160, 648],
              ],
              false,
              10,
            ),
            w: 2.6,
            at: q[2].start + 16,
            dur: 22,
            opt: { swell: 0.4, taperIn: 0.04, taperOut: 0.08 },
          }}
        />
        <SvgLabel text="抖动区" x={1090} y={592} at={q[2].start + 40} size={15} font={F.cnKai} anchor="middle" fill={P.madder} />
        <Cut s={{ pts: [[1000, 400], [1000, 680]], w: 1, at: q[2].start + 42, dur: 8 }} />

        {/* 换入换出箭头 */}
        <Cut
          s={{
            pts: curve(
              [
                [440, 420],
                [500, 470],
                [540, 470],
              ],
              false,
              8,
            ),
            w: 1.4,
            at: q[2].start + 26,
            dur: 10,
            opt: { taperIn: 0.1, taperOut: 0.14 },
          }}
        />
        <SvgLabel text="⇄" x={500} y={444} at={q[2].start + 30} size={16} anchor="middle" fill={P.madder} />
        <SvgLabel text="来回换" x={500} y={500} at={q[2].start + 32} size={13} font={F.cnKai} anchor="middle" fill={P.madder} />

        {/* 分配与置换策略 */}
        <Cut s={{ pts: [[700, 730], [1760, 730]], w: 1, at: q[4].start, dur: 12 }} />
        <Tag x={700} y={768} at={q[4].start + 4} text="分配：固定 / 可变　　置换：局部 / 全局" size={16} kai color={P.inkSoft} />

        <Edge shape={rectPts(700, 796, 500, 78)} w={1.6} at={q[5].start} dur={10} />
        <Tag x={720} y={828} at={q[5].start + 4} text="局部置换" size={17} />
        <Tag x={720} y={856} at={q[5].start + 8} text="只在自己页里挑，互不干扰" size={13} kai color={P.inkSoft} />

        <Edge shape={rectPts(1260, 796, 500, 78)} w={1.6} at={q[6].start} dur={10} />
        <Tag x={1280} y={828} at={q[6].start + 4} text="全局置换" size={17} />
        <Tag x={1280} y={856} at={q[6].start + 8} text="整个内存挑，利用率高但互相影响" size={13} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S10 · 置换算法（FIFO / OPT / LRU）
// ==========================================================================

const REF = ["7", "0", "1", "2", "0", "3", "0", "4"];

type Algo = { name: string; sub: string; states: string[][]; faults: number };

const ALGOS: Algo[] = [
  {
    name: "FIFO",
    sub: "最早进来的先走",
    states: [
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["0", "1", "2"],
      ["0", "1", "2"],
      ["1", "2", "3"],
      ["2", "3", "0"],
      ["3", "0", "4"],
    ],
    faults: 7,
  },
  {
    name: "OPT",
    sub: "换将来最晚用的",
    states: [
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["0", "1", "2"],
      ["0", "1", "2"],
      ["0", "3", "2"],
      ["0", "3", "2"],
      ["0", "3", "4"],
    ],
    faults: 6,
  },
  {
    name: "LRU",
    sub: "换最久没用过的",
    states: [
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["7", "0", "1"],
      ["0", "1", "2"],
      ["1", "2", "0"],
      ["2", "0", "3"],
      ["2", "3", "0"],
      ["3", "0", "4"],
    ],
    faults: 6,
  },
];

const HITS = [4, 6];

export const S10: React.FC = () => {
  const q = CUES.s10;
  const GX = 320;
  const GW = 100;
  const GAP = 30;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · X" title="置换算法" sub="Algorithimi Substitutionis" />

        <RefRow x={GX} y={292} cell={GW} vals={REF} at={2} hits={HITS} label="引用串" gap={GAP} />

        {ALGOS.map((a, ai) => {
          const at = ai === 0 ? q[1].start : ai === 1 ? q[4].start : q[6].start;
          const y = 400 + ai * 168;
          return (
            <g key={a.name}>
              <Tag x={180} y={y + 34} at={at} text={a.name} size={20} />
              <Tag x={180} y={y + 62} at={at + 4} text={a.sub} size={13} kai color={P.inkSoft} />
              {a.states.map((st, si) => {
                const hit = HITS.indexOf(si) >= 0;
                return (
                  <g key={si}>
                    {st.map((v, vi) => {
                      const x = GX + si * (GW + GAP);
                      const yy = y + vi * 34;
                      return (
                        <g key={vi}>
                          <Edge shape={rectPts(x, yy, GW, 28)} w={1.4} at={at + 8 + si * 6} dur={7} />
                          <SvgLabel text={v} x={x + GW / 2} y={yy + 19} at={at + 11 + si * 6} size={14} anchor="middle" />
                        </g>
                      );
                    })}
                    <SvgLabel
                      text={hit ? "✓" : "×"}
                      x={GX + si * (GW + GAP) + GW / 2}
                      y={y + 130}
                      at={at + 14 + si * 6}
                      size={15}
                      anchor="middle"
                      fill={hit ? P.verdigris : P.madder}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* 缺页次数 */}
        <Cut s={{ pts: [[180, 896], [1500, 896]], w: 1, at: q[8].start, dur: 12 }} />
        <Tag x={180} y={932} at={q[8].start + 4} text="缺页：FIFO 7 次 · OPT 6 次 · LRU 6 次" size={17} kai color={P.inkSoft} />

        {/* 结论 */}
        <Tag x={1420} y={600} at={q[4].start} text="OPT 是标准答案" size={16} kai color={P.verdigris} />
        <Tag x={1420} y={768} at={q[7].start} text="LRU 用过去猜未来" size={16} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
