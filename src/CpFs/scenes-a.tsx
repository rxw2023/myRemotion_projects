import React from "react";
import { Sheet, PlateHead, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, polar, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Card, Elbow, Head, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

// ==========================================================================
// S00 · 序：一条路径，三层结构
// ==========================================================================

const SEGS = ["home", "alice", "a.txt"];
const SEG = { w: 220, h: 58, gap: 46, x0: 350, y: 392 };

export const S00: React.FC = () => {
  const q = CUES.s00;
  return (
    <Sheet
      overlay={
        <PlateHead no="TABULA QUINTA" title="文件" sub="Fasciculi · 名字、属性、数据" at={18} y={242} size={76} />
      }
    >
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* 路径：/ home / alice / a.txt */}
        {SEGS.map((s, i) => {
          const x = SEG.x0 + i * (SEG.w + SEG.gap);
          const at = 30 + i * 14;
          return (
            <g key={s}>
              <Edge shape={rectPts(x, SEG.y, SEG.w, SEG.h)} w={1.8} at={at} dur={10} />
              <SvgLabel text={s} x={x + SEG.w / 2} y={SEG.y + 38} at={at + 6} size={26} font={MONO} anchor="middle" />
              <SvgLabel text="/" x={x - SEG.gap / 2 - 4} y={SEG.y + 38} at={at + 4} size={26} font={MONO} fill={P.inkSoft} anchor="middle" />
            </g>
          );
        })}

        {/* 三层 */}
        <Card x={190} y={530} w={400} h={230} at={q[0].start + 40} title="目录项" sub="nomen">
          <Tag x={214} y={662} at={q[0].start + 52} text="名字 a.txt" size={18} />
          <Tag x={214} y={696} at={q[0].start + 56} text="inode 号 123" size={18} kai color={P.inkSoft} />
        </Card>
        <Card x={760} y={530} w={400} h={230} at={q[0].start + 52} title="inode" sub="index nodus">
          <Tag x={784} y={662} at={q[0].start + 66} text="类型 · 权限 · 大小" size={17} />
          <Tag x={784} y={696} at={q[0].start + 70} text="数据块指针" size={17} kai color={P.inkSoft} />
        </Card>
        <Card x={1330} y={530} w={380} h={230} at={q[0].start + 64} title="数据块" sub="data">
          <Tag x={1354} y={662} at={q[0].start + 78} text="真正的内容" size={17} />
          <Tag x={1354} y={696} at={q[0].start + 82} text="块 200 · 201 · 202" size={15} kai color={P.inkSoft} />
        </Card>

        <Elbow from={[598, 645]} to={[742, 645]} at={q[0].start + 72} dash />
        <Elbow from={[1168, 645]} to={[1312, 645]} at={q[0].start + 82} dash />

        {/* 三页讲义 */}
        <Cut s={{ pts: [[300, 790], [1620, 790]], w: 1.1, at: q[1].start + 8, dur: 14 }} />
        {["文件 · 怎么记、怎么存", "目录 · 名字怎么管", "文件系统 · 整盘怎么铺"].map((t, i) => (
          <Tag key={t} x={340 + i * 460} y={824} at={q[1].start + 12 + i * 8} text={t} size={18} kai color={P.inkSoft} />
        ))}

        <SvgLabel
          text="nomen · inode · data"
          x={960}
          y={874}
          at={q[2].start + 30}
          size={20}
          font={F.script}
          fill={P.inkSoft}
          anchor="middle"
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S01 · 一条路径
// ==========================================================================

const DIR_ROWS = [
  ["a.txt", "123"],
  ["docs", "200"],
  [".", "100"],
  ["..", "99"],
];

const BLK = { x: 1300, y: 430, cell: 126, gap: 16 };

export const S01: React.FC = () => {
  const q = CUES.s01;
  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · I" title="一条路径" sub="Via Una" />

        {/* 目录项 */}
        <Tag x={140} y={382} at={q[1].start} text="目录项" size={18} kai color={P.inkSoft} />
        <Table
          x={140}
          y={398}
          colW={[220, 170]}
          head={["名字", "inode"]}
          rows={DIR_ROWS}
          at={q[1].start + 4}
          rowH={54}
          headH={42}
          size={17}
          mark={[0]}
        />
        <Tag x={140} y={698} at={q[2].start} text="只有两样：一个名字，一个号码" size={15} kai color={P.inkSoft} />

        <Elbow from={[536, 496]} to={[636, 496]} at={q[3].start - 4} dash />

        {/* inode 卡片 */}
        <Card x={650} y={392} w={470} h={320} at={q[3].start} title="inode 123" sub="索引节点">
          {["类型　普通文件", "权限　rw-r--r--", "大小　6 字节", "链接　1", "指针　200 → 201 → 202"].map((t, i) => (
            <Tag key={t} x={676} y={492 + i * 42} at={q[3].start + 8 + i * 4} text={t} size={17} kai />
          ))}
        </Card>

        <Elbow from={[1126, 496]} to={[1284, 496]} at={q[4].start} dash />

        {/* 数据块 */}
        <Tag x={BLK.x} y={396} at={q[4].start + 4} text="数据块" size={18} kai color={P.inkSoft} />
        {["he", "ll", "o"].map((t, i) => {
          const x = BLK.x + i * (BLK.cell + BLK.gap);
          const at = q[4].start + 8 + i * 6;
          return (
            <g key={i}>
              <Tone shape={rectPts(x, BLK.y, BLK.cell, BLK.cell)} at={at + 4} spacing={10} angle={52} width={1} flat />
              <Edge shape={rectPts(x, BLK.y, BLK.cell, BLK.cell)} w={1.7} at={at} dur={9} />
              <SvgLabel text={t} x={x + BLK.cell / 2} y={BLK.y + BLK.cell / 2 + 10} at={at + 6} size={32} font={MONO} anchor="middle" halo />
              <SvgLabel text={String(200 + i)} x={x + BLK.cell / 2} y={BLK.y + BLK.cell + 26} at={at + 8} size={15} anchor="middle" fill={P.inkSoft} />
            </g>
          );
        })}

        {/* 接上 */}
        <Tag x={140} y={760} at={q[5].start} text="名字在目录里，内容在块里，中间靠 inode 接上" size={19} kai />
        <Cut s={{ pts: [[140, 782], [1740, 782]], w: 0.8, at: q[5].start + 10, dur: 12 }} />

        <Tag x={140} y={822} at={q[6].start} text="改文件名 = 换一个目录项，内容一个字节都不动" size={19} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S02 · inode：它不记什么
// ==========================================================================

const INODE_ROWS = [
  ["类型", "普通文件"],
  ["权限", "rw-r--r--"],
  ["所有者", "uid 1000 / gid 1000"],
  ["大小", "8192 字节"],
  ["时间戳", "创建 · 修改 · 访问"],
  ["链接计数", "2"],
  ["数据块指针", "直接 / 一 / 二 / 三级"],
];

export const S02: React.FC = () => {
  const q = CUES.s02;

  const crossed = (x: number, y: number, w: number, h: number, label: string, at: number) => (
    <g>
      <Edge shape={rectPts(x, y, w, h)} w={1.6} at={at} dur={10} />
      <Cut s={{ pts: [[x + 12, y + h - 12], [x + w - 12, y + 12]], w: 1.4, at: at + 14, dur: 10 }} />
      <Cut s={{ pts: [[x + 12, y + 12], [x + w - 12, y + h - 12]], w: 1.4, at: at + 18, dur: 10 }} />
      <SvgLabel text={label} x={x + w / 2} y={y + h / 2 + 8} at={at + 8} size={20} anchor="middle" fill={P.madder} halo />
    </g>
  );

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · II" title="索引节点" sub="Index Nodus" />

        <Table
          x={150}
          y={360}
          colW={[200, 330]}
          head={["字段", "内容"]}
          rows={INODE_ROWS}
          at={q[1].start}
          rowH={38}
          headH={34}
          size={15}
        />
        <Tag x={790} y={726} at={q[1].start + 40} text="一个 inode 就是一张档案卡" size={15} kai color={P.inkSoft} />

        {/* 指针栏 */}
        <Tag x={150} y={682} at={q[2].start} text="最后一栏展开：数据块指针" size={15} kai color={P.inkSoft} />
        {["直接块 ×12", "一级间接", "二级间接", "三级间接"].map((t, i) => {
          const x = 150 + i * 132;
          const at = q[2].start + 6 + i * 8;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 698, 120, 54)} w={1.5} at={at} dur={9} />
              <SvgLabel text={t} x={x + 60} y={731} at={at + 5} size={13} anchor="middle" />
            </g>
          );
        })}

        {/* 它不记的两样 */}
        <SvgLabel text="它刻意不记" x={950} y={356} at={q[3].start} size={19} font={F.cn} anchor="middle" />
        {crossed(780, 380, 340, 110, "文件名", q[3].start + 8)}
        {crossed(780, 506, 340, 110, "文件内容", q[3].start + 16)}

        <Tag x={780} y={664} at={q[4].start} text="名字属于目录，不属于文件" size={16} kai color={P.inkSoft} />
        <Tag x={780} y={698} at={q[5].start} text="内容留在块里，只指出在哪几块" size={16} kai color={P.inkSoft} />

        {/* inode 表 */}
        <Cut s={{ pts: [[150, 788], [1740, 788]], w: 1, at: q[6].start, dur: 12 }} />
        <Tag x={150} y={822} at={q[6].start + 4} text="inode 表" size={15} kai color={P.inkSoft} />
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 260 + i * 112;
          const at = q[6].start + 8 + i * 3;
          const hot = i === 3;
          return (
            <g key={i}>
              {hot ? <Tone shape={rectPts(x, 804, 100, 48)} at={at + 4} spacing={6} angle={52} width={1} flat /> : null}
              <Edge shape={rectPts(x, 804, 100, 48)} w={hot ? 2.4 : 1.2} at={at} dur={8} />
              <SvgLabel
                text={hot ? "123" : String(i)}
                x={x + 50}
                y={836}
                at={at + 5}
                size={14}
                anchor="middle"
                fill={hot ? P.madder : P.inkSoft}
                halo={hot}
              />
            </g>
          );
        })}
        <SvgLabel text="…" x={1660} y={838} at={q[6].start + 50} size={20} anchor="middle" fill={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S03 · 三张表
// ==========================================================================

/** 一条带箭头的直线：表间的连线用它对得准 */
const Wire: React.FC<{ from: [number, number]; to: [number, number]; at: number }> = ({ from, to, at }) => {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <Cut s={{ pts: [from, to], w: 1.2, at, dur: 12, opt: { taperIn: 0.05, taperOut: 0.1 } }} />
      <Cut
        s={{
          pts: [polar(to[0], to[1], 9, ang + 152), to, polar(to[0], to[1], 9, ang - 152)],
          w: 1.3,
          at: at + 10,
          dur: 4,
        }}
      />
    </g>
  );
};

