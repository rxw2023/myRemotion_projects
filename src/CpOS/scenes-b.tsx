import React from "react";
import { useCurrentFrame } from "remotion";
import { Sheet, CutText, SvgLabel } from "../shared/cp/plate";
import { Camera, Arrow } from "../shared/cp/art";
import { Cut, Edge, Tone, ellipsePts, polar, rectPts, roundRectPts } from "../shared/cp/ink";
import { Wash } from "../shared/cp/wash";
import { F, P } from "../shared/cp/tokens";
import { CUES } from "./timings";

const T3 = CUES.s03;
const T4 = CUES.s04;
const T5 = CUES.s05;
const T6 = CUES.s06;

// ==========================================================================
// S03 · 环境：两种特权级 + 系统调用那道门
// ==========================================================================

const CX = 612;
const CY = 560;
const R3 = 296;
const R0 = 158;

export const S03: React.FC = () => {
  const q = T3;
  const f = useCurrentFrame();
  const gateAt = q[4].start;
  const overheadAt = q[6].start;

  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE II" x={960} y={104} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="它在什么环境里跑" x={960} y={152} at={4} size={40} tracking={7} anchor="middle" />
          <CutText text="De duabus potestatibus" x={960} y={190} at={12} size={19} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera
        keys={[
          [0, 900, 540, 1],
          [q[1].start, 760, 545, 1.05],
          [q[3].start, 760, 545, 1.05],
          [gateAt, 760, 560, 1.1],
          [overheadAt, 800, 560, 1.03],
          [1337, 900, 546, 1],
        ]}
      >
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 外环 + 内环 */}
          <Cut s={{ pts: ellipsePts(CX, CY, R3, R3, 140), w: 3.4, at: q[0].start, dur: 30, opt: { swell: 0.25 } }} />
          <Cut s={{ pts: ellipsePts(CX, CY, R0, R0, 120), w: 3.2, at: q[0].start + 8, dur: 26, opt: { swell: 0.25 } }} />
          <Cut s={{ pts: ellipsePts(CX, CY, R3 - 7, R3 - 7, 140), w: 0.8, at: q[0].start + 12, dur: 26 }} />
          {/* 内核：密排线 */}
          <Tone
            shape={ellipsePts(CX, CY, R0 - 6, R0 - 6, 120)}
            at={q[1].start + 10}
            spacing={16}
            angle={58}
            width={1.0}
            flat
          />
          {/* 外环刻度 */}
          {Array.from({ length: 36 }).map((_, i) => {
            const a = i * 10;
            return (
              <Cut
                key={i}
                s={{
                  pts: [polar(CX, CY, R3 + 8, a), polar(CX, CY, R3 + 18, a)],
                  w: 1,
                  at: q[1].start + 20 + i * 0.6,
                  dur: 4,
                }}
              />
            );
          })}

          {/* 环带里的用户程序 */}
          {[-136, 160, 66].map((deg, i) => {
            const [ux, uy] = polar(CX, CY, 236, deg);
            return (
              <g key={i}>
                <Edge shape={rectPts(ux - 26, uy - 18, 52, 36)} w={1.8} at={q[2].start + 6 + i * 8} dur={12} />
                <SvgLabel text={["A", "B", "C"][i]} x={ux} y={uy + 7} at={q[2].start + 14 + i * 8} size={17} anchor="middle" />
              </g>
            );
          })}
          <SvgLabel text="RING 3 · 用户态" x={CX} y={CY - R3 + 62} at={q[1].start + 24} size={17} font={F.roman} anchor="middle" tracking={4} />
          <SvgLabel text="用户程序" x={CX - 36} y={CY - R3 + 128} at={q[2].start + 22} size={15} font={F.cnKai} anchor="end" fill={P.inkSoft} />
          <rect x={CX - 78} y={CY - R0 + 12} width={156} height={26} fill={P.paperLight} opacity={f > q[1].start + 28 ? 0.95 : 0} />
          <SvgLabel text="RING 0 · 内核态" x={CX} y={CY - R0 + 30} at={q[1].start + 30} size={16} font={F.roman} anchor="middle" tracking={3} />

          {/* 特权指令：三件只在内殿能用的工具 */}
          {[
            { dx: -78, dy: -44, t: "页表" },
            { dx: 46, dy: -44, t: "中断" },
            { dx: -16, dy: 48, t: "端口" },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={CX + b.dx - 32} y={CY + b.dy - 26} width={64} height={52} fill={P.paperLight} opacity={f > q[3].start + 4 + i * 7 ? 0.94 : 0} />
              <Edge shape={roundRectPts(CX + b.dx - 30, CY + b.dy - 24, 60, 48, 4)} w={1.7} at={q[3].start + 6 + i * 7} dur={12} />
              <SvgLabel text={b.t} x={CX + b.dx} y={CY + b.dy + 7} at={q[3].start + 14 + i * 7} size={16} font={F.cnKai} anchor="middle" />
            </g>
          ))}

          {/* 门：从外环通进内核的那条通道 */}
          <g>
            <rect
              x={CX + R0 - 2}
              y={CY - 38}
              width={R3 - R0 + 2}
              height={76}
              fill={P.paper}
              stroke="rgba(28,21,16,0.12)"
              strokeWidth={0.8}
              opacity={f > gateAt ? 1 : 0}
            />
            <Cut s={{ pts: [[CX + R0 + 26, CY - 38], [CX + R0 + 26, CY + 38]], w: 1.1, at: gateAt + 10, dur: 8 }} />
            <Cut s={{ pts: [[CX + R0 - 2, CY - 38], [CX + R3 - 2, CY - 38]], w: 2.8, at: gateAt, dur: 14 }} />
            <Cut s={{ pts: [[CX + R0 - 2, CY + 38], [CX + R3 - 2, CY + 38]], w: 2.8, at: gateAt + 2, dur: 14 }} />
            <Cut s={{ pts: [[CX + R0 - 2, CY - 54], [CX + R0 - 2, CY + 54]], w: 3.2, at: gateAt + 6, dur: 10 }} />
            <Cut s={{ pts: [[CX + R3 - 2, CY - 54], [CX + R3 - 2, CY + 54]], w: 3.2, at: gateAt + 8, dur: 10 }} />
            <Arrow from={[CX + R3 - 12, CY]} to={[CX + R0 + 6, CY]} at={gateAt + 12} w={2.2} />
            <SvgLabel text="系统调用" x={CX + R0 + 46} y={CY - 52} at={gateAt + 18} size={16} font={F.cnKai} anchor="middle" tracking={2} />
          </g>

          {/* 收口：三道门 */}
          <Cut s={{ pts: [[CX + R0 - 4, CY + 60], [CX + R0 - 4, CY + 150]], w: 1.1, at: overheadAt, dur: 16 }} />
          <SvgLabel text="陷入 → 切栈 → 返回" x={CX} y={CY + R3 + 54} at={overheadAt + 8} size={17} font={F.cnKai} anchor="middle" tracking={2} />
        </svg>

        <div style={{ position: "absolute", inset: 0 }}>
          <CutText text="两种模式" x={1090} y={356} at={q[1].start + 6} size={26} font={F.cn} tracking={6} />
          <CutText text="特权指令" x={1090} y={470} at={q[3].start + 2} size={26} font={F.cn} tracking={6} />
          <CutText text="系统调用" x={1090} y={600} at={gateAt + 4} size={26} font={F.cn} tracking={6} />
          <CutText
            text="不是操作系统的状态，是 CPU 的权限级别"
            x={1090}
            y={396}
            at={q[1].start + 20}
            size={18}
            font={F.cnKai}
            tracking={2}
            color={P.inkSoft}
          />
          <CutText text="只在内核态：改页表、开关中断、碰端口" x={1090} y={510} at={q[3].start + 16} size={18} font={F.cnKai} tracking={1} color={P.inkSoft} />
          <CutText text="唯一合法的越界：办完事再回用户态" x={1090} y={640} at={gateAt + 20} size={18} font={F.cnKai} tracking={1} color={P.inkSoft} />
          <CutText text="有开销，别在循环里频繁地调" x={1090} y={690} at={overheadAt + 6} size={18} font={F.cnKai} tracking={1} color={P.inkSoft} />
        </div>

        <Wash cx={CX} cy={CY} rx={R0 - 10} ry={R0 - 12} color={P.rose} at={q[3].start + 30} opacity={0.28} blur={12} />
      </Camera>
    </Sheet>
  );
};

