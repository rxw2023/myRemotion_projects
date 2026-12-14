import React from "react";
import { SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, ellipsePts, rectPts } from "../shared/cp/ink";
import { P } from "../shared/cp/tokens";

/** 磁道号范围 */
const MAX = 200;

/**
 * 一次调度的磁头轨迹：横轴是第几次服务，纵轴是磁道号。
 * 这是磁盘调度的标准画法 —— 竖着看是"磁头此刻在哪"。
 */
export const SeekChart: React.FC<{
  x0: number;
  w: number;
  at: number;
  seq: readonly number[];
  label: string;
  sub?: string;
  color?: string;
  total?: string;
  /** 用虚线画出"空跑回去"的那一段（C-SCAN） */
  dashIdx?: number;
  /** 起点高亮 */
  markStart?: boolean;
}> = ({ x0, w, at, seq, label, sub, color = P.ink, total, dashIdx = -1, markStart = false }) => {
  const yTop = 336;
  const yBot = 748;
  const h = yBot - yTop;
  const Y = (v: number) => yBot - (v / MAX) * h;
  const X = (i: number) => x0 + (i * w) / Math.max(1, seq.length - 1);

  return (
    <g>
      {/* 坐标框 */}
      <Cut s={{ pts: [[x0, yTop - 10], [x0, yBot]], w: 1.4, at, dur: 12 }} />
      <Cut s={{ pts: [[x0, yBot], [x0 + w, yBot]], w: 1.4, at: at + 2, dur: 12 }} />

      {/* 磁道刻度 */}
      {[0, 50, 100, 150, 200].map((v, i) => (
        <g key={v}>
          <Cut s={{ pts: [[x0 - 8, Y(v)], [x0, Y(v)]], w: 1, at: at + 4 + i * 2, dur: 5 }} />
          {v > 0 ? (
            <Cut s={{ pts: [[x0, Y(v)], [x0 + w, Y(v)]], w: 0.4, at: at + 6 + i * 2, dur: 10 }} color={P.inkHair} />
          ) : null}
          <SvgLabel text={String(v)} x={x0 - 16} y={Y(v) + 5} at={at + 8 + i * 2} size={12} anchor="end" fill={P.inkSoft} />
        </g>
      ))}

      {/* 标题 */}
      <SvgLabel text={label} x={x0} y={yTop - 26} at={at + 4} size={20} />
      {sub ? <SvgLabel text={sub} x={x0 + w} y={yTop - 26} at={at + 8} size={13} anchor="end" fill={P.inkSoft} /> : null}

      {/* 轨迹 */}
      {seq.slice(0, -1).map((v, i) => (
        <Cut
          key={i}
          s={{
            pts: [
              [X(i), Y(v)],
              [X(i + 1), Y(seq[i + 1])],
            ],
            w: i === dashIdx ? 1.2 : 2.2,
            at: at + 10 + i * 6,
            dur: 8,
            opt: { taperIn: 0.02, taperOut: 0.04 },
          }}
          color={i === dashIdx ? P.inkFaint : color}
        />
      ))}

      {/* 服务点 */}
      {seq.map((v, i) => (
        <g key={`p${i}`}>
          <Cut
            s={{ pts: ellipsePts(X(i), Y(v), i === 0 && markStart ? 7 : 4.5, i === 0 && markStart ? 7 : 4.5, 18), w: 1.8, at: at + 8 + i * 6, dur: 4 }}
            color={i === 0 && markStart ? P.verdigris : P.ink}
          />
          <SvgLabel text={String(v)} x={X(i)} y={Y(v) - 14} at={at + 10 + i * 6} size={12} anchor="middle" fill={P.inkSoft} />
        </g>
      ))}

      {/* 第几次 */}
      <SvgLabel text="第 1 次" x={x0} y={yBot + 26} at={at + 20} size={11} anchor="middle" fill={P.inkSoft} />
      <SvgLabel text={`第 ${seq.length} 次`} x={x0 + w} y={yBot + 26} at={at + 24} size={11} anchor="middle" fill={P.inkSoft} />

      {total ? <SvgLabel text={total} x={x0 + w} y={yTop - 2} at={at + 30} size={15} anchor="end" fill={P.madder} /> : null}
    </g>
  );
};

/** 一排请求点：画在图的空白处，交代题目数据 */
export const ReqRow: React.FC<{ x: number; y: number; at: number; vals: readonly number[] }> = ({ x, y, at, vals }) => (
  <g>
    <SvgLabel text="请求" x={x - 16} y={y + 5} at={at} size={13} anchor="end" fill={P.inkSoft} />
    {vals.map((v, i) => (
      <g key={v}>
        <Edge shape={rectPts(x + i * 76, y - 20, 64, 34)} w={1} at={at + 4 + i * 3} dur={5} />
        <SvgLabel text={String(v)} x={x + i * 76 + 32} y={y + 3} at={at + 6 + i * 3} size={14} anchor="middle" />
      </g>
    ))}
  </g>
);