const FD = { x: 150, y: 430, colW: [110, 150] as const };
const SYS = { x: 620, y: 430, colW: [90, 130, 110, 120, 100] as const };
const ITB = { x: 1330, y: 430, colW: [140, 240] as const };

export const S03: React.FC = () => {
  const q = CUES.s03;
  const sysW = SYS.colW.reduce((a, b) => a + b, 0);

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · III" title="三张表" sub="Tres Tabulae" />

        {/* 进程 A 的 fd 表 */}
        <Tag x={FD.x} y={398} at={q[1].start} text="进程 A · 文件描述符表" size={16} kai color={P.inkSoft} />
        <Table
          x={FD.x}
          y={FD.y}
          colW={FD.colW as unknown as number[]}
          head={["fd", "表项"]}
          rows={[
            ["0", "0"],
            ["1", "1"],
            ["2", "2"],
            ["3", "0"],
          ]}
          at={q[1].start + 4}
          rowH={56}
          headH={40}
          size={17}
          mark={[3]}
        />
        <Tag x={FD.x} y={662} at={q[2].start} text={"fd 是进程范围内的小整数"} size={13} kai color={P.inkSoft} />

        {/* 系统打开文件表 */}
        <Tag x={SYS.x} y={402} at={q[3].start} text="系统打开文件表 · 全系统一张" size={16} kai color={P.inkSoft} />
        <Table
          x={SYS.x}
          y={SYS.y}
          colW={SYS.colW as unknown as number[]}
          head={["项", "inode", "模式", "偏移", "计数"]}
          rows={[
            ["0", "1024", "rw", "5", "2"],
            ["1", "1050", "r", "0", "1"],
            ["2", "2048", "w", "45", "1"],
          ]}
          at={q[3].start + 4}
          rowH={76}
          headH={40}
          size={16}
          mark={[0]}
        />

        {/* inode 表 */}
        <Tag x={ITB.x} y={402} at={q[4].start} text="inode 表" size={16} kai color={P.inkSoft} />
        <Table
          x={ITB.x}
          y={ITB.y}
          colW={ITB.colW as unknown as number[]}
          head={["inode", "文件"]}
          rows={[
            ["1024", "a.txt"],
            ["1050", "hosts"],
            ["2048", "sys.log"],
          ]}
          at={q[4].start + 4}
          rowH={76}
          headH={40}
          size={16}
          mark={[0]}
        />

        {/* 连线：fd3 → 系统 0；系统 0 → inode 1024 */}
        <Wire from={[418, 498]} to={[610, 508]} at={q[2].start + 16} />
        <Wire from={[418, 554]} to={[610, 584]} at={q[2].start + 20} />
        <Wire from={[418, 610]} to={[610, 660]} at={q[2].start + 22} />
        <Wire from={[418, 666]} to={[610, 508]} at={q[2].start + 24} />
        <Wire from={[SYS.x + sysW + 8, 508]} to={[ITB.x - 20, 508]} at={q[4].start + 10} />

        {/* 两次 open */}
        <Cut s={{ pts: [[150, 760], [1720, 760]], w: 0.8, at: q[5].start, dur: 12 }} />
        <Tag x={150} y={790} at={q[5].start + 4} text="两次 open 同一文件" size={18} />
        <Tag x={150} y={830} at={q[5].start + 8} text="→ 两条系统表项，一个 inode" size={15} kai color={P.inkSoft} />
        <Tag x={150} y={862} at={q[6].start} text="→ 各有各的偏移量，互不干扰" size={15} kai color={P.verdigris} />

        <Tag x={1000} y={798} at={q[7].start} text="dup 只复制 fd" size={18} />
        <Tag x={1000} y={830} at={q[7].start + 4} text="→ 两个 fd 共用一条表项" size={15} kai color={P.inkSoft} />
        <Tag x={1000} y={862} at={q[7].start + 8} text="→ 偏移量一起走" size={15} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};