// ==========================================================================
// S04 · 环境：链接与装入
// ==========================================================================

const Exe: React.FC<{ x: number; y: number; at: number; libInside: boolean }> = ({ x, y, at, libInside }) => (
  <g>
    <Edge shape={roundRectPts(x, y, 262, 196, 6)} w={2.6} at={at} dur={20} double />
    <SvgLabel text="EXE" x={x + 16} y={y + 26} at={at + 8} size={14} tracking={3} />
    <Edge shape={rectPts(x + 18, y + 44, 226, 52)} w={1.6} at={at + 8} dur={12} />
    <SvgLabel text="代码" x={x + 131} y={y + 76} at={at + 14} size={16} font={F.cnKai} anchor="middle" />
    <Edge shape={rectPts(x + 18, y + 106, 226, 44)} w={1.6} at={at + 10} dur={12} />
    <SvgLabel text="数据" x={x + 131} y={y + 134} at={at + 16} size={16} font={F.cnKai} anchor="middle" />
    {libInside ? (
      <g>
        <Tone shape={rectPts(x + 18, y + 158, 226, 26)} at={at + 18} spacing={6} width={1} flat />
        <Edge shape={rectPts(x + 18, y + 158, 226, 26)} w={1.4} at={at + 16} dur={10} />
        <SvgLabel text="库（缝进来）" x={x + 131} y={y + 176} at={at + 24} size={14} font={F.cnKai} anchor="middle" fill={P.paper} />
      </g>
    ) : (
      <Cut s={{ pts: rectPts(x + 18, y + 158, 226, 26), w: 1.2, at: at + 18, dur: 14 }} />
    )}
  </g>
);

