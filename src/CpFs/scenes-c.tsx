import React from "react";
import { Sheet, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Elbow, Head, Table, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

// ==========================================================================
// S08 · 目录
// ==========================================================================

type TNode = { id: string; x: number; y: number; on: boolean };

const TREE: readonly TNode[] = [
  { id: "/", x: 380, y: 330, on: true },
  { id: "home", x: 250, y: 466, on: true },
  { id: "etc", x: 460, y: 466, on: false },
  { id: "usr", x: 612, y: 466, on: false },
  { id: "alice", x: 180, y: 600, on: true },
  { id: "bob", x: 332, y: 600, on: false },
  { id: "a.txt", x: 180, y: 730, on: true },
];

const ND = { w: 140, h: 56 };

export const S08: React.FC = () => {
  const q = CUES.s08;
  const node = (id: string) => TREE.find((n) => n.id === id) as TNode;
  const link = (a: string, b: string, at: number, on: boolean) => {
    const p = node(a);
    const c = node(b);
    return (
      <Cut
        s={{
          pts: [
            [p.x, p.y + ND.h],
            [p.x, p.y + ND.h + 28],
            [c.x, p.y + ND.h + 28],
            [c.x, c.y],
          ],
          w: on ? 1.6 : 0.9,
          at,
          dur: 10,
          opt: { taperIn: 0.1, taperOut: 0.1 },
        }}
        color={on ? P.ink : P.inkHair}
      />
    );
  };

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · VIII" title="目录" sub="Index Rerum" />

        {/* 树 */}
        {link("/", "home", q[0].start + 8, true)}
        {link("/", "etc", q[0].start + 12, false)}
        {link("/", "usr", q[0].start + 16, false)}
        {link("home", "alice", q[3].start, true)}
        {link("home", "bob", q[3].start + 4, false)}
        {link("alice", "a.txt", q[3].start + 10, true)}

        {TREE.map((n, i) => (
          <g key={n.id}>
            <Edge shape={rectPts(n.x - ND.w / 2, n.y, ND.w, ND.h)} w={n.on ? 2.2 : 1.2} at={q[0].start + i * 3} dur={8} />
            <SvgLabel
              text={n.id}
              x={n.x}
              y={n.y + 37}
              at={q[0].start + i * 3 + 4}
              size={n.id === "/" ? 24 : 19}
              font={MONO}
              anchor="middle"
              fill={n.on ? P.ink : P.inkSoft}
            />
          </g>
        ))}
        <Tag x={140} y={836} at={q[0].start + 30} text="根在上，越深越靠下" size={14} kai color={P.inkSoft} />

        {/* 目录文件内容 */}
        <Tag x={820} y={412} at={q[0].start + 20} text="目录 = 一个文件，内容是目录项" size={17} kai color={P.inkSoft} />
        <Table
          x={820}
          y={430}
          colW={[220, 230]}
          head={["名字", "inode"]}
          rows={[
            [".", "100"],
            ["..", "99"],
            ["a.txt", "123"],
            ["docs", "200"],
          ]}
          at={q[1].start}
          rowH={52}
          headH={40}
          size={18}
          mark={[2]}
        />
        <Tag x={820} y={716} at={q[1].start + 30} text={"头两项永远是 . 和 .."} size={15} kai color={P.inkSoft} />
        <Tag x={820} y={750} at={q[2].start} text="是名字的树，不是文件的树" size={17} kai color={P.madder} />

        {/* 路径解析 */}
        <Cut s={{ pts: [[820, 784], [1720, 784]], w: 0.8, at: q[3].start, dur: 12 }} />
        {["根目录", "home", "alice", "a.txt"].map((t, i) => {
          const x = 830 + i * 226;
          const at = q[4].start + i * 12;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 800, 190, 56)} w={1.7} at={at} dur={8} />
              <SvgLabel text={t} x={x + 95} y={834} at={at + 4} size={16} anchor="middle" />
              {i < 3 ? <Elbow from={[x + 194, 828]} to={[x + 220, 828]} at={at + 8} w={1.6} /> : null}
            </g>
          );
        })}
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S09 · 硬链接与软链接
// ==========================================================================

