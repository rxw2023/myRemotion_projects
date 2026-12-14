import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { ArcArrow, Elbow, Head, Node, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S09 · 死锁：四条件 / 预防 / 银行家
// ==========================================================================

const RING = { cx: 402, cy: 404, r: 148 };
const ringPt = (deg: number) => polar(RING.cx, RING.cy, RING.r, deg);

const BANK: readonly (readonly [string, string, string, string])[] = [
  ["P0", "7 5 3", "0 1 0", "7 4 3"],
  ["P1", "3 2 2", "2 0 0", "1 2 2"],
  ["P2", "9 0 2", "3 0 2", "6 0 0"],
  ["P3", "2 2 2", "2 1 1", "0 1 1"],
  ["P4", "4 3 3", "0 0 2", "4 3 1"],
];

const PREVENT: readonly (readonly [string, number])[] = [
  ["资源虚拟化 → 破互斥", 0],
  ["一次性申请 → 破占有等待", 1],
  ["允许抢占 → 破非抢占", 2],
  ["按编号顺序申请 → 破循环等待", 3],
];

export const S09: React.FC = () => {
  const q = CUES.s09;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · IX" title="死锁" sub="Interclusio" />

        {/* 循环等待的环 */}
        <Tag x={150} y={272} at={q[0].start + 4} text="环：每个都在等下一个" size={16} kai color={P.inkSoft} />
        {[0, 90, 180, 270].map((a, i) => {
          const p = ringPt(a);
          return <Node key={a} cx={p[0]} cy={p[1]} r={36} at={q[0].start + 10 + i * 6} label={`P${i}`} labelSize={17} />;
        })}
        {[
          [-76, -14],
          [14, 76],
          [104, 166],
          [194, 256],
        ].map(([a0, a1], i) => (
          <ArcArrow key={i} cx={RING.cx} cy={RING.cy} r={RING.r} a0={a0} a1={a1} at={q[0].start + 22 + i * 8} w={1.8} />
        ))}

        {/* 四个必要条件 */}
        {[
          ["互斥", "资源一次只能给一个进程", 700, 268, "I"],
          ["占有并等待", "拿着手里的，再要新的", 1230, 268, "II"],
          ["非抢占", "别人不能强抢，只能等释放", 700, 420, "III"],
          ["循环等待", "等待链首尾相接", 1230, 420, "IV"],
        ].map(([t, s, x, y, n], i) => {
          const at = q[1].start + i * 14;
          const X = Number(x);
          const Y = Number(y);
          return (
            <g key={String(t)}>
              <Edge shape={rectPts(X, Y, 490, 128)} w={2} at={at} dur={12} double />
              <Tag x={X + 18} y={Y + 42} at={at + 6} text={String(t)} size={22} />
              <Tag x={X + 18} y={Y + 78} at={at + 10} text={String(s)} size={15} kai color={P.inkSoft} />
              <SvgLabel text={String(n)} x={X + 464} y={Y + 40} at={at + 8} size={16} anchor="end" italic />
            </g>
          );
        })}

        {/* 预防：破坏一个 */}
        <Cut s={{ pts: [[150, 588], [900, 588]], w: 1.2, at: q[2].start, dur: 12 }} />
        <Tag x={150} y={576} at={q[2].start + 2} text="预防：破坏任意一个" size={16} kai color={P.inkSoft} />
        {PREVENT.map(([t, i]) => {
          const at = (i < 2 ? q[2].start : q[3].start) + (i % 2) * 12 + 8;
          const y = 628 + i * 40;
          return (
            <g key={String(t)}>
              <Cut s={{ pts: [[150, y], [158, y - 5], [166, y]], w: 1.3, at, dur: 6 }} />
              <Tag x={178} y={y + 1} at={at + 3} text={String(t)} size={16} />
            </g>
          );
        })}
        <Tag x={150} y={804} at={q[4].start} text="代价：利用率低 · 并发度小 · 可能饿死" size={15} kai color={P.madder} />

        {/* 避免：银行家 */}
        <Cut s={{ pts: [[980, 588], [1780, 588]], w: 1.2, at: q[5].start, dur: 12 }} />
        <Tag x={980} y={576} at={q[5].start + 2} text="避免：分配前算一遍" size={16} kai color={P.inkSoft} />
        <SvgLabel text="Available = 3 3 2" x={1780} y={580} at={q[6].start + 24} size={14} anchor="end" font="'Consolas',monospace" fill={P.inkSoft} />

        {/* 表格 */}
        <Edge shape={rectPts(980, 604, 800, 196)} w={1.8} at={q[6].start} dur={14} />
        {["", "Max", "Allocation", "Need"].map((h, i) => (
          <SvgLabel
            key={h || "p"}
            text={h}
            x={1020 + i * 190}
            y={632}
            at={q[6].start + 4 + i * 2}
            size={14}
            font={F.roman}
            anchor={i === 0 ? "start" : "middle"}
            fill={P.inkSoft}
          />
        ))}
        {BANK.map((row, ri) => {
          const at = q[6].start + 10 + ri * 7;
          const y = 660 + ri * 34;
          return (
            <g key={row[0]}>
              <Cut s={{ pts: [[996, y + 9], [1764, y + 9]], w: 0.7, at: at - 2, dur: 8 }} />
              <SvgLabel text={row[0]} x={1020} y={y} at={at} size={15} anchor="start" />
              {row.slice(1).map((c, ci) => (
                <SvgLabel key={ci} text={c} x={1210 + ci * 190} y={y} at={at + 2} size={14} font="'Consolas',monospace" anchor="middle" />
              ))}
              <SvgLabel text="✓" x={1772} y={y} at={q[8].start + ri * 7} size={14} anchor="middle" fill={P.verdigris} />
            </g>
          );
        })}

        {/* 安全序列 */}
        <Tag x={980} y={830} at={q[8].start} text="安全序列：P1 → P3 → P0 → P2 → P4" size={17} />
        <SvgLabel text="不安全 ≠ 死锁，只是前兆" x={150} y={836} at={q[8].start + 10} size={15} font={F.cnKai} fill={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S10 · 检测解除 + 五张图版收口
// ==========================================================================

const TABS = [
  ["I", "进程", "单位"],
  ["II", "调度", "顺序"],
  ["III", "同步", "规矩"],
  ["IV", "问题", "翻译"],
  ["V", "死锁", "代价"],
] as const;

export const S10: React.FC = () => {
  const q = CUES.s10;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · X" title="检测与收口" sub="Detectio et Finis" />

        {/* 资源分配图 */}
        <Tag x={150} y={266} at={q[1].start} text="资源分配图" size={16} kai color={P.inkSoft} />
        <Edge shape={rectPts(200, 300, 140, 72)} w={2.2} at={q[1].start + 6} dur={12} double />
        <SvgLabel text="P1" x={270} y={344} at={q[1].start + 12} size={20} anchor="middle" />
        <Edge shape={rectPts(650, 300, 140, 72)} w={2.2} at={q[1].start + 10} dur={12} double />
        <SvgLabel text="P2" x={720} y={344} at={q[1].start + 16} size={20} anchor="middle" />

        <Cut s={{ pts: ellipsePts(498, 336, 38, 38, 48), w: 2, at: q[1].start + 14, dur: 10 }} />
        <SvgLabel text="R1" x={498} y={342} at={q[1].start + 18} size={15} anchor="middle" />
        <Cut s={{ pts: ellipsePts(498, 520, 38, 38, 48), w: 2, at: q[1].start + 16, dur: 10 }} />
        <SvgLabel text="R2" x={498} y={526} at={q[1].start + 20} size={15} anchor="middle" />

        {/* 请求边 / 分配边 */}
        <Cut s={{ pts: [[344, 336], [454, 336]], w: 1.6, at: q[1].start + 22, dur: 8, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
        <Cut s={{ pts: [[450, 331], [457, 336], [450, 341]], w: 1.7, at: q[1].start + 28, dur: 4 }} />
        <SvgLabel text="请求" x={400} y={318} at={q[1].start + 26} size={13} font={F.cnKai} anchor="middle" fill={P.inkSoft} />
        <Cut s={{ pts: [[540, 336], [644, 336]], w: 1.6, at: q[1].start + 26, dur: 8, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
        <Cut s={{ pts: [[639, 331], [646, 336], [639, 341]], w: 1.7, at: q[1].start + 32, dur: 4 }} />
        <SvgLabel text="分配" x={592} y={318} at={q[1].start + 30} size={13} font={F.cnKai} anchor="middle" fill={P.inkSoft} />

        {/* 下半环 */}
        <Elbow from={[720, 376]} to={[540, 520]} at={q[2].start} first="v" w={1.6} />
        <Elbow from={[456, 520]} to={[270, 376]} at={q[2].start + 10} first="h" w={1.6} />

        <SvgLabel text="有环 → 可能死锁" x={150} y={606} at={q[2].start + 18} size={16} font={F.cnKai} fill={P.inkSoft} />
        <SvgLabel text="单实例资源：有环即死锁" x={150} y={632} at={q[2].start + 24} size={15} font={F.cnKai} fill={P.inkSoft} />

        {/* 解除三招 */}
        <Tag x={980} y={266} at={q[3].start} text="解除" size={16} kai color={P.inkSoft} />
        {[
          ["资源剥夺", "抢过来，先让别的跑"],
          ["撤销进程", "简单，但代价大"],
          ["进程回退", "回到检查点，开销大"],
        ].map(([t, s], i) => {
          const at = q[3].start + 6 + i * 12;
          const y = 294 + i * 88;
          return (
            <g key={String(t)}>
              <Edge shape={rectPts(980, y, 800, 72)} w={1.7} at={at} dur={10} />
              <Tag x={1000} y={y + 32} at={at + 4} text={String(t)} size={19} />
              <Tag x={1000} y={y + 58} at={at + 7} text={String(s)} size={14} kai color={P.inkSoft} />
              <SvgLabel text={["1", "2", "3"][i]} x={1758} y={y + 32} at={at + 8} size={16} anchor="end" italic fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 牺牲品准则 */}
        <Cut s={{ pts: [[980, 592], [1780, 592]], w: 1, at: q[4].start, dur: 10 }} />
        <Tag x={980} y={628} at={q[4].start + 4} text="挑谁牺牲：优先级 · 已运行时间 · 占用资源" size={16} kai color={P.inkSoft} />

        {/* 五张图版收口 */}
        <Cut s={{ pts: [[150, 684], [1780, 684]], w: 1.6, at: q[5].start, dur: 16, opt: { swell: 0.24 } }} />
        {TABS.map((tab, i) => {
          const at = q[5].start + 8 + i * 14;
          const x = 210 + i * 300;
          return (
            <g key={tab[1]}>
              <Edge shape={rectPts(x, 720, 250, 106)} w={1.8} at={at} dur={12} />
              <SvgLabel text={tab[0]} x={x + 16} y={746} at={at + 6} size={13} tracking={3} fill={P.inkSoft} />
              <SvgLabel text={tab[1]} x={x + 125} y={782} at={at + 9} size={24} font={F.cn} anchor="middle" tracking={3} />
              <SvgLabel text={tab[2]} x={x + 125} y={808} at={at + 12} size={14} font={F.cnKai} anchor="middle" fill={P.inkSoft} />
            </g>
          );
        })}


        {/* 下一张 */}
        <Tag x={960} y={650} at={q[6].start} text="下一张，内存" size={20} anchor="middle" kai color={P.ink} />
        <Cut s={{ pts: [[1014, 668], [1120, 668]], w: 1.4, at: q[6].start + 6, dur: 10, opt: { taperIn: 0.1, taperOut: 0.2 } }} />
        <Cut s={{ pts: [[1120, 668], [1112, 663]], w: 1.4, at: q[6].start + 12, dur: 3 }} />
        <Cut s={{ pts: [[1120, 668], [1112, 673]], w: 1.4, at: q[6].start + 13, dur: 3 }} />
      </svg>
    </Sheet>
  );
};
