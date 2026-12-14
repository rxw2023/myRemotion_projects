import React from "react";
import { useCurrentFrame } from "remotion";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, arcPts, curve, ellipsePts, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Badge, Card, CodeLine, Elbow, Head, Node, Num, Tag, MONO } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S03 · 三个易错点
// ==========================================================================

export const S03: React.FC = () => {
  const q = CUES.s03;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · III" title="三处丢分" sub="Tria Vitia" />

        {/* ① 顺序 */}
        <Edge shape={rectPts(170, 268, 900, 158)} w={2} at={q[1].start - 10} dur={12} double />
        <Badge cx={206} cy={306} r={18} at={q[1].start - 6} text="1" />
        <Tag x={242} y={314} at={q[1].start - 2} text="顺序：先锁后资源" size={22} />
        <CodeLine x={186} y={366} at={q[1].start + 2} text="P(mutex);  P(empty);" size={20} color={P.madder} />
        <Tag x={186} y={402} at={q[1].start + 6} text="抱着锁等空位 → 消费者进不来" size={16} kai color={P.madder} />

        {/* 死锁小图：一把锁 + 闭合的环 */}
        <Cut s={{ pts: ellipsePts(920, 344, 42, 42, 40), w: 1.8, at: q[1].start + 10, dur: 10 }} />
        <Cut s={{ pts: ellipsePts(920, 344, 26, 26, 32), w: 1.2, at: q[1].start + 14, dur: 8 }} />
        <SvgLabel text="锁" x={920} y={350} at={q[1].start + 18} size={15} font={F.cn} anchor="middle" />
        <Cut s={{ pts: arcPts(920, 344, 58, -80, 190, 26), w: 1.3, at: q[1].start + 22, dur: 12, opt: { taperIn: 0.1, taperOut: 0.1 } }} />

        {/* ② 范围 */}
        <Edge shape={rectPts(170, 446, 900, 158)} w={2} at={q[2].start - 6} dur={12} double />
        <Badge cx={206} cy={484} r={18} at={q[2].start - 2} text="2" />
        <Tag x={242} y={492} at={q[2].start + 2} text="范围：只包数据那几行" size={22} />
        {/* 正确：短临界区 */}
        <Edge shape={rectPts(186, 528, 150, 26)} w={1.4} at={q[2].start + 6} dur={8} />
        <SvgLabel text="正确：只包数据行" x={186} y={582} at={q[2].start + 10} size={15} font={F.cnKai} fill={P.verdigris} />
        {/* 错误：把计算也包进来 */}
        <Edge shape={rectPts(470, 528, 380, 26)} w={1.4} at={q[3].start} dur={10} />
        <SvgLabel text="把计算也包进来 → 并发度白丢" x={470} y={582} at={q[3].start + 6} size={15} font={F.cnKai} fill={P.madder} />

        {/* ③ 成对 */}
        <Edge shape={rectPts(170, 624, 900, 158)} w={2} at={q[4].start - 6} dur={12} double />
        <Badge cx={206} cy={662} r={18} at={q[4].start - 2} text="3" />
        <Tag x={242} y={670} at={q[4].start + 2} text="成对：有 P 必有 V" size={22} />
        <CodeLine x={186} y={722} at={q[4].start + 6} text="P(mutex);" size={20} />
        <CodeLine x={186} y={756} at={q[4].start + 10} text="if (x) return;   ← 出口没 V" size={20} color={P.madder} />

        {/* 三查 */}
        <Tag x={1140} y={286} at={q[5].start} text="写完三查" size={19} kai color={P.inkSoft} />
        {["互斥是否成对", "同步方向对不对", "资源数是否守恒"].map((t, i) => {
          const at = q[5].start + 8 + i * 12;
          return (
            <g key={t}>
              <Cut s={{ pts: [[1140, 336 + i * 46], [1150, 346 + i * 46], [1168, 318 + i * 46]], w: 1.8, at, dur: 8 }} />
              <Tag x={1184} y={338 + i * 46} at={at + 4} text={t} size={17} />
            </g>
          );
        })}

        {/* 方向错 */}
        <Cut s={{ pts: [[1140, 500], [1720, 500]], w: 1, at: q[6].start, dur: 10 }} />
        <Tag x={1140} y={536} at={q[6].start + 4} text="方向错最隐蔽" size={17} kai color={P.madder} />
        <CodeLine x={1140} y={574} at={q[6].start + 8} text="该 V 写成 P" size={18} color={P.madder} />
        <Tag x={1140} y={608} at={q[6].start + 12} text="不报错，只是永远卡住" size={15} kai color={P.inkSoft} />

        <Cut s={{ pts: [[1140, 660], [1720, 660]], w: 1, at: q[7].start, dur: 10 }} />
        <Tag x={1140} y={702} at={q[7].start + 4} text="所以：在脑子里跑一遍" size={19} />
        <Tag x={1140} y={736} at={q[7].start + 10} text="谁先谁后，卡在哪一步" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S04 · 读者写者：为什么读者能并发
// ==========================================================================

export const S04: React.FC = () => {
  const q = CUES.s04;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · IV" title="读者与写者" sub="Lectores et Scriptores" />

        {/* 共享资源 */}
        <Card x={800} y={386} w={260} h={150} at={q[0].start + 6} title="共享数据" sub="文件 / 数据库" />

        {/* 门后的共享区 */}
        <Edge shape={rectPts(908, 356, 134, 104)} w={1.4} at={q[1].start + 14} dur={10} />
        {[0, 1].map((k) => (
          <Cut key={k} s={{ pts: [[922, 388 + k * 34], [1028, 388 + k * 34]], w: 1.2, at: q[1].start + 20 + k * 4, dur: 6 }} />
        ))}
        <SvgLabel text="共享区" x={975} y={448} at={q[1].start + 24} size={13} anchor="middle" fill={P.inkSoft} />

        {/* 三个读者 */}
        {["R1", "R2", "R3"].map((t, i) => (
          <g key={t}>
            <Node cx={270} cy={330 + i * 110} r={44} at={q[1].start + i * 8} label={t} labelSize={17} />
            <Cut
              s={{
                pts: curve(
                  [
                    [316, 330 + i * 110],
                    [560, 330 + i * 100],
                    [796, 440 + i * 12],
                  ],
                  false,
                  8,
                ),
                w: 1.5,
                at: q[1].start + 16 + i * 6,
                dur: 12,
                opt: { taperIn: 0.1, taperOut: 0.12 },
              }}
            />
          </g>
        ))}
        <Tag x={600} y={292} at={q[1].start + 30} text="同时读，互不影响" size={16} anchor="middle" kai color={P.inkSoft} />

        {/* 写者 */}
        <Edge shape={rectPts(1500, 400, 150, 100)} w={2.2} at={q[2].start} dur={12} double />
        <SvgLabel text="写者" x={1575} y={458} at={q[2].start + 6} size={20} font={F.cn} anchor="middle" />
        <Elbow from={[1494, 450]} to={[1072, 450]} at={q[2].start + 10} w={1.8} label="" />
        {/* 挂锁：锁梁 + 锁体 */}
        <Cut s={{ pts: [[1262, 448], [1262, 430], [1298, 430], [1298, 448]], w: 3, at: q[2].start + 14, dur: 8, opt: { taperIn: 0.1, taperOut: 0.1 } }} />
        <Edge shape={rectPts(1252, 448, 56, 44)} w={2} at={q[2].start + 20} dur={8} />
        <Cut s={{ pts: ellipsePts(1280, 468, 5, 5, 14), w: 1.6, at: q[2].start + 24, dur: 4 }} />
        <Tag x={1300} y={516} at={q[2].start + 24} text="写：独占，谁都不许看" size={15} kai color={P.madder} />

        {/* 三条关系 */}
        <Cut s={{ pts: [[190, 630], [780, 630]], w: 1.2, at: q[3].start, dur: 14 }} />
        {[
          ["读 — 读", "可以并发", "✓", 640],
          ["读 — 写", "互斥", "×", 692],
          ["写 — 写", "互斥", "×", 744],
        ].map(([a, b, mark, x], i) => {
          const at = q[3].start + 4 + i * 8;
          return (
            <g key={String(a)}>
              <Tag x={200 + Number(i) * 0} y={Number(x)} at={at} text={String(a)} size={17} />
              <Tag x={360} y={Number(x)} at={at + 3} text={String(b)} size={15} kai color={P.inkSoft} />
              <SvgLabel text={String(mark)} x={480} y={Number(x)} at={at + 5} size={18} fill={String(mark) === "✓" ? P.verdigris : P.madder} />
            </g>
          );
        })}

        {/* 三种策略 */}
        <Tag x={1140} y={612} at={q[5].start} text="谁先等谁" size={17} kai color={P.inkSoft} />
        {["读者优先", "写者优先", "公平"].map((t, i) => {
          const at = q[5].start + 8 + i * 10;
          return (
            <g key={t}>
              <Edge shape={rectPts(1140 + i * 200, 652, 180, 52)} w={1.6} at={at} dur={10} />
              <Tag x={1230 + i * 200} y={685} at={at + 4} text={t} size={16} anchor="middle" />
            </g>
          );
        })}
        <Tag x={1140} y={756} at={q[6].start} text="同一道题，只差一个入队规则" size={16} kai color={P.inkSoft} />
        <Tag x={1140} y={812} at={q[7].start} text="代价：某一方饥饿" size={17} color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S05 · 读者优先：第一个锁门，最后一个开门
// ==========================================================================

export const S05: React.FC = () => {
  const q = CUES.s05;
  const f = useCurrentFrame();

  // read_count：0 → 1 → 3 → 0
  const rc = f < q[3].start + 20 ? "0" : f < q[5].start ? "1" : f < q[6].end ? "3" : "0";
  const closed = f >= q[4].start + 10 && f < q[6].start + 40;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · V" title="读者优先" sub="Lectores Priores" />

        {/* 计数器 */}
        <SvgLabel text="read_count" x={180} y={286} at={q[0].start} size={18} font={MONO} fill={P.inkSoft} />
        <Num x={180} y={368} at={q[0].start + 6} text={rc} size={62} anchor="start" />
        <Tag x={180} y={404} at={q[2].start} text="谁改它，谁先拿 mutex" size={14} kai color={P.inkSoft} />

        {/* 门 */}
        <Edge shape={rectPts(880, 320, 190, 240)} w={3} at={q[1].start} dur={18} double />
        <SvgLabel text="wrt" x={975} y={300} at={q[1].start + 8} size={18} font={MONO} anchor="middle" />
        <Tag x={975} y={588} at={q[1].start + 12} text="共享区那扇门" size={14} anchor="middle" kai color={P.inkSoft} />

        {/* 门闩：关 / 开 */}
        {closed ? (
          <g>
            <Cut s={{ pts: [[900, 486], [1050, 486]], w: 5, at: q[4].start + 14, dur: 6 }} />
            <SvgLabel text="关" x={975} y={528} at={q[4].start + 18} size={17} anchor="middle" fill={P.madder} />
          </g>
        ) : (
          <g>
            <SvgLabel text="开" x={975} y={528} at={q[1].start + 22} size={17} anchor="middle" fill={P.verdigris} />
          </g>
        )}

        {/* 门后的共享区 */}
        <Edge shape={rectPts(908, 356, 134, 104)} w={1.4} at={q[1].start + 14} dur={10} />
        {[0, 1].map((k) => (
          <Cut key={k} s={{ pts: [[922, 388 + k * 34], [1028, 388 + k * 34]], w: 1.2, at: q[1].start + 20 + k * 4, dur: 6 }} />
        ))}
        <SvgLabel text="共享区" x={975} y={448} at={q[1].start + 24} size={13} anchor="middle" fill={P.inkSoft} />

        {/* 三个读者 */}
        {["R1", "R2", "R3"].map((t, i) => {
          const at = q[3].start + i * 40;
          return (
            <g key={t}>
              <Node cx={340} cy={330 + i * 110} r={40} at={at} label={t} labelSize={16} />
              <Cut
                s={{
                  pts: [[384, 330 + i * 110], [700, 330 + i * 110], [872, 420 + i * 10]],
                  w: 1.5,
                  at: at + 6,
                  dur: 12,
                  opt: { taperIn: 0.08, taperOut: 0.14 },
                }}
              />
            </g>
          );
        })}

        {/* 第一个读者锁门 */}
        <Tag x={640} y={300} at={q[4].start + 4} text="第一个读者：P(wrt) 锁门" size={15} kai color={P.madder} />
        <Tag x={640} y={620} at={q[5].start} text="后两位只加计数，直接进" size={15} kai color={P.inkSoft} />
        <Tag x={640} y={660} at={q[6].start} text="最后一个：V(wrt) 开门" size={15} kai color={P.verdigris} />

        {/* 代码 */}
        <Cut s={{ pts: [[180, 700], [1140, 700]], w: 1, at: q[0].start + 10, dur: 12 }} />
        <CodeLine x={180} y={742} at={q[3].start + 4} text="P(mutex); read_count++;" size={19} />
        <CodeLine x={180} y={776} at={q[4].start + 4} text="if (read_count == 1) P(wrt);" size={19} color={P.madder} />
        <CodeLine x={180} y={810} at={q[6].start} text="...读...  P(mutex); read_count--;" size={19} />
        <CodeLine x={180} y={844} at={q[6].start + 6} text="if (read_count == 0) V(wrt);" size={19} color={P.verdigris} />

        {/* 写者 */}
        <Edge shape={rectPts(1240, 742, 220, 84)} w={2} at={q[7].start} dur={12} />
        <SvgLabel text="写者" x={1350} y={780} at={q[7].start + 4} size={18} font={F.cn} anchor="middle" />
        <CodeLine x={1262} y={812} at={q[7].start + 8} text="P(wrt); 写; V(wrt);" size={15} />

        {/* 一句话 */}
        <Tag x={1240} y={690} at={q[8].start} text="第一个锁门，最后一个开门" size={19} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S06 · 三种策略与饥饿
// ==========================================================================

type Slot = readonly [string, string];

const POLICIES: { name: string; slots: Slot[]; note: string; tag: string }[] = [
  {
    name: "读者优先",
    slots: [
      ["R", "r1"],
      ["R", "r2"],
      ["R", "r3"],
      ["W", "w1"],
      ["R", "r4"],
      ["W", "w2"],
    ],
    note: "写者一直等",
    tag: "写者饥饿",
  },
  {
    name: "写者优先",
    slots: [
      ["R", "r1"],
      ["R", "r2"],
      ["W", "w1"],
      ["R", "r3"],
      ["W", "w2"],
      ["R", "r4"],
    ],
    note: "新读者让路",
    tag: "读者可能饥饿",
  },
  {
    name: "公平",
    slots: [
      ["R", "r1"],
      ["W", "w1"],
      ["R", "r2"],
      ["W", "w2"],
      ["R", "r3"],
      ["W", "w3"],
    ],
    note: "按到达顺序",
    tag: "都不饥饿",
  },
];

export const S06: React.FC = () => {
  const q = CUES.s06;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA III · VI" title="三种策略" sub="Tres Politiae" />

        {/* 图例 */}
        <g>
          <Edge shape={rectPts(200, 262, 34, 26)} w={1.4} at={2} dur={8} />
          <SvgLabel text="读者（可并发）" x={244} y={282} at={6} size={14} font={F.cnKai} fill={P.inkSoft} />
          <Edge shape={rectPts(400, 262, 34, 26)} w={1.4} at={8} dur={8} />
          <Tone shape={rectPts(400, 262, 34, 26)} at={12} spacing={6} angle={52} width={1} flat />
          <SvgLabel text="写者（独占）" x={444} y={282} at={16} size={14} font={F.cnKai} fill={P.inkSoft} />
        </g>

        {POLICIES.map((p, pi) => {
          const y = 336 + pi * 186;
          const at = pi === 0 ? q[0].start : pi === 1 ? q[2].start : q[5].start;
          return (
            <g key={p.name}>
              <Tag x={180} y={y + 30} at={at} text={p.name} size={20} />
              <Cut s={{ pts: [[190, y + 62], [200 + p.slots.length * 108, y + 62]], w: 1, at: at + 4, dur: 12 }} />
              {p.slots.map(([kind, key], si) => {
                const x = 200 + si * 108;
                const isW = kind === "W";
                const sat = pi === 0 && isW && si >= 3;
                const sat2 = pi === 1 && kind === "R" && si >= 3;
                return (
                  <g key={key}>
                    <Edge shape={rectPts(x, y + 72, 60, 52)} w={1.6} at={at + 6 + si * 5} dur={8} />
                    {isW ? <Tone shape={rectPts(x, y + 72, 60, 52)} at={at + 8 + si * 5} spacing={7} angle={52} width={1} flat /> : null}
                    {isW ? <rect x={x + 12} y={y + 84} width={36} height={28} fill={P.paper} /> : null}
                    {isW ? <SvgLabel text="W" x={x + 30} y={y + 106} at={at + 9 + si * 5} size={18} anchor="middle" /> : null}
                    {!isW ? <SvgLabel text="R" x={x + 30} y={y + 106} at={at + 9 + si * 5} size={18} anchor="middle" /> : null}
                    {sat || sat2 ? (
                      <SvgLabel text="等" x={x + 30} y={y + 142} at={q[1].start + si * 4} size={14} anchor="middle" fill={P.madder} />
                    ) : null}
                  </g>
                );
              })}
              <Tag x={880} y={y + 100} at={at + 20} text={p.note} size={15} kai color={P.inkSoft} />
              <Tag x={880} y={y + 132} at={at + 26} text={p.tag} size={16} kai color={pi === 2 ? P.verdigris : P.madder} />
            </g>
          );
        })}

        {/* 公平的机制 */}
        <Tag x={180} y={906} at={q[5].start + 10} text="公平：加一个队列信号量，谁先到谁先拿号" size={16} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
