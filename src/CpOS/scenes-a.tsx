import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Sheet, PlateHead, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Camera, Cabinet, Gauge, Arrow, Slots, Wave } from "../shared/cp/art";
import { Cut, Edge, Pt, Tone, curve, ellipsePts, polar, rectPts, roundRectPts } from "../shared/cp/ink";
import { Wash } from "../shared/cp/wash";
import { Burin, Swarf } from "../shared/cp/copper";
import { F, P } from "../shared/cp/tokens";
import { CUES } from "./timings";

const Q = CUES.s01;
const Z = CUES.s02;

// ==========================================================================
// S00 · 开场：三张图版
// ==========================================================================

export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const q = CUES.s00;

  // 落刀：划出标题下面那条 rule，然后刀退出画面
  const tipX = interpolate(f, [28, 96, 150], [700, 1216, 1820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tipY = interpolate(f, [96, 150], [500, 432], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const showKnife = f > 24 && f < 152;

  const frames = useMemo(
    () => [
      rectPts(430, 646, 320, 232),
      rectPts(800, 646, 320, 232),
      rectPts(1170, 646, 320, 232),
    ],
    [],
  );

  return (
    <Sheet overlay={<PlateHead no="TRES TABULAE" title="操作系统" sub="Operating Systems · 三张图版" at={44} y={356} size={88} />}>
      <Camera keys={[[0, 960, 520, 1], [q[1].start, 1000, 560, 1.03], [q[2].start, 980, 540, 1]]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 标题下的长 rule */}
          <Cut s={{ pts: [[706, 500], [1214, 500]], w: 2.4, at: 40, dur: 44, opt: { swell: 0.3 } }} />
          <Cut s={{ pts: [[880, 514], [1040, 514]], w: 1, at: 96, dur: 20, opt: { swell: 0.2 } }} />

          {/* 三张图版 */}
          {frames.map((shape, i) => {
            const at = 130 + i * 26;
            return (
              <g key={i}>
                <Edge shape={shape} w={2.2} at={at} dur={22} double />
                <text
                  x={i === 0 ? 430 + 160 : i === 1 ? 800 + 160 : 1170 + 160}
                  y={610}
                  textAnchor="middle"
                  fontFamily={F.roman}
                  fontSize={22}
                  letterSpacing={6}
                  fill={P.ink}
                  opacity={f > at + 14 ? 1 : 0}
                >
                  {["I", "II", "III"][i]}
                </text>
              </g>
            );
          })}

          {/* I · 机器 */}
          <g>
            <Edge shape={roundRectPts(520, 700, 150, 110, 6)} w={2} at={168} dur={16} />
            <Cut s={{ pts: ellipsePts(560, 760, 22, 22, 40), w: 2, at: 180, dur: 10 }} />
            <Cut s={{ pts: ellipsePts(628, 760, 22, 22, 40), w: 2, at: 182, dur: 10 }} />
          </g>
          {/* II · 双环 */}
          <g>
            <Cut s={{ pts: ellipsePts(960, 762, 46, 46, 60), w: 2.2, at: 186, dur: 14 }} />
            <Cut s={{ pts: ellipsePts(960, 762, 24, 24, 40), w: 1.6, at: 192, dur: 12 }} />
          </g>
          {/* III · 剖面 */}
          <g>
            {[0, 1, 2].map((k) => (
              <Cut key={k} s={{ pts: [[1268, 726 + k * 26], [1392, 726 + k * 26]], w: 1.8, at: 190 + k * 5, dur: 12 }} />
            ))}
            <Cut s={{ pts: [[1268, 700], [1268, 786]], w: 2, at: 186, dur: 12 }} />
            <Cut s={{ pts: [[1392, 700], [1392, 786]], w: 2, at: 187, dur: 12 }} />
          </g>

          {/* 水彩：中间那张 */}
          <Wash cx={960} cy={762} rx={175} ry={128} color={P.ochre} at={q[2].start + 40} opacity={0.3} blur={12} />

        {showKnife ? (
          <g transform={`translate(${tipX} ${tipY}) scale(-1 1)`}>
            <Burin x={0} y={0} angle={-6} scale={0.86} />
            <Swarf x={0} y={0} angle={-8} at={34} scale={0.7} />
          </g>
        ) : null}
        </svg>

        <CutText text="tres tabulae" x={960} y={946} at={q[2].start + 10} size={40} font={F.script} color={P.inkSoft} anchor="middle" />
        <CutText
          text="三张图版，一条线索"
          x={960}
          y={1000}
          at={q[2].start + 46}
          size={21}
          font={F.cnKai}
          color={P.inkSoft}
          anchor="middle"
          tracking={6}
        />
        <Colophon at={q[2].start + 60} />
      </Camera>
    </Sheet>
  );
};

// ==========================================================================
// S01 · 概念：一层软件，四个特征
// ==========================================================================

/** 只画环，不画内容 —— 内容随字幕切换，环画一次 */
const RoundelFrame: React.FC<{ cx: number; cy: number; r: number; at: number }> = ({ cx, cy, r, at }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - at) / 22));
  if (f < at) return null;
  const e = 1 - Math.pow(1 - t, 2.4);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 3} fill={P.paperLight} opacity={0.92 * e} />
      <Cut s={{ pts: ellipsePts(cx, cy, r, r, 120), w: 3, at: at + 2, dur: 20, opt: { swell: 0.2 } }} />
      <Cut s={{ pts: ellipsePts(cx, cy, r - 6, r - 6, 120), w: 0.9, at: at + 6, dur: 22, opt: { swell: 0.15 } }} />
    </g>
  );
};

