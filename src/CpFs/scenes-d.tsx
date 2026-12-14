import React from "react";
import { Sheet, CutText, Colophon, SvgLabel } from "../shared/cp/plate";
import { Cut, Edge, Tone, rectPts } from "../shared/cp/ink";
import { F, P } from "../shared/cp/tokens";
import { Card, Elbow, Head, Tag } from "../shared/cp/parts";
import { CUES } from "./timings";

const MONO = "'Consolas','Cascadia Mono','DejaVu Sans Mono',monospace";

// ==========================================================================
// S12 · 虚拟文件系统与挂载
// ==========================================================================

const FS = ["ext4", "NTFS", "NFS"];

export const S12: React.FC = () => {
  const q = CUES.s12;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · XII" title="一层抽象" sub="Systema Virtuale" />

        {/* 用户程序 */}
        <Card x={660} y={296} w={600} h={78} at={q[1].start} title="用户程序" sub="open · read · write">
          <SvgLabel text="同一套代码" x={1260} y={352} at={q[1].start + 10} size={13} font={F.cnKai} fill={P.inkSoft} anchor="end" />
        </Card>

        <Elbow from={[960, 380]} to={[960, 412]} at={q[1].start + 14} first="v" w={1.8} />

        {/* VFS */}
        <Tone shape={rectPts(400, 420, 1120, 88)} at={q[2].start} spacing={10} angle={52} width={1} flat />
        <Edge shape={rectPts(400, 420, 1120, 88)} w={2.4} at={q[2].start} dur={14} double />
        <SvgLabel text="虚拟文件系统 VFS" x={960} y={458} at={q[2].start + 8} size={24} anchor="middle" halo />
        <SvgLabel text="只定义接口：open / read / write / close 该长什么样" x={960} y={488} at={q[2].start + 12} size={14} font={F.cnKai} fill={P.inkSoft} anchor="middle" halo />

        {/* 三种实现 */}
        {FS.map((f, i) => {
          const x = 460 + i * 380;
          const at = q[3].start + i * 10;
          return (
            <g key={f}>
              <Elbow from={[x + 130, 512]} to={[x + 130, 556]} at={at} first="v" w={1.5} />
              <Edge shape={rectPts(x, 562, 260, 74)} w={1.8} at={at + 6} dur={10} />
              <SvgLabel text={f} x={x + 130} y={608} at={at + 12} size={20} font={MONO} anchor="middle" />
            </g>
          );
        })}
        <Tag x={460} y={670} at={q[3].start + 34} text="各自实现一套、注册进来" size={13} kai color={P.inkSoft} />
        <Tag x={1200} y={670} at={q[4].start} text="上层只看见一棵树" size={15} kai color={P.verdigris} />

        {/* 挂载 */}
        <Cut s={{ pts: [[190, 706], [1740, 706]], w: 0.8, at: q[5].start, dur: 12 }} />
        <Tag x={190} y={744} at={q[5].start + 4} text="挂载" size={18} />

        {/* 树：/ → mnt */}
        <Edge shape={rectPts(300, 762, 110, 44)} w={1.6} at={q[5].start + 8} dur={8} />
        <SvgLabel text="/" x={355} y={792} at={q[5].start + 12} size={17} anchor="middle" />
        <Cut s={{ pts: [[355, 806], [355, 828], [470, 828], [470, 840]], w: 1.4, at: q[5].start + 14, dur: 10 }} />
        <Edge shape={rectPts(420, 840, 100, 40)} w={1.6} at={q[5].start + 18} dur={8} />
        <SvgLabel text="mnt" x={470} y={866} at={q[5].start + 22} size={14} anchor="middle" />

        {/* U 盘 */}
        <Edge shape={rectPts(700, 754, 200, 116)} w={2} at={q[5].start + 20} dur={12} double />
        <SvgLabel text="U 盘" x={800} y={790} at={q[5].start + 24} size={17} anchor="middle" />
        <SvgLabel text="自己的文件系统" x={800} y={820} at={q[5].start + 28} size={12} font={F.cnKai} fill={P.inkSoft} anchor="middle" />
        <SvgLabel text="根目录" x={800} y={848} at={q[5].start + 32} size={12} font={F.cnKai} fill={P.inkSoft} anchor="middle" />

        <Elbow from={[690, 812]} to={[530, 858]} at={q[5].start + 30} w={1.8} label="挂上" labelSize={13} />
        <Tag x={960} y={790} at={q[5].start + 36} text="挂载点必须是一个已存在的空目录" size={13} kai color={P.inkSoft} />
        <Tag x={960} y={822} at={q[5].start + 40} text="挂上之后，它就在这棵树里了" size={13} kai color={P.madder} />
      </svg>
    </Sheet>
  );
};

// ==========================================================================
// S13 · 收口
// ==========================================================================

const THREE = [
  ["目录项", "名字 + 号码"],
  ["inode", "属性 + 指针"],
  ["数据块", "真正的字节"],
] as const;

export const S13: React.FC = () => {
  const q = CUES.s13;

  return (
    <Sheet>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Head no="TABULA V · XIII" title="一条路径" sub="Via Una, Tria Strata" />

        {/* 三层 */}
        {THREE.map(([t, s], i) => {
          const x = 240 + i * 480;
          const at = q[1].start + i * 12;
          return (
            <g key={t}>
              <Edge shape={rectPts(x, 320, 380, 130)} w={2.2} at={at} dur={12} double />
              {i === 2 ? <Tone shape={rectPts(x, 320, 380, 130)} at={at + 8} spacing={16} angle={52} width={1} flat /> : null}
              <SvgLabel text={t} x={x + 190} y={368} at={at + 6} size={24} anchor="middle" halo />
              <SvgLabel text={s} x={x + 190} y={404} at={at + 10} size={14} font={F.cnKai} fill={P.inkSoft} anchor="middle" halo />
              {i < 2 ? <Elbow from={[x + 386, 385]} to={[x + 474, 385]} at={at + 12} w={2} /> : null}
            </g>
          );
        })}
        <Tag x={960} y={490} at={q[1].start + 40} text="名字 · 属性 · 内容，各归各位" size={15} kai color={P.inkSoft} anchor="middle" />

        {/* 两组四法 */}
        <Cut s={{ pts: [[240, 540], [1680, 540]], w: 0.8, at: q[2].start, dur: 12 }} />
        <Tag x={240} y={588} at={q[2].start + 4} text="摊在盘上" size={16} kai color={P.inkSoft} />
        {["连续", "链式", "索引", "混合"].map((t, i) => (
          <Tag key={t} x={470 + i * 200} y={590} at={q[2].start + 8 + i * 5} text={t} size={20} />
        ))}

        <Tag x={240} y={676} at={q[3].start} text="记住哪里空" size={16} kai color={P.inkSoft} />
        {["空闲表", "空闲链表", "位图", "成组链接"].map((t, i) => (
          <Tag key={t} x={470 + i * 240} y={678} at={q[3].start + 8 + i * 5} text={t} size={20} />
        ))}

        {/* 一句话 */}
        <Cut s={{ pts: [[420, 738], [1500, 738]], w: 1.4, at: q[4].start, dur: 18, opt: { swell: 0.2 } }} />
        <Tag x={960} y={796} at={q[4].start + 10} text="用一棵树，管住一盘散块" size={30} anchor="middle" kai />
        <CutText text="arbor pro disco" x={960} y={842} at={q[4].start + 26} size={22} font={F.script} color={P.inkSoft} anchor="middle" />
      </svg>

      <Colophon at={q[4].start + 40} />
    </Sheet>
  );
};