export const S09: React.FC = () => {
  const q = CUES.s09;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · IX" title="两个名字" sub="Nexus Durus et Mollis" />

        {/* 左：硬链接 */}
        <Tag x={160} y={314} at={q[1].start} text="硬链接" size={22} />
        <SvgLabel text="ln A D" x={160} y={346} at={q[1].start + 4} size={15} font={MONO} fill={P.inkSoft} />

        <Table
          x={160}
          y={372}
          colW={[130, 130]}
          head={["名字", "inode"]}
          rows={[
            ["A", "123"],
            ["D", "123"],
          ]}
          at={q[2].start}
          rowH={44}
          headH={32}
          size={15}
          mark={[0, 1]}
        />

        <Edge shape={rectPts(516, 392, 268, 132)} w={2} at={q[1].start + 12} dur={12} double />
        <SvgLabel text="inode 123" x={650} y={434} at={q[1].start + 18} size={19} anchor="middle" />
        <SvgLabel text="链接计数 2" x={650} y={474} at={q[3].start} size={17} font={F.cnKai} fill={P.madder} anchor="middle" />
        <SvgLabel text="一份数据块" x={650} y={504} at={q[3].start + 4} size={13} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        <Elbow from={[424, 426]} to={[510, 428]} at={q[2].start + 12} dash />
        <Elbow from={[424, 470]} to={[510, 470]} at={q[2].start + 16} dash />

        <Tag x={520} y={574} at={q[3].start + 12} text="删 A：只减一，D 照常" size={13} kai color={P.verdigris} />
        <Tag x={520} y={606} at={q[4].start} text="计数到 0，块才释放" size={13} kai color={P.inkSoft} />

        <Cut s={{ pts: [[150, 630], [900, 630]], w: 0.8, at: q[4].start + 6, dur: 10 }} />
        <Tag x={160} y={666} at={q[4].start + 10} text="不能连目录（怕成环）" size={13} kai color={P.inkSoft} />
        <Tag x={160} y={698} at={q[4].start + 14} text="不能跨文件系统（号只在盘内唯一）" size={13} kai color={P.inkSoft} />

        {/* 右：软链接 */}
        <Tag x={1010} y={314} at={q[5].start} text="软链接" size={22} />
        <SvgLabel text="ln -s A L" x={1010} y={346} at={q[5].start + 4} size={15} font={MONO} fill={P.inkSoft} />

        <Table
          x={1010}
          y={372}
          colW={[130, 130]}
          head={["名字", "inode"]}
          rows={[
            ["A", "123"],
            ["L", "234"],
          ]}
          at={q[5].start + 10}
          rowH={44}
          headH={32}
          size={15}
          mark={[1]}
        />

        <Edge shape={rectPts(1330, 372, 250, 96)} w={2} at={q[5].start + 16} dur={12} double />
        <SvgLabel text="inode 234" x={1455} y={404} at={q[5].start + 22} size={16} anchor="middle" />
        <SvgLabel text={'内容 = "A"'} x={1455} y={436} at={q[6].start} size={15} font={MONO} anchor="middle" fill={P.madder} />
        <SvgLabel text="一个独立的小文件" x={1455} y={460} at={q[6].start + 4} size={12} font={F.cnKai} anchor="middle" fill={P.inkSoft} />

        <Edge shape={rectPts(1330, 520, 250, 80)} w={1.4} at={q[6].start + 12} dur={10} />
        <SvgLabel text="inode 123 · A 的内容" x={1455} y={566} at={q[6].start + 18} size={13} anchor="middle" fill={P.inkSoft} />

        <Cut s={{ pts: [[1455, 472], [1455, 512]], w: 1.4, at: q[6].start + 16, dur: 8 }} />
        <Cut s={{ pts: [[1450, 504], [1455, 512], [1460, 504]], w: 1.4, at: q[6].start + 22, dur: 3 }} />
        <SvgLabel text="按路径再查一次" x={1490} y={500} at={q[6].start + 24} size={11} font={F.cnKai} fill={P.inkSoft} />

        <Tag x={1010} y={630} at={q[7].start} text="原文件删掉 → 悬空链接" size={13} kai color={P.madder} />
        <Tag x={1010} y={666} at={q[7].start + 6} text="但能跨盘、能连目录" size={13} kai color={P.verdigris} />

        {/* 对比 */}
        <Cut s={{ pts: [[150, 736], [1740, 736]], w: 0.8, at: q[7].start + 14, dur: 12 }} />
        <Table
          x={150}
          y={752}
          colW={[260, 330, 330, 330]}
          head={["", "共享 inode", "跨文件系统", "链接目录"]}
          rows={[
            ["硬链接", "是，计数 +1", "不能", "不能"],
            ["软链接", "否，独立 inode", "可以", "可以"],
          ]}
          at={q[7].start + 18}
          rowH={36}
          headH={32}
          size={14}
          stagger={5}
        />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S10 · 磁盘上的文件系统
// ==========================================================================

type Seg = { r: number; label: string; kind: "os" | "used" | "hot" | "free" };

/** 按比例切块的横条：os 密线、used 斜线、hot 反斜线、free 留白 */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; at: number; segs: readonly Seg[] }> = ({
  x,
  y,
  w,
  h,
  at,
  segs,
}) => {
  let acc = 0;
  return (
    <g>
      {segs.map((sg, i) => {
        const bx = x + acc * w;
        const bw = sg.r * w;
        acc += sg.r;
        const t = at + i * 7;
        const shape = rectPts(bx, y, bw, h);
        return (
          <g key={i}>
            {sg.kind === "os" ? <Tone shape={shape} at={t} spacing={8} angle={-44} width={1.2} flat /> : null}
            {sg.kind === "used" ? <Tone shape={shape} at={t} spacing={13} angle={52} width={1} flat /> : null}
            {sg.kind === "hot" ? <Tone shape={shape} at={t} spacing={13} angle={52} width={1} flat /> : null}
            <Edge shape={shape} w={1.8} at={t} dur={9} />
            <SvgLabel text={sg.label} x={bx + bw / 2} y={y + h / 2 + 7} at={t + 5} size={15} anchor="middle" halo />
          </g>
        );
      })}
    </g>
  );
};

