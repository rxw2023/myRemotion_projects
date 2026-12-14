import React, { useMemo } from "react";
import { Sheet, PlateHead, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, curve, ellipsePts, rectPts } from "../shared/cp/ink";
import { Wash } from "../shared/cp/wash";
import { F, P } from "../shared/cp/tokens";
import { Card, CodeLine, Disk, Elbow, Head, Tag, MONO } from "../shared/cp/parts";
import { CUES } from "./timings";

// ==========================================================================
// S00 · 序：五张底稿
// ==========================================================================

const PLATES = [
  ["I", "进程", "processus"],
  ["II", "调度", "schedulatio"],
  ["III", "同步", "synchronia"],
  ["IV", "经典问题", "problemata"],
  ["V", "死锁", "interclusio"],
] as const;

export const S00: React.FC = () => {
  const q = CUES.s00;

  // 五张版框：从 260 起，每张 248 宽、40 间隙
  const boxes = useMemo(() => PLATES.map((_, i) => rectPts(260 + i * 288, 556, 248, 166)), []);

  return (
    <Sheet overlay={<PlateHead no="TABULA SECUNDA" title="进程" sub="Processus · 五张底稿" at={26} y={382} size={86} />}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 上一期留下的那一张 */}
        <Edge shape={rectPts(132, 146, 232, 142)} w={1.8} at={4} dur={16} />
        <SvgLabel text="I–III" x={248} y={214} at={14} size={20} anchor="middle" tracking={4} />
        <SvgLabel text="上一期 · 三张图版" x={248} y={318} at={22} size={16} font={F.cnKai} fill={P.inkSoft} anchor="middle" />
        <Cut
          s={{
            pts: curve(
              [
                [364, 224],
                [540, 250],
                [700, 300],
              ],
              false,
              8,
            ),
            w: 1.5,
            at: q[0].start + 18,
            dur: 18,
            opt: { taperIn: 0.06, taperOut: 0.1 },
          }}
        />

        {/* 标题下的长 rule */}
        <Cut s={{ pts: [[706, 500], [1214, 500]], w: 2.4, at: 46, dur: 34, opt: { swell: 0.3 } }} />
        <Cut s={{ pts: [[880, 514], [1040, 514]], w: 1, at: 78, dur: 16, opt: { swell: 0.2 } }} />

        {/* 五张底稿 */}
        {boxes.map((shape, i) => {
          const at = q[1].start + 8 + i * 22;
          return (
            <g key={i}>
              <Edge shape={shape} w={2.1} at={at} dur={20} double />
              <SvgLabel text={PLATES[i][0]} x={260 + i * 288 + 20} y={588} at={at + 8} size={17} anchor="start" tracking={3} />
              <SvgLabel text={PLATES[i][1]} x={260 + i * 288 + 124} y={648} at={at + 12} size={30} font={F.cn} anchor="middle" tracking={4} />
              <SvgLabel
                text={PLATES[i][2]}
                x={260 + i * 288 + 124}
                y={686}
                at={at + 18}
                size={15}
                fill={P.inkSoft}
                anchor="middle"
                italic
              />
              {/* 每张底稿里先刻一条示意线，表示"还没画完" */}
              <Cut
                s={{
                  pts: [
                    [260 + i * 288 + 52, 700],
                    [260 + i * 288 + 196, 700],
                  ],
                  w: 1,
                  at: at + 16,
                  dur: 12,
                  opt: { taperIn: 0.2, taperOut: 0.2 },
                }}
              />
            </g>
          );
        })}

        {/* 第三张先上了色 —— 这一期要刻的是"同步"那块红 */}
        <Wash cx={260 + 2 * 288 + 124} cy={640} rx={140} ry={104} color={P.rose} at={q[3].start + 6} opacity={0.24} blur={13} />

        {/* 四个问题：手写在底稿下面 */}
        <CutText
          text="谁是单位 · 按什么顺序 · 守什么规矩 · 付什么代价"
          x={960}
          y={790}
          at={q[2].start + 14}
          size={27}
          font={F.cnKai}
          color={P.inkSoft}
          anchor="middle"
          tracking={4}
        />

        <CutText text="ab incunabulis" x={960} y={858} at={q[3].start + 54} size={30} font={F.script} color={P.inkSoft} anchor="middle" />
        <Colophon at={q[3].start + 90} />
      </svg>

    </Sheet>
  );
};

// ==========================================================================
// S01 · 进程：程序、进程、PCB
// ==========================================================================

/** PCB 的四个信息栏 */
const PCB_COLS = [
  { h: "标识", rows: ["PID / UID"] },
  { h: "控制", rows: ["状态 · 优先级", "调度信息"] },
  { h: "现场", rows: ["PC · 通用寄存器", "PSW"] },
  { h: "资源", rows: ["地址空间 · 页表", "打开的文件"] },
];

const RES_ROWS = [
  ["内存", "地址空间"],
  ["文件", "打开的文件表"],
  ["权限", "UID / 访问控制"],
];

