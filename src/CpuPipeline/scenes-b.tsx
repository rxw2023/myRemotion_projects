import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF } from "../shared/px/tokens";
import { Head, Panel, Paper, Solid, Subs, st, useCues } from "../shared/px/ui";
import { WhaleGirl, hopTo } from "../shared/px/mascot";
import { Bars, Formula, PipeGrid } from "./parts";

// ==========================================================================
// s06 · 加速比
// ==========================================================================
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s06");

  const rows = [
    { n: "n = 1", v: 1.0, t: "1.00×" },
    { n: "n = 2", v: 1.667, t: "1.67×" },
    { n: "n = 5", v: 2.778, t: "2.78×" },
    { n: "n → ∞", v: 5, t: "5.00×" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="06" text="加速比：最多快几倍" color={P.ink} delay={at(0)} size={30} />

      <Formula x={96} y={210} w={620} tag="SPEEDUP" main="S = nk / (k + n − 1)" sub="不流水线的时间 ÷ 流水线的时间" delay={at(2)} size={30} />

      <div style={{ position: "absolute", left: 96, top: 396, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.sub, opacity: st(f, at(1) + 4) }}>
        不流水线时每条要走 k 拍，n 条就是 nk 拍；分母还是那个 k + n − 1。
      </div>

      <div style={{ position: "absolute", left: 790, top: 210, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(3)) }}>
        k = 5 时，n 变大加速比怎么变
      </div>
      {rows.map((r, i) => {
        const y = 250 + i * 74;
        const d = at(3) + 6 + i * 10;
        return (
          <React.Fragment key={r.n}>
            <div style={{ position: "absolute", left: 790, top: y + 12, width: 96, fontFamily: PF.mono, fontSize: 15, color: P.ink2, opacity: st(f, d) }}>
              {r.n}
            </div>
            <div
              style={{
                position: "absolute",
                left: 894,
                top: y,
                width: (r.v / 5) * 400,
                height: 40,
                border: `2px solid ${r.v === 5 ? P.green : P.cyan}`,
                background: r.v === 5 ? P.greenDim : P.cyanDim,
                opacity: st(f, d + 2),
              }}
            />
            <div style={{ position: "absolute", left: 894 + (r.v / 5) * 400 + 12, top: y + 9, fontFamily: PF.mono, fontSize: 17, color: r.v === 5 ? P.green : P.cyan, opacity: st(f, d + 4) }}>
              {r.t}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 894, top: 552, width: 404, height: 0, borderTop: `2px dashed ${P.green}`, opacity: st(f, at(3) + 46) }} />

      <Panel x={96} y={560} w={620} h={190} delay={at(4)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 580, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.green, opacity: st(f, at(4) + 4) }}>
        上限
      </div>
      <div style={{ position: "absolute", left: 120, top: 608, fontFamily: PF.mono, fontSize: 34, color: P.green, opacity: st(f, at(4) + 6) }}>
        S → k
      </div>
      <div style={{ position: "absolute", left: 120, top: 660, fontFamily: PF.cn, fontSize: 16, color: P.sub, opacity: st(f, at(4) + 8) }}>
        最大加速比就是流水段数。五段流水线，最多快五倍。
      </div>

      <div style={{ position: "absolute", left: 790, top: 620, width: 640, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        但这是理想值：真实机器会被冒险造成的停顿、流水段寄存器的开销吃掉一部分。
        所以"段数越多越接近上限"只对理想情况成立。
      </div>
      <div style={{ position: "absolute", left: 790, top: 760, fontFamily: PF.cn, fontSize: 16, color: P.magenta, opacity: st(f, at(6) + 4) }}>
        记住分母里那个 −1：它来自第一条指令的填充时间。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s06" />
      <Subs sceneId="s06" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s07 · 结构冒险（她上来指冲突那一列）
// ==========================================================================
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s07");
  const [mx, my] = hopTo(f, at(2), [1546, 592], [1104, 206], 4, 6);

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="07" text="结构冒险：同一拍抢同一个部件" color={P.ink} delay={at(0)} size={30} />

      <PipeGrid
        x={300}
        y={220}
        cw={74}
        ch={56}
        delay={at(1)}
        marks={[
          { r: 0, c: 3, color: P.magenta },
          { r: 3, c: 3, color: P.magenta },
        ]}
        markDelay={at(2) + 18}
        rows={[
          { label: "I1", cells: ["IF", "ID", "EX", "MEM", "WB", null, null, null] },
          { label: "I2", cells: [null, "IF", "ID", "EX", "MEM", "WB", null, null] },
          { label: "I3", cells: [null, null, "IF", "ID", "EX", "MEM", "WB", null] },
          { label: "I4", cells: [null, null, null, "IF", "ID", "EX", "MEM", "WB"] },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 300 + 3 * 78 - 4,
          top: 212,
          width: 82,
          height: 262,
          border: `2px dashed ${P.magenta}`,
          background: "rgba(222,63,115,0.06)",
          opacity: st(f, at(2) + 14),
        }}
      />

      <div style={{ position: "absolute", left: 96, top: 560, width: 1380, fontFamily: PF.cn, fontSize: 18, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(2) + 24) }}>
        第 4 拍，I1 要访存、I4 要取指，两条指令同时要碰存储器。
        只有一个存储器的话，这一列就撞了。
      </div>

      <Solid x={96} y={650} w={190} h={40} color={P.cyan} text="办法一 · 资源重复" delay={at(3)} size={15} mono={false} />
      <div style={{ position: "absolute", left: 96, top: 700, width: 620, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, at(3) + 4) }}>
        指令存储器与数据存储器分开，就是哈佛结构。两条指令各走各的路，不撞。
      </div>

      <Solid x={800} y={650} w={190} h={40} color={P.magenta} text="办法二 · 停顿" delay={at(4)} size={15} mono={false} />
      <div style={{ position: "absolute", left: 800, top: 700, width: 620, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, at(4) + 4) }}>
        让后面那条晚一拍进来，把冲突的格子错开。留下的空格叫气泡。
      </div>
      <div style={{ position: "absolute", left: 800, top: 786, fontFamily: PF.cn, fontSize: 16, color: P.magenta, opacity: st(f, at(6) + 4) }}>
        气泡不干活，但占时间 —— 加速比就是被它拉下来的。
      </div>

      <WhaleGirl x={mx} y={my} sceneId="s07" point={{ x: 930, y: 262, delay: at(2) + 26 }} />
      <Subs sceneId="s07" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s08 · 数据冒险
// ==========================================================================
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s08");

  const items = [
    { k: "RAW", zh: "写后读", d: "A 写，B 读同一个寄存器 —— B 抢在前面读了旧值", c: P.magenta, note: "真依赖，最常见" },
    { k: "WAR", zh: "读后写", d: "A 读，B 写同一个寄存器 —— B 抢先写，A 读到了新值", c: P.indigo, note: "按序流水线不会发生" },
    { k: "WAW", zh: "写后写", d: "两条都写同一个寄存器 —— 写的先后被颠倒了", c: P.amberInk, note: "按序流水线不会发生" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="08" text="数据冒险：后一条要用前一条的结果" color={P.ink} delay={at(0)} size={30} />

      {items.map((it, i) => {
        const y = 190 + i * 168;
        const d = at(1) + i * 12;
        return (
          <React.Fragment key={it.k}>
            <Panel x={96} y={y} w={880} h={146} delay={d} color={P.line} />
            <Solid x={96} y={y} w={92} h={146} color={it.c} text={it.k} delay={d} size={20} />
            <div style={{ position: "absolute", left: 214, top: y + 20, fontFamily: PF.cn, fontSize: 24, fontWeight: 700, color: P.ink, opacity: st(f, d + 2) }}>
              {it.zh}
            </div>
            <div style={{ position: "absolute", left: 214, top: y + 62, width: 730, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, d + 4) }}>
              {it.d}
            </div>
            <div style={{ position: "absolute", left: 214, top: y + 112, fontFamily: PF.mono, fontSize: 13, color: it.c, opacity: st(f, d + 6) }}>
              {it.note}
            </div>
          </React.Fragment>
        );
      })}

      <Panel x={1000} y={190} w={460} h={300} delay={at(4)} color={P.line} />
      <div style={{ position: "absolute", left: 1024, top: 210, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(4) + 4) }}>
        怎么记
      </div>
      <div style={{ position: "absolute", left: 1024, top: 240, width: 412, fontFamily: PF.cn, fontSize: 17, lineHeight: 2, color: P.ink2, opacity: st(f, at(4) + 6) }}>
        先发生的写在前面，后发生的写在后面。<br />
        A 写、B 读 → 写后读 RAW。
      </div>

      <Panel x={1000} y={514} w={460} h={236} delay={at(5)} color={P.line} />
      <div style={{ position: "absolute", left: 1024, top: 534, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.green, opacity: st(f, at(5) + 4) }}>
        五段流水线里只有 RAW 真会撞
      </div>
      <div style={{ position: "absolute", left: 1024, top: 564, width: 412, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        因为读寄存器在译码，写寄存器在写回 —— 一先一后，天然有序。
        WAR 和 WAW 要到乱序执行才需要专门处理。
      </div>

      <div style={{ position: "absolute", left: 96, top: 700, width: 880, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(6) + 4) }}>
        判据只有一条：这一拍的读写顺序，和串行执行时的顺序对不上 —— 就是冒险。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s08" />
      <Subs sceneId="s08" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s09 · 停顿与前推（她上来指气泡）
// ==========================================================================
export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s09");
  const [mx, my] = hopTo(f, at(3), [1546, 592], [1230, 196], 4, 6);

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="09" text="RAW 怎么救：先绕，再抄近路" color={P.ink} delay={at(0)} size={30} />

      <div style={{ position: "absolute", left: 96, top: 176, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.magenta, opacity: st(f, at(0) + 6) }}>
        A · 停顿：把后一条的 ID 推到前一条 WB 之后
      </div>
      <PipeGrid
        x={200}
        y={220}
        cw={68}
        ch={52}
        delay={at(0) + 10}
        marks={[
          { r: 1, c: 2, color: P.magenta, label: "气泡" },
          { r: 1, c: 3, color: P.magenta },
        ]}
        markDelay={at(3) + 6}
        rows={[
          { label: "I1", cells: ["IF", "ID", "EX", "MEM", "WB", null, null, null] },
          { label: "I2", cells: [null, "IF", "bubble", "bubble", "ID", "EX", "MEM", "WB"] },
        ]}
      />

      <div style={{ position: "absolute", left: 96, top: 400, width: 860, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(1) + 4) }}>
        关键是这一句：<span style={{ color: P.cyan }}>读寄存器发生在译码，不是执行</span>。
        所以只要让后一条的 ID 落在前一条 WB 的右边，就一定读到新值。
      </div>
      <div style={{ position: "absolute", left: 96, top: 480, fontFamily: PF.mono, fontSize: 17, color: P.magenta, opacity: st(f, at(2) + 4) }}>
        ID ≥ WB
      </div>

      <div style={{ position: "absolute", left: 96, top: 540, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.green, opacity: st(f, at(4) + 4) }}>
        B · 前推：结果在 EX 就有了，何必等写回
      </div>
      <Bars
        x={96}
        y={574}
        labelW={0}
        rowH={52}
        size={14}
        delay={at(5) + 2}
        rows={[
          {
            label: "",
            cells: [
              { w: 150, text: "EX 末尾出结果", color: P.magenta },
              { w: 96, text: "→", color: P.line },
              { w: 190, text: "直接送进 ALU 入口", color: P.green },
            ],
          },
        ]}
      />
      <div style={{ position: "absolute", left: 96, top: 650, width: 700, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.sub, opacity: st(f, at(5) + 8) }}>
        三条旁路：EX→EX 最常用；M→EX 给 load 用；WB→EX 兜更早的结果。
      </div>

      <Panel x={830} y={606} w={630} h={176} delay={at(6)} color={P.magenta} />
      <div style={{ position: "absolute", left: 854, top: 622, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.magenta, opacity: st(f, at(6) + 4) }}>
        Load-Use · 前推也救不了
      </div>
      <div style={{ position: "absolute", left: 854, top: 650, width: 582, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(6) + 6) }}>
        load 的数据要到访存末尾才出来，下一条在 EX 就要用 —— 中间差一拍。
        只能停一个周期，再走 M→EX 转发。这是唯一必须停的情况。
      </div>

      <WhaleGirl x={mx} y={my} sceneId="s09" />
      <Subs sceneId="s09" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s10 · 控制冒险