export const S04: React.FC = () => {
  const q = T4;
  const p3 = q[3].start;

  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE II · B" x={960} y={104} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="链接与装入" x={960} y={150} at={4} size={40} tracking={8} anchor="middle" />
          <CutText text="De nexu et oneratione" x={960} y={188} at={12} size={19} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera keys={[[0, 960, 540, 1], [q[1].start, 820, 500, 1.03], [p3, 960, 520, 1.02], [q[6].start, 960, 540, 1.03], [1406, 960, 540, 1]]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 上：静态 vs 动态 */}
          <Exe x={300} y={260} at={q[1].start} libInside />
          <Exe x={760} y={260} at={q[2].start} libInside={false} />
          <Edge shape={roundRectPts(1140, 300, 210, 120, 6)} w={2.2} at={q[2].start + 18} dur={16} />
          <SvgLabel text="LIB.SO" x={1245} y={368} at={q[2].start + 26} size={16} tracking={3} anchor="middle" />
          <Arrow from={[1140, 360]} to={[1028, 360]} at={q[2].start + 26} w={1.6} />
          <SvgLabel text="运行时加载" x={1084} y={338} at={q[2].start + 32} size={13} font={F.cnKai} anchor="middle" />

          {/* 分开的对比竖线 */}
          <Cut s={{ pts: [[700, 236], [700, 500]], w: 1, at: p3 - 8, dur: 14 }} />

          {/* 下：三种装入 */}
          {[
            { x: 150, t: "绝对装入", lat: "absoluta" },
            { x: 720, t: "可重定位装入", lat: "relocabilis" },
            { x: 1290, t: "动态运行时", lat: "dynamica" },
          ].map((m, i) => (
            <g key={m.t}>
              <Edge shape={rectPts(m.x, 640, 480, 210)} w={1.8} at={p3 + 6 + i * 10} dur={16} />
              <SvgLabel text={m.t} x={m.x + 240} y={890} at={p3 + 16 + i * 10} size={18} font={F.cnKai} anchor="middle" tracking={3} />
              <SvgLabel text={m.lat} x={m.x + 240} y={914} at={p3 + 20 + i * 10} size={13} anchor="middle" italic fill={P.inkSoft} />
            </g>
          ))}

          {/* 绝对：写死在 0 位 */}
          <Edge shape={rectPts(178, 676, 150, 130)} w={1.8} at={p3 + 18} dur={12} />
          <Tone shape={rectPts(178, 676, 150, 130)} at={p3 + 20} spacing={9} width={1.1} flat />
          <Edge shape={rectPts(178, 676, 150, 130)} w={1.8} at={p3 + 22} dur={10} />
          <SvgLabel text="0" x={166} y={672} at={p3 + 26} size={14} anchor="end" italic />
          <SvgLabel text="地址写死" x={253} y={736} at={p3 + 30} size={15} font={F.cnKai} anchor="middle" fill={P.paper} />

          {/* 可重定位：装入时整体挪 */}
          <Edge shape={rectPts(748, 676, 480, 130)} w={1.2} at={p3 + 26} dur={14} />
          <Edge shape={rectPts(900, 676, 150, 130)} w={1.8} at={p3 + 32} dur={12} />
          <Tone shape={rectPts(900, 676, 150, 130)} at={p3 + 34} spacing={9} width={1.1} flat />
          <Edge shape={rectPts(900, 676, 150, 130)} w={1.8} at={p3 + 36} dur={10} />
          <Cut s={{ pts: [[830, 741], [886, 741]], w: 1.2, at: p3 + 40, dur: 10 }} />
          <SvgLabel text="装入时 +Δ" x={975} y={762} at={p3 + 44} size={15} font={F.cnKai} anchor="middle" fill={P.paper} />

          {/* 动态运行时：执行时才换算 */}
          <Edge shape={rectPts(1318, 676, 430, 130)} w={1.2} at={p3 + 34} dur={14} />
          <Edge shape={rectPts(1340, 676, 150, 130)} w={1.8} at={p3 + 40} dur={12} />
          <Tone shape={rectPts(1340, 676, 150, 130)} at={p3 + 42} spacing={9} width={1.1} flat />
          <Edge shape={rectPts(1340, 676, 150, 130)} w={1.8} at={p3 + 44} dur={10} />
          <Edge shape={roundRectPts(1580, 706, 108, 46, 4)} w={1.6} at={p3 + 46} dur={12} />
          <SvgLabel text="重定位寄存器" x={1634} y={734} at={p3 + 52} size={12} font={F.cnKai} anchor="middle" />
          <Arrow from={[1576, 729]} to={[1498, 729]} at={p3 + 50} w={1.4} />

          {/* 收口：一条线：链接 → 装入 → 重定位 */}
          <Cut s={{ pts: [[300, 966], [1620, 966]], w: 2, at: q[7].start, dur: 30 }} />
          {["链接", "装入", "重定位"].map((t, i) => (
            <g key={t}>
              <Cut s={{ pts: ellipsePts(460 + i * 500, 966, 7, 7, 20), w: 1.8, at: q[7].start + 10 + i * 6, dur: 6 }} />
              <SvgLabel text={t} x={460 + i * 500} y={1000} at={q[7].start + 14 + i * 6} size={18} font={F.cnKai} anchor="middle" tracking={4} />
            </g>
          ))}
        </svg>

        <div style={{ position: "absolute", inset: 0 }}>
          <CutText text="静态链接" x={431} y={228} at={q[1].start + 4} size={22} font={F.cn} anchor="middle" tracking={6} />
          <CutText text="动态链接" x={891} y={228} at={q[2].start + 4} size={22} font={F.cn} anchor="middle" tracking={6} />
          <CutText text="文件大 · 走到哪都能跑" x={431} y={492} at={q[1].start + 22} size={16} font={F.cnKai} anchor="middle" color={P.inkSoft} />
          <CutText text="省空间 · 离不开那套库" x={891} y={492} at={q[2].start + 22} size={16} font={F.cnKai} anchor="middle" color={P.inkSoft} />
          <CutText text="三种装入" x={150} y={616} at={p3 + 2} size={18} font={F.cnKai} tracking={6} color={P.inkSoft} />
        </div>

        <Wash cx={430} cy={358} rx={170} ry={120} color={P.ochre} at={q[1].start + 40} opacity={0.2} blur={12} />
      </Camera>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 结构：分层 / 模块化 / 微内核 / 宏内核
// ==========================================================================

const LayerStack: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <g>
    {[
      "用户程序",
      "文件系统",
      "设备管理",
      "内存管理",
      "进程管理",
      "硬件",
    ].map((t, i) => (
      <g key={t}>
        <Edge shape={rectPts(x, y + i * 44, 320, 39)} w={1.7} at={at + i * 4} dur={12} />
        <SvgLabel text={t} x={x + 160} y={y + i * 44 + 26} at={at + 8 + i * 4} size={14} font={F.cnKai} anchor="middle" />
      </g>
    ))}
    <Cut s={{ pts: [[x + 340, y + 8], [x + 340, y + 256]], w: 1.1, at: at + 20, dur: 16 }} />
    <SvgLabel text="只跟上下说话" x={x + 348} y={y + 136} at={at + 24} size={13} font={F.cnKai} />
  </g>
);

