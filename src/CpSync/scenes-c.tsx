import React from "react";
import { useCurrentFrame } from "remotion";
import { Sheet, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, ellipsePts, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { ArcArrow, CodeLine, Head, Node, Tag, MONO } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S07 · 哲学家就餐
// ==========================================================================

const C = { cx: 660, cy: 510 };
const PHI = 258; // 哲学家半径
const FORK = 190; // 桌沿半径
const phiPt = (i: number) => polar(C.cx, C.cy, PHI, -90 + i * 72);
const forkPt = (j: number) => polar(C.cx, C.cy, FORK, -90 + j * 72 + 36);

export const S07: React.FC = () => {
  const q = CUES.s07;
  const f = useCurrentFrame();
  const broken = f >= q[6].start + 20;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · VII" title="哲学家就餐" sub="Philosophi Coenantes" />

        {/* 圆桌：双圈，不铺满排线 */}
        <Cut s={{ pts: ellipsePts(C.cx, C.cy, FORK, FORK, 90), w: 2.8, at: 4, dur: 18, opt: { swell: 0.18 } }} />
        <Cut s={{ pts: ellipsePts(C.cx, C.cy, FORK - 7, FORK - 7, 80), w: 0.9, at: 8, dur: 16 }} />
        <SvgLabel text="圆桌" x={C.cx} y={C.cy + 8} at={26} size={20} font={F.cn} anchor="middle" fill={P.inkSoft} />

        {/* 五把叉子：跨在桌沿上 */}
        {[0, 1, 2, 3, 4].map((j) => {
          const a = -90 + j * 72 + 36;
          const p0 = polar(C.cx, C.cy, FORK - 26, a);
          const p1 = polar(C.cx, C.cy, FORK + 24, a);
          const taken = q[3].start + 10 + j * 9;
          const mid = polar(C.cx, C.cy, FORK - 6, a);
          return (
            <g key={j}>
              <Cut s={{ pts: [p0, p1], w: 2.6, at: q[0].start + 24 + j * 5, dur: 8, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
              {/* 被拿走：叉柄上圈一个记号 */}
              <Cut s={{ pts: ellipsePts(mid[0], mid[1], 7, 7, 16), w: 1.8, at: taken, dur: 5 }} />
            </g>
          );
        })}

        {/* 五位哲学家 */}
        {[0, 1, 2, 3, 4].map((i) => {
          const p = phiPt(i);
          return <Node key={i} cx={p[0]} cy={p[1]} r={34} at={q[0].start + 16 + i * 7} label={`P${i}`} labelSize={15} />;
        })}

        {/* P0 的左右叉 */}
        <SvgLabel text="左" x={forkPt(4)[0] - 22} y={forkPt(4)[1] + 4} at={q[1].start + 8} size={15} font={F.cnKai} anchor="end" fill={P.inkSoft} />
        <SvgLabel text="右" x={forkPt(0)[0] + 22} y={forkPt(0)[1] + 4} at={q[1].start + 12} size={15} font={F.cnKai} anchor="start" fill={P.inkSoft} />

        {/* 等待环：相邻两位之间一段弧 */}
        {[0, 1, 2, 3, 4].map((i) =>
          broken && i === 4 ? null : (
            <ArcArrow
              key={i}
              cx={C.cx}
              cy={C.cy}
              r={PHI}
              a0={-90 + i * 72 + 14}
              a1={-90 + (i + 1) * 72 - 14}
              at={q[4].start + i * 8}
              w={1.6}
            />
          ),
        )}

        {/* P4 反序：把 P4→P0 那一段挖掉 */}
        {broken ? (
          <g>
            <rect
              x={polar(C.cx, C.cy, PHI, 232)[0] - 30}
              y={polar(C.cx, C.cy, PHI, 232)[1] - 26}
              width={60}
              height={52}
              fill={P.paper}
            />
            <SvgLabel
              text="×"
              x={polar(C.cx, C.cy, PHI, 232)[0]}
              y={polar(C.cx, C.cy, PHI, 232)[1] + 10}
              at={q[6].start + 24}
              size={26}
              anchor="middle"
              fill={P.madder}
            />
            <SvgLabel text="P4 反序" x={phiPt(4)[0]} y={phiPt(4)[1] - 44} at={q[6].start + 28} size={16} font={F.cnKai} anchor="middle" fill={P.madder} />
          </g>
        ) : null}

        {/* 右侧说明 */}
        <Tag x={1010} y={296} at={q[1].start} text="吃饭 = 左叉 + 右叉" size={19} />
        <Tag x={1010} y={332} at={q[2].start} text="叉子是共享资源，一次一个人拿" size={15} kai color={P.inkSoft} />

        <Cut s={{ pts: [[1010, 372], [1730, 372]], w: 1, at: q[3].start, dur: 10 }} />
        <Tag x={1010} y={412} at={q[3].start + 4} text="五个人同时拿左叉" size={17} />
        <Tag x={1010} y={444} at={q[4].start} text="每人握一把，都在等右边" size={15} kai color={P.inkSoft} />
        <Tag x={1010} y={512} at={q[5].start} text="环闭合 = 循环等待 = 死锁" size={18} kai color={P.madder} />

        {/* 破法 */}
        <Cut s={{ pts: [[1010, 552], [1730, 552]], w: 1, at: q[6].start, dur: 10 }} />
        <Tag x={1010} y={592} at={q[6].start + 4} text="破法：最后一位反序" size={17} />
        <CodeLine x={1010} y={634} at={q[7].start} text="if (i < N-1)  先左后右" size={17} />
        <CodeLine x={1010} y={666} at={q[7].start + 6} text="else          先右后左" size={17} color={P.verdigris} />
        <Tag x={1010} y={702} at={q[7].start + 12} text="环断在第五个人这里" size={15} kai color={P.inkSoft} />

        {/* 限流 */}
        <Tag x={1010} y={768} at={q[8].start} text="另一种：计数信号量限流" size={17} />
        <SvgLabel text="S = 4" x={1010} y={812} at={q[8].start + 6} size={26} font={MONO} />
        <Tag x={1120} y={806} at={q[8].start + 10} text="最多四人上桌，必有一人能吃到" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S08 · 收口：一张对照表
// ==========================================================================

const ROWS = [
  ["生产者消费者", "互斥 + 同步", "mutex · empty · full", "顺序：先资源后互斥"],
  ["读者写者", "读并发，写独占", "wrt · mutex · read_count", "饥饿：谁优先"],
  ["哲学家", "每人要两把叉", "fork[5]", "循环等待：反序或限流"],
] as const;

export const S08: React.FC = () => {
  const q = CUES.s08;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · VIII" title="一张对照表" sub="Tabula Summaria" />

        <Edge shape={rectPts(180, 286, 1560, 400)} w={2.2} at={q[0].start} dur={16} double />

        {/* 表头 */}
        {["题", "关系", "信号量", "坑"].map((h, i) => (
          <SvgLabel key={h} text={h} x={214 + i * 390} y={332} at={q[0].start + 8 + i * 3} size={16} font={F.cn} fill={P.inkSoft} />
        ))}
        <Cut s={{ pts: [[180, 352], [1740, 352]], w: 1.2, at: q[0].start + 12, dur: 14 }} />

        {ROWS.map((row, ri) => {
          const at = q[ri].start + 6;
          const y = 404 + ri * 92;
          return (
            <g key={row[0]}>
              <Tag x={214} y={y} at={at} text={row[0]} size={19} />
              <Tag x={604} y={y} at={at + 3} text={row[1]} size={16} kai color={P.inkSoft} />
              <SvgLabel text={row[2]} x={994} y={y} at={at + 5} size={15} font={MONO} />
              <Tag x={1384} y={y} at={at + 7} text={row[3]} size={15} kai color={P.madder} />
              {ri < 2 ? <Cut s={{ pts: [[204, y + 40], [1716, y + 40]], w: 0.8, at: at + 4, dur: 10 }} /> : null}
            </g>
          );
        })}

        <Tag x={960} y={824} at={q[4].start} text="下一张，内存" size={21} anchor="middle" kai />
        <Cut s={{ pts: [[1014, 844], [1140, 844]], w: 1.4, at: q[4].start + 6, dur: 10, opt: { taperIn: 0.1, taperOut: 0.2 } }} />
        <Cut s={{ pts: [[1140, 844], [1132, 839]], w: 1.4, at: q[4].start + 12, dur: 3 }} />
        <Cut s={{ pts: [[1140, 844], [1132, 849]], w: 1.4, at: q[4].start + 13, dur: 3 }} />
      </svg>

      <CutText
        text="题目会变，翻译的手艺不变"
        x={960}
        y={760}
        at={q[3].start}
        size={30}
        font={F.cnKai}
        color={P.inkSoft}
        anchor="middle"
        tracking={4}
      />
      <Colophon at={q[4].start + 20} />
    </Sheet>
  );
};