/** 四个特征在圆框里的小图（直接画在 272 半径的圆里，文字走 SvgLabel） */
const Feature: React.FC<{ idx: number; cx: number; cy: number; at: number }> = ({ idx, cx, cy, at }) => {
  if (idx === 0) {
    // 并发：一条 CPU 时间轴，切成时间片，A/B 交替占用
    const slots = Array.from({ length: 6 }).map((_, i) => cx - 218 + i * 73);
    return (
      <g>
        <Cut s={{ pts: [[cx - 226, cy + 84], [cx + 226, cy + 84]], w: 2.2, at, dur: 22 }} />
        <Cut s={{ pts: [[cx - 226, cy + 70], [cx - 226, cy + 96]], w: 1.3, at: at + 6, dur: 8 }} />
        <Cut s={{ pts: [[cx + 226, cy + 70], [cx + 226, cy + 96]], w: 1.3, at: at + 7, dur: 8 }} />
        <Cut s={{ pts: [[cx - 226, cy - 62], [cx + 226, cy - 62]], w: 1.6, at: at + 2, dur: 16 }} />
        {slots.map((x, i) => (
          <Tone
            key={i}
            shape={rectPts(x, cy - 58, 66, 132)}
            at={at + 10 + i * 3.2}
            spacing={7}
            angle={i % 2 === 0 ? 52 : -52}
            width={1.2}
            flat
          />
        ))}
        <SvgLabel text="A" x={cx - 185} y={cy + 12} at={at + 16} size={26} anchor="middle" fill={P.paper} />
        <SvgLabel text="t" x={cx + 244} y={cy + 88} at={at + 30} size={24} anchor="middle" italic />
        <SvgLabel text="宏观同时 · 微观交替" x={cx} y={cy - 116} at={at + 26} size={22} font={F.cnKai} anchor="middle" tracking={3} />
      </g>
    );
  }
  if (idx === 1) {
    const angles = [-140, -40, 62];
    return (
      <g>
        <Cut s={{ pts: ellipsePts(cx, cy + 26, 62, 62, 60), w: 3, at, dur: 20 }} />
        <Tone shape={ellipsePts(cx, cy + 26, 62, 62, 60)} at={at + 8} spacing={8} angle={52} width={1.2} />
        {angles.map((a, i) => {
          const p0 = polar(cx, cy + 26, 168, a);
          const p1 = polar(cx, cy + 26, 70, a);
          return (
            <g key={i}>
              <Cut
                s={{
                  pts: curve([p0, polar(cx, cy + 26, 118, a + 5), p1], false, 8),
                  w: i === 2 ? 2.6 : 1.7,
                  at: at + 14 + i * 5,
                  dur: 16,
                  opt: { taperIn: 0.1, taperOut: 0.14 },
                }}
              />
              <Cut s={{ pts: ellipsePts(p0[0], p0[1], 24, 24, 30), w: 2, at: at + 12 + i * 5, dur: 9 }} />
              {i < 2 ? (
                <Cut s={{ pts: ellipsePts(p0[0] + 34, p0[1] + 12, 9, 9, 20), w: 1.3, at: at + 20 + i * 5, dur: 6 }} />
              ) : null}
            </g>
          );
        })}
        <SvgLabel text="R" x={cx} y={cy + 34} at={at + 22} size={30} anchor="middle" />
        <SvgLabel text="互斥排队 · 同时共享" x={cx} y={cy - 196} at={at + 30} size={22} font={F.cnKai} anchor="middle" tracking={3} />
      </g>
    );
  }
  if (idx === 2) {
    return (
      <g>
        <Tone shape={rectPts(cx - 208, cy - 64, 132, 132)} at={at} spacing={9} angle={54} crossAt={at + 10} width={1.2} />
        <Edge shape={rectPts(cx - 208, cy - 64, 132, 132)} w={2.8} at={at} dur={18} />
        {[-1, 0, 1].map((k, i) => {
          const bx = cx + 54;
          const by = cy - 72 + k * 62;
          return (
            <g key={i}>
              <Edge shape={rectPts(bx, by, 132, 46)} w={2} at={at + 14 + i * 4} dur={14} />
              <Cut s={{ pts: [[bx + 14, by + 23], [bx + 56, by + 23]], w: 1.4, at: at + 20 + i * 4, dur: 8 }} />
              <Cut
                s={{
                  pts: curve(
                    [
                      [cx - 74, cy + 2],
                      [cx - 16, cy + 2],
                      [cx + 16, by + 23],
                      [bx - 4, by + 23],
                    ],
                    false,
                    8,
                  ),
                  w: 2.2,
                  at: at + 12 + i * 4,
                  dur: 14,
                  opt: { taperIn: 0.1, taperOut: 0.14 },
                }}
              />
            </g>
          );
        })}
        <SvgLabel text="物理" x={cx - 142} y={cy + 96} at={at + 18} size={21} font={F.cnKai} anchor="middle" />
        <SvgLabel text="逻辑" x={cx + 120} y={cy + 96} at={at + 26} size={21} font={F.cnKai} anchor="middle" />
        <SvgLabel text="一物 · 多影" x={cx} y={cy - 186} at={at + 30} size={22} font={F.cnKai} anchor="middle" tracking={3} />
      </g>
    );
  }
  return (
    <g>
      {[0, 1, 2].map((k) => (
        <Wave x={cx - 238} y={cy - 62 + k * 62} w={476} amp={20} n={k + 2} at={at + 8 + k * 6} phase={k * 0.9} />
      ))}
      {[0, 1, 2].map((k) => (
        <Cut
          key={k}
          s={{
            pts: [
              [cx - 238 + 84 * (k + 1), cy - 92 + k * 62],
              [cx - 238 + 84 * (k + 1), cy - 30 + k * 62],
            ],
            w: 1.2,
            at: at + 34 + k * 3,
            dur: 5,
          }}
        />
      ))}
      <SvgLabel text="走走停停 · 时序决定结果" x={cx} y={cy - 186} at={at + 30} size={22} font={F.cnKai} anchor="middle" tracking={3} />
    </g>
  );
};