// ==========================================================================
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s10");

  const ways = [
    { t: "停顿", en: "STALL", d: "等分支算出结果再取指，每次都等", c: P.magenta, verb: "等" },
    { t: "分支预测", en: "PREDICT", d: "猜一个方向先取，猜错就清空重来", c: P.indigo, verb: "赌" },
    { t: "延迟分支", en: "DELAY SLOT", d: "把一条一定有用的指令挪到分支后面", c: P.green, verb: "挪" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="10" text="控制冒险：还没算完，后面已经取进来了" color={P.ink} delay={at(0)} size={30} />

      <PipeGrid
        x={300}
        y={210}
        cw={78}
        ch={54}
        delay={at(1)}
        marks={[
          { r: 1, c: 1, color: P.magenta },
          { r: 1, c: 2, color: P.magenta },
          { r: 2, c: 2, color: P.magenta },
          { r: 2, c: 3, color: P.magenta },
        ]}
        markDelay={at(2) + 8}
        rows={[
          { label: "BEQ", cells: ["IF", "ID", "EX", "MEM", "WB", null] },
          { label: "SUB", cells: [null, "IF", "ID", "EX", "MEM", "WB"] },
          { label: "MUL", cells: [null, null, "IF", "ID", "EX", "MEM"] },
        ]}
      />
      <div style={{ position: "absolute", left: 300, top: 396, width: 640, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.magenta, opacity: st(f, at(2) + 20) }}>
        分支结果要到 EX 末尾才知道。这两条已经进了流水线，真跳就得作废。
      </div>

      {ways.map((w, i) => {
        const x = 96 + i * 462;
        const d = at(3) + i * 10;
        return (
          <React.Fragment key={w.t}>
            <Panel x={x} y={520} w={430} h={250} delay={d} color={P.line} />
            <Solid x={x} y={520} w={430} h={44} color={w.c} text={`${w.t} · ${w.verb}`} delay={d} size={17} mono={false} />
            <div style={{ position: "absolute", left: x + 22, top: 580, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.faint, opacity: st(f, d + 2) }}>
              {w.en}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 606, width: 386, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, d + 4) }}>
              {w.d}
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 96, top: 800, fontFamily: PF.cn, fontSize: 17, color: P.ink2, opacity: st(f, at(6) + 4) }}>
        三者的区别就三个字：停顿是<span style={{ color: P.magenta }}>等</span>，预测是<span style={{ color: P.indigo }}>赌</span>，延迟分支是<span style={{ color: P.green }}>挪</span>。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s10" />
      <Subs sceneId="s10" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s11 · 高级流水线 + 收口
// ==========================================================================
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s11");

  const cards = [
    { t: "超标量", en: "SUPERSCALAR", d: "一拍发射多条，多个执行单元并行，由硬件动态找并行", c: P.magenta, who: "硬件聪明" },
    { t: "超流水线", en: "SUPER-PIPELINED", d: "把每段再切细，段数变多，时钟频率更高", c: P.indigo, who: "时钟切得细" },
    { t: "超长指令字", en: "VLIW", d: "编译器提前把能并行的操作打包进一条长指令", c: P.green, who: "编译器聪明" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="11" text="高级流水线：三种提高并行的思路" color={P.ink} delay={at(0)} size={30} />

      {cards.map((c, i) => {
        const x = 96 + i * 462;
        const d = at(1) + i * 10;
        return (
          <React.Fragment key={c.t}>
            <Panel x={x} y={190} w={430} h={280} delay={d} color={P.line} />
            <Solid x={x} y={190} w={430} h={46} color={c.c} text={c.t} delay={d} size={18} mono={false} />
            <div style={{ position: "absolute", left: x + 22, top: 252, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.faint, opacity: st(f, d + 2) }}>
              {c.en}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 280, width: 386, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, d + 4) }}>
              {c.d}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 408, padding: "4px 10px", border: `2px solid ${c.c}`, fontFamily: PF.cn, fontSize: 13, color: c.c, opacity: st(f, d + 6) }}>
              {c.who}
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 96, top: 510, width: 1380, fontFamily: PF.cn, fontSize: 18, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(4) + 4) }}>
        一句话区分：超标量是硬件聪明，超流水是时钟切得细，超长指令字是编译器聪明。
      </div>

      <Panel x={96} y={580} w={1380} h={230} delay={at(5)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 600, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(5) + 4) }}>
        收口 · 这一章只有一张图
      </div>
      <div style={{ position: "absolute", left: 120, top: 632, width: 1330, fontFamily: PF.cn, fontSize: 17, lineHeight: 2, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        五个阶段是列，指令是行，格子是"这一拍在干什么"。
        结构冒险看列（撞了），数据冒险看行（顺序不对），控制冒险看行首（取错了）。
      </div>
      <div style={{ position: "absolute", left: 120, top: 730, fontFamily: PF.cn, fontSize: 17, color: P.ink, opacity: st(f, at(6) + 4) }}>
        所以这一章：画对那张图，剩下的都是它的注释。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s11" />
      <Subs sceneId="s11" right={480} />
    </Paper>
  );
};