export const S10: React.FC = () => {
  const q = CUES.s10;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · X" title="盘上布局" sub="Dispositio Disci" />

        {/* 扇区 → 盘块 */}
        <Tag x={190} y={266} at={q[1].start} text="扇区 512 B" size={17} kai color={P.inkSoft} />
        {Array.from({ length: 8 }).map((_, i) => {
          const x = 440 + i * 134;
          const at = q[1].start + 6 + i * 4;
          return (
            <g key={i}>
              <Edge shape={rectPts(x, 290, 130, 58)} w={1.4} at={at} dur={7} />
              <SvgLabel text={`s${i}`} x={x + 65} y={326} at={at + 4} size={15} anchor="middle" fill={P.inkSoft} />
            </g>
          );
        })}
        <Edge shape={rectPts(432, 282, 1080, 74)} w={2.4} at={q[2].start} dur={14} double />
        <Tag x={440} y={392} at={q[2].start + 6} text="盘块是格式化的那一刻定下的，之后不改" size={15} kai color={P.inkSoft} />

        {/* 整盘 */}
        <Tag x={190} y={470} at={q[4].start} text="整块盘" size={16} kai color={P.inkSoft} />
        <Bar
          x={190}
          y={486}
          w={1540}
          h={78}
          at={q[4].start + 4}
          segs={[
            { r: 0.09, label: "引导", kind: "os" },
            { r: 0.09, label: "分区表", kind: "used" },
            { r: 0.41, label: "分区 1", kind: "hot" },
            { r: 0.41, label: "分区 2", kind: "hot" },
          ]}
        />
        <Tag x={190} y={596} at={q[4].start + 22} text="引导区一个扇区，装引导程序；分区表记每个分区的起点与类型" size={15} kai color={P.inkSoft} />

        {/* 分区内部 */}
        <Tag x={190} y={660} at={q[5].start} text="分区里 = 一个文件系统" size={17} kai />
        <Bar
          x={190}
          y={676}
          w={1540}
          h={68}
          at={q[5].start + 8}
          segs={[
            { r: 0.1, label: "超级块", kind: "os" },
            { r: 0.09, label: "inode 位图", kind: "used" },
            { r: 0.09, label: "数据位图", kind: "used" },
            { r: 0.14, label: "inode 区", kind: "hot" },
            { r: 0.58, label: "数据区", kind: "free" },
          ]}
        />
        <Tag x={190} y={782} at={q[6].start} text="超级块：块多大、多少块、空闲空间怎么管 → 开机载入内存" size={15} kai color={P.madder} />
        <Tag x={190} y={816} at={q[7].start} text="元数据在前，数据区在后，占绝大部分" size={15} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S11 · 空闲空间管理
// ==========================================================================

export const S11: React.FC = () => {
  const q = CUES.s11;
  const BIT = [0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0];

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · XI" title="哪里还空着" sub="Spatium Liberum" />

        {/* 1 空闲表 */}
        <Tag x={170} y={286} at={q[1].start} text="空闲表" size={18} />
        <Table
          x={170}
          y={300}
          colW={[116, 100]}
          head={["起始块", "块数"]}
          rows={[
            ["12", "8"],
            ["30", "5"],
          ]}
          at={q[1].start + 4}
          rowH={30}
          headH={26}
          size={12}
          stagger={4}
        />
        <Tag x={430} y={338} at={q[1].start + 14} text="记每一段连续的空闲" size={14} kai color={P.inkSoft} />

        {/* 2 空闲链表 */}
        <Tag x={1000} y={286} at={q[2].start} text="空闲链表" size={18} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 1000 + i * 118;
          const at = q[2].start + 4 + i * 5;
          return (
            <g key={i}>
              <Edge shape={rectPts(x, 300, 106, 52)} w={1.5} at={at} dur={7} />
              <SvgLabel text={`${12 + i * 3}`} x={x + 53} y={332} at={at + 3} size={13} anchor="middle" />
              {i < 5 ? <Elbow from={[x + 110, 326]} to={[x + 116, 326]} at={at + 6} w={1.4} /> : null}
            </g>
          );
        })}
        <Tag x={1000} y={384} at={q[2].start + 30} text="每块存下一块的号，O(1) 分配回收" size={13} kai color={P.inkSoft} />

        {/* 3 位图 */}
        <Tag x={170} y={432} at={q[4].start} text="位图" size={18} />
        {BIT.map((b, i) => {
          const x = 170 + i * 66;
          const at = q[4].start + 4 + i * 2;
          return (
            <g key={i}>
              {b ? <Tone shape={rectPts(x, 444, 62, 50)} at={at + 3} spacing={5} angle={52} width={0.9} flat /> : null}
              <Edge shape={rectPts(x, 444, 62, 50)} w={1.2} at={at} dur={6} />
              <rect x={x + 17} y={460} width={28} height={22} fill={P.paper} />
              <SvgLabel text={String(b)} x={x + 31} y={478} at={at + 4} size={16} anchor="middle" fill={b ? P.ink : P.verdigris} />
            </g>
          );
        })}
        <Tag x={1280} y={470} at={q[5].start} text="0 空 / 1 占；找连续空闲快" size={14} kai color={P.inkSoft} />
        <Tag x={1280} y={502} at={q[5].start + 6} text="代价：位图本身也占盘" size={14} kai color={P.madder} />

        {/* 4 成组链接 */}
        <Cut s={{ pts: [[170, 556], [1750, 556]], w: 1, at: q[6].start, dur: 12 }} />
        <Tag x={170} y={594} at={q[6].start + 4} text="成组链接" size={20} />
        <Tag x={170} y={624} at={q[6].start + 8} text="组内数组 · 组间链" size={13} kai color={P.inkSoft} />

        {/* 当前组 */}
        <Tag x={420} y={586} at={q[6].start + 14} text="当前组（一个盘块）" size={13} kai color={P.inkSoft} />
        <Edge shape={rectPts(420, 598, 520, 176)} w={2} at={q[6].start + 16} dur={12} double />
        {Array.from({ length: 40 }).map((_, k) => {
          const r = Math.floor(k / 8);
          const c = k % 8;
          const x = 434 + c * 62;
          const y = 610 + r * 32;
          const last = k === 39;
          const at = q[6].start + 14 + k * 1.0;
          return (
            <g key={k}>
              <Edge shape={rectPts(x, y, 56, 26)} w={0.8} at={at} dur={5} />
              <SvgLabel
                text={last ? "→下组" : String(100 + k)}
                x={x + 28}
                y={y + 18}
                at={at + 2}
                size={last ? 10 : 11}
                anchor="middle"
                fill={last ? P.madder : P.inkSoft}
              />
            </g>
          );
        })}

        {/* 下一组 */}
        <Elbow from={[944, 760]} to={[1080, 760]} at={q[8].start} w={1.8} label="链" labelSize={13} />
        <Edge shape={rectPts(1090, 690, 300, 140)} w={1.8} at={q[8].start + 8} dur={10} />
        <SvgLabel text="下一组" x={1240} y={726} at={q[8].start + 14} size={15} anchor="middle" />
        <SvgLabel text="又一批空闲块号" x={1240} y={760} at={q[8].start + 18} size={12} font={F.cnKai} fill={P.inkSoft} anchor="middle" />
        <SvgLabel text="…" x={1240} y={800} at={q[8].start + 22} size={18} anchor="middle" fill={P.inkSoft} />

        <Tag x={1450} y={712} at={q[8].start + 24} text="一次读盘" size={14} kai color={P.verdigris} />
        <Tag x={1450} y={744} at={q[8].start + 28} text="拿到一批号" size={14} kai color={P.verdigris} />
        <Tag x={1450} y={800} at={q[7].start + 40} text="块里还留一个位置放下一组" size={12} kai color={P.inkSoft} />
      </svg>
    </Sheet>
  );
};