const FEAT_META = [
  { cn: "并发", lat: "Concurrentia" },
  { cn: "共享", lat: "Communicatio" },
  { cn: "虚拟", lat: "Virtualitas" },
  { cn: "异步", lat: "Asynchronia" },
];

export const S01: React.FC = () => {
  const q = Q;
  const f = useCurrentFrame();
  const featAt = [q[4].start, q[5].start, q[6].start, q[7].start];
  const idx = f >= featAt[3] ? 3 : f >= featAt[2] ? 2 : f >= featAt[1] ? 1 : 0;
  const ringAt = featAt[0] - 14;
  const CX = 1382;
  const CY = 552;
  const GAUGES: [number, number][] = [
    [368, 424],
    [712, 424],
    [368, 608],
    [712, 608],
  ];

  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE I" x={960} y={104} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="它是什么" x={960} y={152} at={6} size={44} tracking={8} anchor="middle" />
          <CutText text="Quid sit systema operativum" x={960} y={192} at={14} size={19} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera
        keys={[
          [0, 900, 540, 1],
          [q[1].start, 800, 520, 1.05],
          [q[3].start, 900, 540, 1.02],
          [q[4].start, 1090, 548, 1.09],
          [q[8].start, 1020, 530, 1.05],
          [1674, 960, 540, 1],
        ]}
      >
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <Cabinet x={228} y={300} w={624} h={420} at={0} />

          {/* 上方：应用程序 */}
          {[0, 1, 2].map((i) => (
            <Arrow key={i} from={[330 + i * 208, 258]} to={[330 + i * 208, 296]} at={q[1].start + 6 + i * 3} w={1.8} />
          ))}
          <Slots x={252} y={196} w={576} h={58} n={3} at={q[1].start} gap={22} />

          {/* 下方：硬件 */}
          {[0, 1, 2].map((i) => (
            <Arrow key={i} from={[330 + i * 208, 724]} to={[330 + i * 208, 764]} at={q[1].start + 30 + i * 3} w={1.8} />
          ))}
          <Slots x={252} y={768} w={576} h={56} n={3} at={q[1].start + 24} gap={22} />

          {/* 四个仪表 */}
          {GAUGES.map(([gx, gy], i) => (
            <Gauge key={i} cx={gx} cy={gy} r={70} at={q[3].start + i * 14} value={[0.72, 0.55, 0.84, 0.4][i]} ticks={9} />
          ))}
          <Cut s={{ pts: [[290, 692], [790, 692]], w: 1.2, at: q[3].start + 30, dur: 16 }} />

          {/* 右侧放大框：讲完四句之后整块擦掉（burnish out）重新刻字 */}
          <clipPath id="erase-clip">
            <circle cx={CX} cy={CY} r={278 * (1 - Math.min(1, Math.max(0, (f - q[8].start) / 14)))} />
          </clipPath>
          <g clipPath="url(#erase-clip)">
          <RoundelFrame cx={CX} cy={CY} r={272} at={ringAt} />
          <clipPath id="rd-clip">
            <circle cx={CX} cy={CY} r={264} />
          </clipPath>
          <g key={idx} clipPath="url(#rd-clip)">
            <Feature idx={idx} cx={CX} cy={CY} at={Math.max(ringAt + 10, featAt[idx])} />
          </g>

          {/* 引线 */}
          <Cut
            s={{
              pts: [[856, 690], [1010, 764], [1124, 742]],
              w: 1.05,
              at: ringAt + 6,
              dur: 20,
              opt: { taperIn: 0.2, taperOut: 0.35 },
            }}
          />
          <Cut s={{ pts: ellipsePts(856, 690, 2.6, 2.6, 18), w: 1.6, at: ringAt + 4, dur: 6 }} />
          </g>

          <Cut s={{ pts: [[1112, 300], [1112, 800]], w: 1.5, at: q[8].start + 10, dur: 22 }} />
        </svg>

        {/* ---- HTML 文字层（不能放进 <svg>）---- */}
        <div style={{ position: "absolute", inset: 0 }}>
          {["应用", "库", "命令"].map((t, i) => (
            <CutText key={t} text={t} x={348 + i * 198} y={225} at={q[1].start + 10 + i * 4} size={21} font={F.cnKai} anchor="middle" tracking={3} />
          ))}
          <CutText text="应用程序" x={540} y={168} at={q[1].start + 4} size={22} font={F.cnKai} anchor="middle" tracking={6} />
          {["CPU", "内存", "设备"].map((t, i) => (
            <CutText key={t} text={t} x={348 + i * 198} y={797} at={q[1].start + 40 + i * 4} size={19} font={F.roman} anchor="middle" tracking={2} />
          ))}

          {f < q[8].start ? (
            <>
              <CutText text={FEAT_META[idx].cn} x={CX} y={CY + 330} at={featAt[idx] + 26} size={32} font={F.cn} anchor="middle" tracking={12} />
              <CutText text={FEAT_META[idx].lat} x={CX} y={CY + 370} at={featAt[idx] + 32} size={19} anchor="middle" italic color={P.inkSoft} />
            </>
          ) : null}

          {["并发是前提", "共享是条件", "虚拟是手段", "异步是表现"].map((t, i) => (
            <g key={t}>
              <CutText text={["I", "II", "III", "IV"][i]} x={1082} y={344 + i * 122} at={q[8].start + 12 + i * 8} size={19} italic color={P.inkSoft} />
              <CutText text={t} x={1130} y={344 + i * 122} at={q[8].start + 14 + i * 8} size={36} font={F.cn} tracking={5} />
            </g>
          ))}
        </div>

        <Wash cx={560} cy={640} rx={200} ry={140} color={P.ochre} at={q[4].start + 40} opacity={0.24} blur={14} rotate={6} />
      </Camera>
    </Sheet>
  );
};