const Modules: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <g>
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <g key={`${r}-${c}`}>
          <Edge shape={rectPts(x + c * 100, y + r * 84, 92, 76)} w={1.7} at={at + (r * 3 + c) * 3} dur={10} />
        </g>
      )),
    )}
    <SvgLabel text="接口" x={x + 142} y={y + 292} at={at + 20} size={14} font={F.cnKai} anchor="middle" />
    <Cut s={{ pts: [[x + 96, y + 292], [x + 190, y + 292]], w: 1, at: at + 18, dur: 12 }} />
  </g>
);

const Micro: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <g>
    <Tone shape={ellipsePts(x + 150, y + 110, 54, 54, 50)} at={at + 10} spacing={10} width={1.1} flat />
    <Cut s={{ pts: ellipsePts(x + 150, y + 110, 54, 54, 60), w: 2.6, at, dur: 16 }} />
    <SvgLabel text="内核" x={x + 150} y={y + 116} at={at + 16} size={15} font={F.cnKai} anchor="middle" fill={P.paper} />
    {[0, 60, 120, 180, 240, 300].map((deg, i) => {
      const [px, py] = polar(x + 150, y + 110, 124, deg);
      return (
        <g key={deg}>
          <Edge shape={rectPts(px - 26, py - 16, 52, 32)} w={1.5} at={at + 12 + i * 3} dur={9} />
          <Cut
            s={{
              pts: [polar(x + 150, y + 110, 60, deg), polar(x + 150, y + 110, 92, deg)],
              w: 1,
              at: at + 18 + i * 3,
              dur: 8,
            }}
          />
        </g>
      );
    })}
    <SvgLabel text="驱动 · 文件系统在用户态" x={x + 150} y={y + 286} at={at + 26} size={13} font={F.cnKai} anchor="middle" />
  </g>
);

