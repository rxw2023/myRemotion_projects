import React from "react";
import { Sheet, PlateHead, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Card, Head, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

// ==========================================================================
// S00 · 序：CPU 与设备之间
// ==========================================================================

const DEVS = ["块设备", "字符设备", "网络设备"];

export const S00: React.FC = () => {
  const q = CUES.s00;

  return (
    <Sheet
      overlay={
        <PlateHead no="TABULA SEXTA" title="设备" sub="Machinae · 接、管、调" at={18} y={242} size={76} />
      }
    >
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* CPU */}
        <Edge shape={rectPts(200, 400, 240, 130)} w={2.4} at={24} dur={12} double />
        <SvgLabel text="CPU" x={320} y={460} at={30} size={30} anchor="middle" />
        <SvgLabel text="快" x={320} y={494} at={34} size={14} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        {/* 总线 */}
        <Cut s={{ pts: [[460, 465], [660, 465]], w: 2.2, at: 38, dur: 14, opt: { swell: 0.3 } }} />
        <SvgLabel text="bus" x={560} y={450} at={44} size={14} italic fill={P.inkSoft} anchor="middle" />

        {/* 控制器 */}
        <Edge shape={rectPts(680, 412, 220, 106)} w={2.2} at={48} dur={12} double />
        <SvgLabel text="控制器" x={790} y={458} at={54} size={22} anchor="middle" />
        <SvgLabel text="寄存器 · 端口" x={790} y={490} at={58} size={13} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        {/* 三个设备 */}
        {DEVS.map((t, i) => {
          const y = 340 + i * 130;
          const at = q[0].start + 40 + i * 10;
          return (
            <g key={t}>
              <Edge shape={rectPts(1080, y, 260, 84)} w={1.8} at={at} dur={10} />
              <SvgLabel text={t} x={1210} y={y + 50} at={at + 6} size={19} anchor="middle" />
              <Cut
                s={{
                  pts: [
                    [900, 465],
                    [990, 465],
                    [990, y + 42],
                    [1074, y + 42],
                  ],
                  w: 1.4,
                  at: at - 6,
                  dur: 12,
                  opt: { taperIn: 0.1, taperOut: 0.1 },
                }}
              />
              <Cut s={{ pts: [[1066, y + 36], [1074, y + 42], [1066, y + 48]], w: 1.4, at: at + 6, dur: 3 }} />
            </g>
          );
        })}
        <SvgLabel text="慢" x={1390} y={520} at={q[0].start + 70} size={16} font={F.cnKai} fill={P.madder} anchor="middle" />

        {/* 差值 */}
        <Cut s={{ pts: [[300, 620], [1620, 620]], w: 0.8, at: q[0].start + 80, dur: 12 }} />
        <Tag x={300} y={656} at={q[0].start + 84} text="相差几个数量级 —— 这一张讲的就是怎么把这道缝补上" size={17} kai color={P.inkSoft} />

        {/* 三页讲义 */}
        <Cut s={{ pts: [[300, 740], [1620, 740]], w: 0.8, at: q[1].start + 6, dur: 12 }} />
        {["设备 · 怎么接", "设备管理 · 怎么管", "磁盘 · 怎么调度"].map((t, i) => (
          <Tag key={t} x={340 + i * 470} y={778} at={q[1].start + 10 + i * 8} text={t} size={18} kai color={P.inkSoft} />
        ))}
        <SvgLabel
          text="machina · administratio · horologium"
          x={960}
          y={842}
          at={q[2].start + 20}
          size={18}
          font={F.script}
          fill={P.inkSoft}
          anchor="middle"
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S01 · 三类设备
// ==========================================================================

const KINDS: readonly { t: string; sub: string; rows: readonly string[]; note: string }[] = [
  {
    t: "块设备",
    sub: "per frustum",
    rows: ["单位　固定大小的块", "随机　可以，直接跳块", "例子　HDD · SSD · U 盘"],
    note: "存大量数据",
  },
  {
    t: "字符设备",
    sub: "per characterem",
    rows: ["单位　连续的字符流", "随机　不行，只能顺序", "例子　键盘 · 鼠标 · 打印机"],
    note: "低速、实时",
  },
  {
    t: "网络设备",
    sub: "per fasciculum",
    rows: ["单位　数据包", "随机　—（靠协议栈）", "例子　网卡 · 调制解调器"],
    note: "吞吐与实时",
  },
];

export const S01: React.FC = () => {
  const q = CUES.s01;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · I" title="三类接口" sub="Tria Genera" />

        {KINDS.map((k, i) => {
          const x = 150 + i * 550;
          const at = q[0].start + i * 14;
          return (
            <g key={k.t}>
              <Card x={x} y={320} w={480} h={390} at={at} title={k.t} sub={k.sub}>
                {k.rows.map((r, j) => (
                  <Tag key={r} x={x + 26} y={430 + j * 52} at={at + 12 + j * 8} text={r} size={16} kai />
                ))}
                <Cut s={{ pts: [[x + 26, 604], [x + 454, 604]], w: 0.7, at: at + 40, dur: 10 }} />
                <Tag x={x + 26} y={648} at={at + 44} text={k.note} size={17} kai color={P.madder} />
              </Card>
            </g>
          );
        })}

        <Cut s={{ pts: [[150, 760], [1740, 760]], w: 0.8, at: q[5].start, dur: 12 }} />
        <Tag x={150} y={796} at={q[5].start + 4} text="接口不同，驱动怎么写、缓冲怎么建，就跟着不同" size={17} kai color={P.inkSoft} />
        <Tag x={150} y={836} at={q[6].start} text="块设备最复杂，字符设备最简单，网络设备另成一套协议栈" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S02 · 三种控制方式
// ==========================================================================

type SegKind = "cpu" | "idle" | "dev" | "irq";

const TL: readonly { name: string; note: string; segs: readonly SegKind[]; tail: string }[] = [
  {
    name: "程序查询",
    note: "CPU 反复读状态，问好了没有",
    segs: ["cpu", "dev", "cpu", "dev", "cpu", "dev", "cpu", "dev"],
    tail: "CPU 全程在问",
  },
  {
    name: "程序中断",
    note: "设备好了才叫 CPU",
    segs: ["idle", "dev", "irq", "dev", "idle", "dev", "irq", "dev"],
    tail: "每传一个字中断一次",
  },
  {
    name: "DMA",
    note: "只下命令，搬运交给控制器",
    segs: ["cpu", "dev", "dev", "dev", "dev", "dev", "dev", "irq"],
    tail: "一整块传完才中断一次",
  },
];

export const S02: React.FC = () => {
  const q = CUES.s02;
  const X = 560;
  const W = 1140;
  const N = 8;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · II" title="三种控制" sub="Tres Moduli" />

        {TL.map((row, ri) => {
          const y = 286 + ri * 172;
          const at = q[0].start + ri * 16;
          return (
            <g key={row.name}>
              <Tag x={150} y={y + 30} at={at} text={row.name} size={23} />
              <Tag x={150} y={y + 62} at={at + 4} text={row.note} size={13} kai color={P.inkSoft} />

              {row.segs.map((k, i) => {
                const sw = W / N;
                const bx = X + i * sw;
                const t = at + 8 + i * 3;
                const shape = rectPts(bx, y, sw - 4, 72);
                return (
                  <g key={i}>
                    {k === "cpu" ? <Tone shape={shape} at={t} spacing={6} angle={90} width={1.2} flat /> : null}
                    {k === "dev" ? <Tone shape={shape} at={t} spacing={7} angle={-44} width={1.1} flat /> : null}
                    {k === "irq" ? <Tone shape={shape} at={t} spacing={2.4} angle={90} width={2} flat color={P.madder} /> : null}
                    <Edge shape={shape} w={1.3} at={t} dur={6} />
                    {k === "irq" ? (
                      <SvgLabel text="中断" x={bx + sw / 2 - 2} y={y + 46} at={t + 4} size={14} anchor="middle" fill={P.madder} halo />
                    ) : null}
                    {k === "idle" ? (
                      <SvgLabel text="等" x={bx + sw / 2 - 2} y={y + 46} at={t + 4} size={15} anchor="middle" fill={P.inkSoft} />
                    ) : null}
                  </g>
                );
              })}

              {/* 时间轴 */}
              <Cut s={{ pts: [[X, y + 92], [X + W + 8, y + 92]], w: 1.3, at: at + 30, dur: 12, opt: { taperIn: 0.1, taperOut: 0.15 } }} />
              <Cut s={{ pts: [[X + W, y + 87], [X + W + 10, y + 92], [X + W, y + 97]], w: 1.4, at: at + 40, dur: 4 }} />
              <SvgLabel text="时间" x={X + W + 20} y={y + 97} at={at + 42} size={13} fill={P.inkSoft} />
              <Tag x={X} y={y + 126} at={at + 44} text={row.tail} size={14} kai color={P.madder} />
            </g>
          );
        })}

        {/* 图例 */}
        <Cut s={{ pts: [[150, 836], [1740, 836]], w: 0.8, at: q[0].start + 30, dur: 10 }} />
        {[
          ["cpu", "CPU 在跑"],
          ["dev", "设备在搬"],
          ["irq", "中断"],
          ["idle", "双方都空"],
        ].map(([k, t], i) => {
          const x = 150 + i * 300;
          const at = q[0].start + 36 + i * 6;
          const shape = rectPts(x, 854, 52, 30);
          return (
            <g key={String(t)}>
              {k === "cpu" ? <Tone shape={shape} at={at} spacing={6} angle={90} width={1.2} flat /> : null}
              {k === "dev" ? <Tone shape={shape} at={at} spacing={7} angle={-44} width={1.1} flat /> : null}
              {k === "irq" ? <Tone shape={shape} at={at} spacing={2.4} angle={90} width={2} flat color={P.madder} /> : null}
              <Edge shape={shape} w={1.2} at={at} dur={6} />
              <SvgLabel text={String(t)} x={x + 64} y={874} at={at + 4} size={13} fill={P.inkSoft} />
            </g>
          );
        })}
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S03 · 五层软件
// ==========================================================================

const LAYERS: readonly { t: string; s: string; n: string }[] = [
  { t: "用户层软件", s: "库函数 · 系统调用", n: "printf / read / write" },
  { t: "设备独立性软件", s: "命名 · 缓冲 · 分配 · 错误处理", n: "上层看不见设备差异" },
  { t: "设备驱动程序", s: "通用命令 → 设备指令", n: "一种设备一份，跑在内核态" },
  { t: "中断处理程序", s: "设备一有动静，它最先醒", n: "保存现场 · 处理状态 · 通知上层" },
  { t: "硬件", s: "控制器 · 寄存器 · 端口", n: "真正搬字节的地方" },
];

export const S03: React.FC = () => {
  const q = CUES.s03;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA VI · III" title="五层软件" sub="Quinque Strata" />

        {LAYERS.map((l, i) => {
          const y = 316 + i * 106;
          const at = q[1].start + i * 12;
          const last = i === LAYERS.length - 1;
          return (
            <g key={l.t}>
              <Edge shape={rectPts(240, y, 900, 88)} w={last ? 2.4 : 1.8} at={at} dur={10} double={last} />
              {last ? <Tone shape={rectPts(240, y, 900, 88)} at={at + 6} spacing={10} angle={-44} width={1} flat /> : null}
              <SvgLabel text={l.t} x={272} y={y + 46} at={at + 6} size={22} halo={last} />
              <SvgLabel text={l.s} x={272} y={y + 74} at={at + 8} size={14} font={F.cnKai} fill={P.inkSoft} halo={last} />
              <SvgLabel text={l.n} x={1120} y={y + 52} at={at + 12} size={13} font={F.cnKai} fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 一次调用怎么下去 */}
        <Cut s={{ pts: [[1760, 330], [1760, 786]], w: 2, at: q[0].start + 30, dur: 22, opt: { swell: 0.2 } }} />
        <Cut s={{ pts: [[1752, 776], [1760, 786], [1768, 776]], w: 2, at: q[0].start + 48, dur: 4 }} />
        <SvgLabel text="read()" x={1700} y={420} at={q[0].start + 34} size={16} font={MONO} fill={P.madder} anchor="end" />
        <SvgLabel text="一路往下" x={1700} y={452} at={q[0].start + 38} size={12} font={F.cnKai} fill={P.inkSoft} anchor="end" />

        <Cut s={{ pts: [[1580, 470], [1740, 470]], w: 1.4, at: q[1].start, dur: 10 }} />
        <Tag x={1580} y={506} at={q[1].start + 4} text="越往下越具体" size={13} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