// ==========================================================================
// S02 · 概念：四代机器 + 引导
// ==========================================================================

const CELL_W = 320;
const CELL_X = [100, 440, 780, 1120, 1460];
const CELL_Y = 250;
const CELL_H = 300;

/** 每一代的一格小图 */
const Era: React.FC<{ idx: number; x: number; y: number; at: number }> = ({ idx, x, y, at }) => {
  if (idx === 0) {
    // 手工：人守着机器摇曲柄
    return (
      <g>
        <Edge shape={rectPts(x + 116, y + 60, 150, 130)} w={2.2} at={at} dur={18} />
        <Cut s={{ pts: ellipsePts(x + 96, y + 78, 17, 17, 30), w: 2, at: at + 6, dur: 9 }} />
        <Cut s={{ pts: [[x + 96, y + 96], [x + 92, y + 150]], w: 2.4, at: at + 8, dur: 12 }} />
        <Cut s={{ pts: [[x + 92, y + 150], [x + 76, y + 182]], w: 1.8, at: at + 12, dur: 8 }} />
        <Cut s={{ pts: [[x + 92, y + 150], [x + 110, y + 182]], w: 1.8, at: at + 13, dur: 8 }} />
        <Cut s={{ pts: [[x + 92, y + 116], [x + 116, y + 122]], w: 1.6, at: at + 14, dur: 7 }} />
        <Cut s={{ pts: ellipsePts(x + 286, y + 126, 22, 22, 40), w: 1.8, at: at + 10, dur: 10 }} />
        <Cut s={{ pts: [[x + 286, y + 126], [x + 306, y + 100]], w: 1.8, at: at + 14, dur: 7 }} />
        <SvgLabel text="手动" x={x + 190} y={y + 216} at={at + 18} size={18} font={F.cnKai} anchor="middle" tracking={4} />
      </g>
    );
  }
  if (idx === 1) {
    // 单道：一队作业，一次进一个
    return (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <Edge shape={rectPts(x + 28 + i * 46, y + 66, 38, 38)} w={1.7} at={at + i * 3} dur={10} />
          </g>
        ))}
        <Arrow from={[x + 220, y + 86]} to={[x + 258, y + 86]} at={at + 14} w={1.6} />
        <Tone shape={rectPts(x + 262, y + 56, 56, 56)} at={at + 18} spacing={6} width={1} flat />
        <Edge shape={rectPts(x + 262, y + 56, 56, 56)} w={2} at={at + 18} dur={10} />
        <Cut s={{ pts: [[x + 262, y + 160], [x + 318, y + 160]], w: 1.4, at: at + 24, dur: 10 }} />
        <Cut s={{ pts: [[x + 262, y + 160], [x + 318, y + 160]], w: 1.4, at: at + 24, dur: 10 }} />
        <Cut s={{ pts: [[x + 270, y + 152], [x + 310, y + 168]], w: 1, at: at + 26, dur: 8 }} />
        <SvgLabel text="CPU 空转" x={x + 290} y={y + 186} at={at + 28} size={16} font={F.cnKai} anchor="middle" />
        <SvgLabel text="一次一个" x={x + 160} y={y + 216} at={at + 20} size={18} font={F.cnKai} anchor="middle" tracking={4} />
      </g>
    );
  }
  if (idx === 2) {
    // 多道：内存里放好几道，一道等 I/O 就换
    return (
      <g>
        <Edge shape={rectPts(x + 30, y + 52, 150, 168)} w={2} at={at} dur={16} />
        {[0, 1, 2].map((i) => (
          <Tone key={i} shape={rectPts(x + 40, y + 64 + i * 52, 130, 40)} at={at + 8 + i * 4} spacing={9} width={1} flat />
        ))}
        {[0, 1, 2].map((i) => (
          <Edge key={`e${i}`} shape={rectPts(x + 40, y + 64 + i * 52, 130, 40)} w={1.5} at={at + 6 + i * 4} dur={9} />
        ))}
        <Edge shape={rectPts(x + 228, y + 96, 66, 66)} w={2} at={at + 16} dur={12} />
        <Cut s={{ pts: [[x + 182, y + 84], [x + 226, y + 116]], w: 1.5, at: at + 24, dur: 10, opt: { taperIn: 0.1 } }} />
        <Cut s={{ pts: [[x + 226, y + 144], [x + 184, y + 168]], w: 1.5, at: at + 30, dur: 10, opt: { taperOut: 0.1 } }} />
        <SvgLabel text="就绪/阻塞" x={x + 105} y={y + 236} at={at + 26} size={17} font={F.cnKai} anchor="middle" tracking={2} />
      </g>
    );
  }
  if (idx === 3) {
    // 分时：时间切片，轮流发给终端
    return (
      <g>
        <Cut s={{ pts: ellipsePts(x + 110, y + 130, 62, 62, 70), w: 2.2, at, dur: 18 }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Cut key={i} s={{ pts: [[x + 110, y + 130], polar(x + 110, y + 130, 62, i * 60)], w: 1.2, at: at + 8 + i * 2, dur: 8 }} />
        ))}
        <Tone shape={[[x + 110, y + 130], polar(x + 110, y + 130, 62, 0), polar(x + 110, y + 130, 62, 60)] as Pt[]} at={at + 20} spacing={5} width={1} flat />
        {[0, 1, 2].map((i) => (
          <g key={`t${i}`}>
            <Edge shape={rectPts(x + 218, y + 64 + i * 50, 62, 34)} w={1.6} at={at + 22 + i * 4} dur={8} />
            <Cut
              s={{
                pts: [[x + 174, y + 130], [x + 196, y + 130], [x + 216, y + 82 + i * 50]],
                w: 1,
                at: at + 20 + i * 4,
                dur: 12,
                opt: { taperIn: 0.2, taperOut: 0.3 },
              }}
            />
          </g>
        ))}
        <SvgLabel text="时间片" x={x + 110} y={y + 236} at={at + 28} size={17} font={F.cnKai} anchor="middle" tracking={3} />
      </g>
    );
  }
  // 实时：截止线前面必须做完
  return (
    <g>
      <Cut s={{ pts: ellipsePts(x + 106, y + 126, 56, 56, 60), w: 2.4, at, dur: 18 }} />
      <Cut s={{ pts: [[x + 106, y + 126], [x + 106, y + 78]], w: 2, at: at + 8, dur: 8 }} />
      <Cut s={{ pts: [[x + 106, y + 126], [x + 142, y + 126]], w: 2, at: at + 10, dur: 8 }} />
      <Cut s={{ pts: [[x + 200, y + 52], [x + 200, y + 206]], w: 2.6, at: at + 14, dur: 14 }} />
      <Cut s={{ pts: [[x + 188, y + 52], [x + 212, y + 52]], w: 1.4, at: at + 16, dur: 6 }} />
      <Arrow from={[x + 132, y + 150]} to={[x + 192, y + 150]} at={at + 20} w={2} />
      <SvgLabel text="deadline" x={x + 206} y={y + 64} at={at + 24} size={15} italic />
      <SvgLabel text="慢一拍就出事" x={x + 120} y={y + 236} at={at + 28} size={17} font={F.cnKai} anchor="middle" tracking={2} />
    </g>
  );
};