const Mono: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => (
  <g>
    <Tone shape={roundRectPts(x + 40, y + 40, 230, 190, 24)} at={at + 8} spacing={10} width={1.2} flat />
    <Edge shape={roundRectPts(x + 40, y + 40, 230, 190, 24)} w={2.6} at={at} dur={18} double />
    {[0, 1, 2, 3].map((i) => (
      <Cut
        key={i}
        s={{
          pts: [
            [x + 62 + (i % 2) * 100, y + 66 + Math.floor(i / 2) * 80],
            [x + 142 + (i % 2) * 100, y + 66 + Math.floor(i / 2) * 80],
          ],
          w: 1,
          at: at + 16 + i * 3,
          dur: 10,
        }}
      />
    ))}
    <SvgLabel text="一个地址空间" x={x + 155} y={y + 246} at={at + 24} size={13} font={F.cnKai} anchor="middle" />
  </g>
);

export const S05: React.FC = () => {
  const q = T5;
  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE III" x={960} y={100} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="它怎么搭起来" x={960} y={144} at={4} size={38} tracking={7} anchor="middle" />
          <CutText text="De structura" x={960} y={180} at={12} size={18} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera keys={[[0, 960, 552, 1], [q[3].start, 960, 552, 1.02], [q[4].start, 800, 640, 1.0], [q[6].start, 1080, 660, 1.0], [1364, 960, 552, 1]]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 左上：分层 */}
          <LayerStack x={180} y={236} at={q[1].start} />
          {/* 右上：模块化 */}
          <Modules x={1080} y={236} at={q[2].start} />
          {/* 左下：微内核 */}
          <Micro x={260} y={656} at={q[4].start} />
          {/* 右下：宏内核 */}
          <Mono x={1150} y={700} at={q[6].start} />
          {/* 中间分隔 */}
          <Cut s={{ pts: [[940, 220], [940, 960]], w: 1.2, at: q[3].start, dur: 26 }} />
          <Cut s={{ pts: [[180, 650], [1740, 650]], w: 1.2, at: q[3].start + 6, dur: 26 }} />
        </svg>

        <div style={{ position: "absolute", inset: 0 }}>
          <CutText text="分层" x={340} y={556} at={q[1].start + 4} size={24} font={F.cn} anchor="middle" tracking={6} />
          <CutText text="模块化" x={1222} y={556} at={q[2].start + 6} size={24} font={F.cn} anchor="middle" tracking={6} />
          <CutText text="微内核 · 用户态服务" x={410} y={618} at={q[4].start + 4} size={21} font={F.cn} anchor="middle" tracking={3} />
          <CutText text="宏内核 · Linux" x={1290} y={618} at={q[6].start + 4} size={21} font={F.cn} anchor="middle" tracking={3} />
          <CutText text="一处崩了不至于全崩 · 消息传递多" x={420} y={930} at={q[5].start + 6} size={15} font={F.cnKai} anchor="middle" color={P.inkSoft} />
          <CutText text="快 · 一处出错可能全崩" x={1290} y={930} at={q[6].start + 16} size={15} font={F.cnKai} anchor="middle" color={P.inkSoft} />
          <CutText text="iOS 的内核是微内核" x={1080} y={512} at={q[7].start + 6} size={15} font={F.cnKai} color={P.inkSoft} />
        </div>

        <Wash cx={300} cy={820} rx={150} ry={130} color={P.verdigris} at={q[4].start + 30} opacity={0.22} blur={12} />
      </Camera>
    </Sheet>
  );
};