export const S01: React.FC = () => {
  const q = CUES.s01;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · I" title="进程与档案" sub="Processus et PCB" />

        {/* 程序：磁盘上的静态集合 */}
        <Disk cx={292} cy={392} r={82} at={6} />
        <Tag x={292} y={520} at={16} text="程序 · 静态" size={20} anchor="middle" />
        <Tag x={292} y={546} at={22} text="指令 + 数据" size={15} anchor="middle" kai color={P.inkSoft} />

        <Elbow from={[382, 392]} to={[520, 392]} at={q[1].start - 10} label="执行" />

        {/* 进程 A */}
        <Card x={540} y={292} w={300} h={210} at={q[1].start} title="进程" sub="program in execution">
          <Tag x={556} y={388} at={q[1].start + 14} text="活的 · 有出生有死亡" size={17} />
          <Tag x={556} y={420} at={q[1].start + 20} text="动态 · 有生命周期" size={17} />
          <Cut s={{ pts: ellipsePts(564, 466, 8, 8, 20), w: 1.4, at: q[1].start + 24, dur: 6 }} />
          <Tag x={584} y={473} at={q[1].start + 26} text="正在占用 CPU" size={15} kai color={P.inkSoft} />
        </Card>

        {/* 进程 B：同一个程序跑第二遍 */}
        <Card x={872} y={322} w={272} h={180} at={q[2].start} title="进程 P2" sub="idem program, alter processus">
          <Tag x={888} y={402} at={q[2].start + 12} text="另一份地址空间" size={17} />
          <Tag x={888} y={434} at={q[2].start + 18} text="互不可见" size={15} kai color={P.inkSoft} />
        </Card>
        <SvgLabel text="同一程序 · 两个进程" x={872} y={308} at={q[2].start + 22} size={15} font={F.cnKai} fill={P.inkSoft} />

        {/* 进程名下的资源 */}
        {RES_ROWS.map(([k, v], i) => {
          const at = q[3].start + 10 + i * 16;
          return (
            <g key={k}>
              <Edge shape={rectPts(1216, 292 + i * 66, 26, 26)} w={1.6} at={at} dur={10} />
              <Tone shape={rectPts(1216, 292 + i * 66, 26, 26)} at={at + 6} spacing={6} angle={52} width={1} flat />
              <Tag x={1262} y={313 + i * 66} at={at + 6} text={k} size={19} />
              <Tag x={1336} y={313 + i * 66} at={at + 9} text={v} size={15} kai color={P.inkSoft} />
            </g>
          );
        })}
        <Tag x={1216} y={508} at={q[3].start + 56} text="资源分配的基本单位" size={16} kai color={P.inkSoft} />

        {/* PCB 档案卡 */}
        <Card x={300} y={588} w={1320} h={276} at={q[4].start} title="进程控制块 PCB" sub="Process Control Block · 操作系统为每个进程建的档案" />

        {PCB_COLS.map((col, ci) => {
          const x = 338 + ci * 318;
          const at = q[5].start + ci * 8;
          return (
            <g key={col.h}>
              <Tag x={x} y={698} at={at} text={col.h} size={19} />
              <Cut s={{ pts: [[x, 716], [x + 286, 716]], w: 1.1, at: at + 4, dur: 10 }} />
              {col.rows.map((r, ri) => (
                <Tag key={ri} x={x} y={748 + ri * 34} at={at + 8 + ri * 6} text={`· ${r}`} size={16} kai color={P.inkSoft} />
              ))}
            </g>
          );
        })}

        {/* 生命周期 */}
        <Cut s={{ pts: [[300, 552], [300, 578]], w: 1.4, at: q[6].start, dur: 8 }} />
        <Tag x={314} y={566} at={q[6].start + 6} text="进程在，档案就在" size={15} kai color={P.inkSoft} />

        {/* 切换：换一份档案 */}
        <Elbow from={[700, 566]} to={[700, 538]} at={q[7].start} label="" w={1.4} />
        <Elbow from={[1150, 566]} to={[1150, 538]} at={q[7].start + 4} label="" w={1.4} />
        <SvgLabel text="切换 = 换一份档案来读写" x={925} y={548} at={q[7].start + 12} size={17} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        <CutText
          text="PCB — 进程存在的唯一标志"
          x={1620}
          y={882}
          at={q[8].start}
          size={26}
          font={F.cnKai}
          color={P.inkSoft}
          anchor="end"
          tracking={2}
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S02 · fork / exec / 地址空间
// ==========================================================================

const SEGMENTS = [
  ["栈", "向下长", -1],
  ["映射区", "共享库", 0],
  ["堆", "向上长", 1],
  ["BSS", "未初始化", 0],
  ["数据", "全局 / 静态", 0],
  ["代码", "只读", 0],
] as const;

export const S02: React.FC = () => {
  const q = CUES.s02;

  const forkFork = useMemo(
    () => ({
      left: curve(
        [
          [340, 392],
          [310, 430],
          [306, 452],
        ],
        false,
        10,
      ),
      right: curve(
        [
          [340, 392],
          [520, 430],
          [634, 452],
        ],
        false,
        10,
      ),
    }),
    [],
  );

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA II · II" title="派生与地址空间" sub="Fork, Exec, Spatium" />

        {/* fork 之前的进程 */}
        <Card x={180} y={272} w={320} h={112} at={6} title="进程 P" sub="fork() 之前">
          <Tag x={196} y={354} at={18} text="一份映像 · 一个 PID" size={16} kai color={P.inkSoft} />
        </Card>

        {/* 分叉 */}
        <Cut s={{ pts: forkFork.left, w: 2, at: 130, dur: 14, opt: { taperIn: 0.1, taperOut: 0.14 } }} />
        <Cut s={{ pts: forkFork.right, w: 2, at: 132, dur: 14, opt: { taperIn: 0.1, taperOut: 0.14 } }} />
        <SvgLabel text="fork" x={452} y={406} at={140} size={19} font={MONO} fill={P.inkSoft} />

        {/* 父 / 子 */}
        <Card x={156} y={456} w={306} h={150} at={150} title="父进程" sub="ret = 子进程 PID">
          <Tag x={172} y={538} at={164} text="继续执行 fork 之后" size={15} kai color={P.inkSoft} />
        </Card>
        <Card x={540} y={456} w={306} h={150} at={154} title="子进程" sub="ret = 0">
          <Tag x={556} y={538} at={168} text="从同一位置往下走" size={15} kai color={P.inkSoft} />
        </Card>
        <SvgLabel text="≠" x={501} y={470} at={q[3].start} size={30} font={F.roman} anchor="middle" />
        <Tag x={501} y={644} at={q[3].start + 6} text="各自地址空间" size={13} anchor="middle" kai color={P.inkSoft} />

        {/* 写时复制 */}
        <Card x={886} y={456} w={318} h={150} at={q[4].start} title="物理内存页" sub="copy on write">
          <Tag x={902} y={536} at={q[4].start + 14} text="先共享，谁写谁复制" size={16} />
        </Card>
        <SvgLabel text="父子暂时指向同一物理页" x={1045} y={630} at={q[4].start + 12} size={14} font={F.cnKai} anchor="middle" fill={P.inkSoft} />

        {/* exec */}
        <Card x={156} y={666} w={306} h={150} at={q[5].start} title="exec" sub="换映像，不换 PID">
          <Tag x={172} y={748} at={q[5].start + 14} text="不创建新进程" size={16} />
          <Tag x={172} y={778} at={q[5].start + 20} text="原程序不再继续" size={15} kai color={P.inkSoft} />
        </Card>

        {/* 僵尸 / 孤儿 */}
        <Card x={540} y={666} w={306} h={150} at={q[6].start} title="僵尸 / 孤儿" sub="zombie · orphan">
          <Tag x={556} y={722} at={q[6].start + 12} text="僵尸：已终止，未回收" size={15} />
          <Tag x={556} y={750} at={q[6].start + 18} text="孤儿：父先死，被接管" size={15} />
          <Tag x={556} y={780} at={q[6].start + 24} text="都还留着 PID" size={14} kai color={P.inkSoft} />
        </Card>
        <Elbow from={[386, 626]} to={[386, 660]} at={q[5].start + 26} w={1.3} />
        <Elbow from={[692, 626]} to={[692, 660]} at={q[6].start + 4} w={1.3} />

        {/* 地址空间竖条 */}
        <Tag x={1300} y={270} at={q[8].start} text="进程的地址空间" size={20} />
        {SEGMENTS.map(([name, note, dir], i) => {
          const at = q[8].start + 12 + i * 12;
          const y = 288 + i * 92;
          return (
            <g key={name}>
              <Edge shape={rectPts(1300, y, 340, 88)} w={1.9} at={at} dur={12} />
              {dir !== 0 ? (
                <Tone shape={rectPts(1300, y, 340, 88)} at={at + 5} spacing={9} angle={dir > 0 ? 8 : -8} width={1} flat />
              ) : null}
              <Tag x={1318} y={y + 40} at={at + 6} text={name} size={22} />
              <Tag x={1318} y={y + 68} at={at + 9} text={note} size={14} kai color={P.inkSoft} />
              {dir !== 0 ? (
                <Cut
                  s={{
                    pts: [
                      [1588, y + 44],
                      [1588, y + (dir > 0 ? 14 : 74)],
                    ],
                    w: 2,
                    at: at + 10,
                    dur: 8,
                  }}
                />
              ) : null}
            </g>
          );
        })}
        <SvgLabel text="高地址" x={1660} y={300} at={q[8].start + 10} size={15} fill={P.inkSoft} italic />
        <SvgLabel text="低地址" x={1660} y={846} at={q[8].start + 20} size={15} fill={P.inkSoft} italic />

        {/* Q: 为什么 fork 后要 exec —— 一行小注 */}
        <CodeLine x={156} y={862} at={q[7].start + 10} text="fork() → 复制；exec() → 替换" size={19} color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