const ERA_META = [
  { no: "I", cn: "手工操作", lat: "manu" },
  { no: "II", cn: "单道批处理", lat: "unus" },
  { no: "III", cn: "多道批处理", lat: "multiplex" },
  { no: "IV", cn: "分时系统", lat: "temporis" },
  { no: "V", cn: "实时系统", lat: "praesens" },
];

export const S02: React.FC = () => {
  const q = Z;
  const at = [q[1].start, q[2].start, q[3].start, q[4].start, q[5].start];
  const boot = q[7].start;

  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE I · B" x={960} y={104} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="四代机器" x={960} y={150} at={4} size={40} tracking={8} anchor="middle" />
          <CutText text="De quattuor aetatibus" x={960} y={188} at={12} size={19} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera keys={[[0, 960, 512, 1], [q[3].start, 960, 512, 1.03], [q[6].start, 960, 540, 1.04], [1499, 960, 548, 1.02]]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 五格 */}
          {CELL_X.map((x, i) => (
            <g key={i}>
              <Edge shape={roundRectPts(x, CELL_Y, CELL_W, CELL_H, 5)} w={1.6} at={at[i]} dur={16} />
            </g>
          ))}
          {CELL_X.map((x, i) => (
            <Era key={`era-${i}`} idx={i} x={x} y={CELL_Y} at={at[i] + 4} />
          ))}

          {/* 引导链 */}
          <Cut s={{ pts: [[150, 762], [150, 900]], w: 1.2, at: boot - 10, dur: 16 }} />
          {["电源", "BIOS", "引导扇区", "加载器", "内核"].map((t, i) => {
            const cx = 210 + i * 372;
            return (
              <g key={t}>
                <Cut s={{ pts: ellipsePts(cx, 828, 34, 34, 40), w: 2, at: boot + i * 8, dur: 12 }} />
                <SvgLabel text={String(i + 1)} x={cx} y={834} at={boot + i * 8 + 6} size={16} anchor="middle" />
                <SvgLabel text={t} x={cx} y={896} at={boot + i * 8 + 4} size={17} font={F.cnKai} anchor="middle" tracking={2} />
                {i < 4 ? <Arrow from={[cx + 40, 828]} to={[cx + 336, 828]} at={boot + i * 8 + 6} w={2} /> : null}
              </g>
            );
          })}
        </svg>

        <div style={{ position: "absolute", inset: 0 }}>
          {ERA_META.map((m, i) => (
            <React.Fragment key={m.cn}>
              <CutText text={m.no} x={CELL_X[i] + CELL_W - 22} y={CELL_Y + 28} at={at[i] + 6} size={18} italic color={P.inkSoft} />
              <CutText text={m.cn} x={CELL_X[i] + CELL_W / 2} y={CELL_Y + CELL_H + 34} at={at[i] + 10} size={23} font={F.cn} anchor="middle" tracking={4} />
              <CutText text={m.lat} x={CELL_X[i] + CELL_W / 2} y={CELL_Y + CELL_H + 66} at={at[i] + 14} size={15} anchor="middle" italic color={P.inkSoft} />
            </React.Fragment>
          ))}
          <CutText text="引导" x={960} y={716} at={boot - 14} size={20} font={F.cnKai} anchor="middle" tracking={8} color={P.inkSoft} />
        </div>

        <Wash cx={CELL_X[2] + 120} cy={CELL_Y + 150} rx={130} ry={110} color={P.indigo} at={q[3].start + 40} opacity={0.22} blur={12} />
      </Camera>
    </Sheet>
  );
};