// ==========================================================================
// S06 · 虚拟机 + 收口
// ==========================================================================

export const S06: React.FC = () => {
  const q = T6;
  const sum = q[2].start;
  const f = useCurrentFrame();
  const showVM = f < sum + 2;

  return (
    <Sheet
      overlay={
        <>
          <CutText text="PLATE III · B" x={960} y={104} at={0} size={16} tracking={6} anchor="middle" color={P.inkSoft} />
          <CutText text="机器里再造机器" x={960} y={150} at={4} size={38} tracking={6} anchor="middle" />
          <CutText text="De machina virtuali" x={960} y={188} at={12} size={18} anchor="middle" italic color={P.inkSoft} />
        </>
      }
    >
      <Camera keys={[[0, 960, 540, 1], [q[1].start, 960, 540, 1.04], [sum, 960, 540, 1], [682, 960, 540, 1]]}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {/* 三层：硬件 / Hypervisor / 两台虚拟机 */}
          {showVM ? (
          <g>
          <Edge shape={rectPts(360, 300, 1200, 110)} w={2.4} at={0} dur={20} double />
          <Tone shape={rectPts(360, 300, 1200, 110)} at={6} spacing={9} width={1.1} flat />
          <rect x={640} y={338} width={640} height={34} fill={P.paperLight} opacity={f > 12 ? 0.94 : 0} />
          <SvgLabel text="物理硬件 · CPU / 内存 / 设备" x={960} y={366} at={14} size={19} font={F.cnKai} anchor="middle" tracking={3} />

          <Edge shape={rectPts(360, 430, 1200, 96)} w={2.6} at={q[0].start} dur={18} />
          <SvgLabel text="HYPERVISOR · VMM" x={960} y={486} at={q[0].start + 10} size={20} tracking={5} anchor="middle" />
          <SvgLabel text="Ring −1" x={960} y={512} at={q[0].start + 14} size={15} anchor="middle" italic fill={P.inkSoft} />

          {[0, 1].map((i) => (
            <g key={i}>
              <Edge shape={rectPts(400 + i * 610, 560, 570, 300)} w={2.2} at={q[1].start + i * 10} dur={18} />
              <SvgLabel text={`虚拟机 ${i + 1}`} x={685 + i * 610} y={600} at={q[1].start + 12 + i * 10} size={17} font={F.cnKai} anchor="middle" tracking={3} />
              <Edge shape={rectPts(440 + i * 610, 630, 490, 90)} w={1.5} at={q[1].start + 16 + i * 10} dur={12} />
              <SvgLabel text="Guest OS" x={685 + i * 610} y={684} at={q[1].start + 22 + i * 10} size={16} anchor="middle" italic />
              <Edge shape={rectPts(440 + i * 610, 740, 490, 90)} w={1.5} at={q[1].start + 20 + i * 10} dur={12} />
              <SvgLabel text="应用程序" x={685 + i * 610} y={794} at={q[1].start + 26 + i * 10} size={16} font={F.cnKai} anchor="middle" />
              <Cut
                s={{
                  pts: [[685 + i * 610, 528], [685 + i * 610, 434]],
                  w: 1.6,
                  at: q[1].start + 24 + i * 10,
                  dur: 12,
                }}
              />
              <Cut s={{ pts: [[685 + i * 610 - 7, 450], [685 + i * 610, 430], [685 + i * 610 + 7, 450]], w: 1.6, at: q[1].start + 30 + i * 10, dur: 7 }} />
            </g>
          ))}
          {/* 切分：把硬件资源分成两半 */}
          <Cut s={{ pts: [[960, 316], [960, 424]], w: 1.4, at: q[1].start + 4, dur: 14 }} />
          </g>
          ) : null}

          {/* 收口：三张图版 */}
          <g>
            {[
              { x: 420, t: "概念", sub: "是什么", d: 0 },
              { x: 800, t: "环境", sub: "在哪跑", d: 12 },
              { x: 1180, t: "结构", sub: "怎么搭", d: 24 },
            ].map((p) => (
              <g key={p.t}>
                <Edge shape={rectPts(p.x, 340, 320, 250)} w={2.2} at={sum + p.d} dur={14} double />
                <SvgLabel text={p.t} x={p.x + 160} y={456} at={sum + p.d + 8} size={30} font={F.cnKai} anchor="middle" tracking={6} />
                <SvgLabel text={p.sub} x={p.x + 160} y={498} at={sum + p.d + 12} size={18} font={F.cnKai} anchor="middle" fill={P.inkSoft} />
              </g>
            ))}
            <Cut s={{ pts: [[340, 640], [1540, 640]], w: 2.2, at: sum + 34, dur: 26 }} />
          </g>
        </svg>

        <div style={{ position: "absolute", inset: 0 }}>
          <CutText text="下一张图版 · 进程" x={960} y={734} at={q[3].start + 6} size={44} font={F.cn} anchor="middle" tracking={10} />
          <CutText text="Processus" x={960} y={788} at={q[3].start + 14} size={22} anchor="middle" italic color={P.inkSoft} />
        </div>

        <Wash cx={960} cy={478} rx={620} ry={70} color={P.indigo} at={q[0].start + 20} opacity={0.2} blur={16} rotate={0} />
      </Camera>
    </Sheet>
  );
};
