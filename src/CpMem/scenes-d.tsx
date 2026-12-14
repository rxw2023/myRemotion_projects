import React from "react";
import { Sheet, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Head, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S11 · Clock / 改进型 Clock / LFU
// ==========================================================================

const CLK = { cx: 660, cy: 500, r: 186 };

export const S11: React.FC = () => {
  const q = CUES.s11;
  const bits = ["1", "0", "1", "0", "1", "0", "1", "1"];
  const hand = 2;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · XI" title="时钟算法" sub="Horologium" />

        {/* 环 */}
        <Cut s={{ pts: ellipsePts(CLK.cx, CLK.cy, CLK.r + 44, CLK.r + 44, 90), w: 2.4, at: 4, dur: 18, opt: { swell: 0.15 } }} />
        <Cut s={{ pts: ellipsePts(CLK.cx, CLK.cy, CLK.r + 37, CLK.r + 37, 80), w: 0.8, at: 8, dur: 16 }} />

        {Array.from({ length: 8 }).map((_, i) => {
          const a = -90 + i * 45;
          const p = polar(CLK.cx, CLK.cy, CLK.r, a);
          const at = q[1].start + i * 5;
          const hot = bits[i] === "1";
          return (
            <g key={i}>
              <Edge shape={rectPts(p[0] - 36, p[1] - 25, 72, 50)} w={1.6} at={at} dur={8} />
              <SvgLabel text={`页${i}`} x={p[0]} y={p[1] - 3} at={at + 3} size={13} anchor="middle" />
              <SvgLabel text={bits[i]} x={p[0]} y={p[1] + 17} at={at + 5} size={15} anchor="middle" fill={hot ? P.madder : P.inkSoft} />
            </g>
          );
        })}

        {/* 指针 */}
        {(() => {
          const a = -90 + hand * 45;
          const tip = polar(CLK.cx, CLK.cy, CLK.r - 62, a);
          const ang = (a * Math.PI) / 180;
          const head: [number, number] = [tip[0] + Math.cos(ang) * 14, tip[1] + Math.sin(ang) * 14];
          return (
            <g>
              <Cut s={{ pts: [polar(CLK.cx, CLK.cy, 22, a), tip], w: 3, at: q[1].start + 30, dur: 10, opt: { taperIn: 0.15, taperOut: 0.1 } }} />
              <Cut
                s={{
                  pts: [polar(head[0], head[1], 11, a + 210), head, polar(head[0], head[1], 11, a - 210)],
                  w: 3,
                  at: q[1].start + 40,
                  dur: 5,
                }}
              />
            </g>
          );
        })()}
        <Cut s={{ pts: [[CLK.cx - 7, CLK.cy], [CLK.cx + 7, CLK.cy]], w: 2.6, at: q[1].start + 34, dur: 5 }} />
        <Cut s={{ pts: [[CLK.cx, CLK.cy - 7], [CLK.cx, CLK.cy + 7]], w: 2.6, at: q[1].start + 35, dur: 5 }} />
        <SvgLabel text="指针" x={CLK.cx} y={CLK.cy + 34} at={q[1].start + 38} size={13} anchor="middle" fill={P.inkSoft} />

        {/* 访问位规则 */}
        <Tag x={1000} y={300} at={q[2].start} text="访问位 = 1" size={18} />
        <Tag x={1000} y={332} at={q[2].start + 4} text="刚用过 → 清零，放行" size={14} kai color={P.inkSoft} />
        <Tag x={1000} y={390} at={q[3].start} text="访问位 = 0" size={18} />
        <Tag x={1000} y={422} at={q[3].start + 4} text="没碰过 → 换掉它" size={14} kai color={P.madder} />

        {/* 改进型 Clock */}
        <Cut s={{ pts: [[1000, 470], [1740, 470]], w: 1, at: q[4].start, dur: 10 }} />
        <Tag x={1000} y={506} at={q[4].start + 4} text="改进型：再看修改位" size={18} />
        <Table
          x={1000}
          y={524}
          colW={[120, 120, 240]}
          head={["访问位", "修改位", "动作"]}
          rows={[
            ["0", "0", "直接换"],
            ["0", "1", "写回后换"],
            ["1", "0", "清零跳过"],
            ["1", "1", "清零跳过"],
          ]}
          at={q[4].start + 6}
          rowH={36}
          headH={32}
          size={14}
          mark={[1]}
        />
        <Tag x={1000} y={740} at={q[5].start} text="优先换没改过的，省一次磁盘写" size={14} kai color={P.inkSoft} />

        {/* LFU */}
        <Cut s={{ pts: [[1000, 786], [1740, 786]], w: 1, at: q[6].start, dur: 10 }} />
        <Tag x={1000} y={822} at={q[6].start + 4} text="LFU：按访问次数淘汰" size={17} />
        <Tag x={1000} y={854} at={q[6].start + 8} text="次数少的先走，但老页次数高，赖着不走" size={14} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S12 · 收口
// ==========================================================================

const STEPS = [
  ["连续", "按整块分", 0],
  ["离散", "页 / 段 / 段页", 1],
  ["虚拟", "按需调入", 2],
  ["置换", "挑一页换出", 3],
] as const;

export const S12: React.FC = () => {
  const q = CUES.s12;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA IV · XII" title="一条线" sub="Linea Una" />

        {/* 演进轴 */}
        <Cut s={{ pts: [[260, 430], [1660, 430]], w: 2, at: q[0].start, dur: 22, opt: { swell: 0.2 } }} />

        {STEPS.map(([t, s, i]) => {
          const at = q[Number(i) < 3 ? Number(i) : 3].start + 6 + Number(i) * 6;
          const x = 320 + Number(i) * 400;
          return (
            <g key={t}>
              <Cut s={{ pts: ellipsePts(x, 430, 12, 12, 24), w: 2.6, at, dur: 8 }} />
              <Tag x={x} y={380} at={at + 4} text={t} size={24} anchor="middle" />
              <Tag x={x} y={486} at={at + 7} text={s} size={15} anchor="middle" kai color={P.inkSoft} />
            </g>
          );
        })}

        {/* 三层对照 */}
        <Cut s={{ pts: [[220, 560], [1700, 560]], w: 1, at: q[1].start, dur: 12 }} />
        <Tag x={220} y={600} at={q[1].start + 4} text="页式求效率 · 段式求逻辑 · 段页式两头都要" size={18} kai color={P.inkSoft} />
        <Tag x={220} y={644} at={q[2].start} text="虚拟存储把外存接进来，置换算法决定换谁" size={17} kai color={P.inkSoft} />

        {/* 一句话 */}
        <Tag x={960} y={736} at={q[3].start} text="用有限的内存，装下无限的地址" size={24} anchor="middle" kai />

        <CutText text="memoria finita, spatium infinitum" x={960} y={806} at={q[3].start + 20} size={24} font={F.script} color={P.inkSoft} anchor="middle" />

        <Tag x={960} y={872} at={q[4].start} text="下一张，文件" size={20} anchor="middle" kai />
        <Cut s={{ pts: [[1024, 890], [1150, 890]], w: 1.4, at: q[4].start + 6, dur: 10, opt: { taperIn: 0.1, taperOut: 0.2 } }} />
        <Cut s={{ pts: [[1150, 890], [1142, 885]], w: 1.4, at: q[4].start + 12, dur: 3 }} />
        <Cut s={{ pts: [[1150, 890], [1142, 895]], w: 1.4, at: q[4].start + 13, dur: 3 }} />
      </svg>

      <Colophon at={q[4].start + 20} />
    </Sheet>
  );
};
