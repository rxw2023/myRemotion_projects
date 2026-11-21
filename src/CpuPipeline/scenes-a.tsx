import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF } from "../shared/px/tokens";
import { Head, Panel, Paper, Solid, Subs, Type, st, useCues } from "../shared/px/ui";
import { WhaleGirl, hopTo } from "../shared/px/mascot";
import { Bars, Formula, PipeGrid } from "./parts";

// ==========================================================================
// s00 · 主题页：一张图，三个问题
//
// 版面从这一期起改了：右侧 380px 留给鲸鱼娘，正文安全区收在 96–1460，
// 字幕条 right 改 480。后面每一场都按这个安全区排。
// ==========================================================================
export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s00");

  const toc = [
    { no: "01", zh: "五个阶段", en: "IF · ID · EX · MEM · WB" },
    { no: "02", zh: "时空图", en: "TIMING DIAGRAM" },
    { no: "03", zh: "三类冒险", en: "STRUCT / DATA / CONTROL" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Solid x={140} y={150} w={176} h={34} color={P.magenta} text="HIGH PRIORITY" delay={at(0)} size={15} />

      <Type
        x={140}
        y={196}
        text="指令流水线"
        size={90}
        weight={700}
        delay={at(0) + 4}
        cps={0.5}
        cursor
        spacing={4}
        lineHeight={1.02}
        shadowText={`6px 6px 0 ${P.line}`}
      />
      <div
        style={{
          position: "absolute",
          left: 146,
          top: 312,
          fontFamily: PF.mono,
          fontSize: 18,
          letterSpacing: 4,
          color: P.sub,
          opacity: st(f, at(1) + 8),
        }}
      >
        INSTRUCTION PIPELINE
      </div>
      <div style={{ position: "absolute", left: 140, top: 352, width: 640, height: 2, background: P.ink }} />

      {toc.map((t, i) => {
        const y = 400 + i * 96;
        const d = at(3) + i * 10;
        return (
          <React.Fragment key={t.no}>
            <Solid x={140} y={y} w={52} h={44} color={P.ink} text={t.no} delay={d} size={18} />
            <div
              style={{
                position: "absolute",
                left: 212,
                top: y + 2,
                fontFamily: PF.cn,
                fontSize: 30,
                fontWeight: 700,
                color: P.ink,
                letterSpacing: 0.5,
                opacity: st(f, d + 3),
                whiteSpace: "nowrap",
              }}
            >
              {t.zh}
            </div>
            <div
              style={{
                position: "absolute",
                left: 212,
                top: y + 46,
                fontFamily: PF.mono,
                fontSize: 13,
                letterSpacing: 2,
                color: P.faint,
                opacity: st(f, d + 5),
              }}
            >
              {t.en}
            </div>
          </React.Fragment>
        );
      })}

      {/* 五格示意：五个阶段排成一行，正好是时空图的一行 */}
      <div style={{ position: "absolute", left: 720, top: 396, opacity: st(f, at(4)) }}>
        <div style={{ fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.faint }}>
          ONE INSTRUCTION = 5 SLOTS
        </div>
        {["IF", "ID", "EX", "MEM", "WB"].map((s, i) => (
          <div
            key={s}
            style={{
              position: "absolute",
              left: i * 132,
              top: 34,
              width: 120,
              height: 64,
              border: `2px solid ${i === 4 ? P.green : P.cyan}`,
              background: i === 4 ? P.greenDim : P.cyanDim,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 20,
              color: i === 4 ? P.green : P.cyan,
              opacity: st(f, at(4) + i * 5),
            }}
          >
            {s}
          </div>
        ))}
      </div>

      <Type
        x={140}
        y={700}
        text="同一时刻，五条指令各走一格。"
        size={34}
        weight={700}
        delay={at(1) + 4}
        cps={0.55}
        cursor
        width={1000}
      />
      <div
        style={{
          position: "absolute",
          left: 143,
          top: 770,
          width: 980,
          fontFamily: PF.cn,
          fontSize: 18,
          lineHeight: 1.8,
          color: P.sub,
          opacity: st(f, at(4) + 10),
        }}
      >
        它不让一条指令跑得更快，只让单位时间里跑完的条数变多。
      </div>

      <WhaleGirl x={1546} y={592} px={10} sceneId="s00" label="鲸鱼娘 · WHALE" />
      <Subs sceneId="s00" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s01 · 五个阶段
// ==========================================================================
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s01");

  const stages = [
    { k: "IF", zh: "取指", d: "按 PC 读指令，\nPC 加 4", eg: "所有指令", empty: "必做" },
    { k: "ID", zh: "译码", d: "拆操作码，读源寄存器，\n生成控制信号", eg: "所有指令", empty: "必做" },
    { k: "EX", zh: "执行", d: "ALU 运算，\n或算地址", eg: "ADD 算加 · LW 算地址", empty: "必做" },
    { k: "MEM", zh: "访存", d: "只有 load / store\n真的碰内存", eg: "LW / SW", empty: "其余为空" },
    { k: "WB", zh: "写回", d: "结果写进\n目标寄存器", eg: "ADD / LW", empty: "不写回为空" },
  ];
  const colors = [P.cyan, P.indigo, P.magenta, P.amberInk, P.green];

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="01" text="五个阶段：一条指令走五拍" color={P.ink} delay={at(0)} size={30} />

      {stages.map((s, i) => {
        const x = 96 + i * 268;
        const d = at(1) + i * 8;
        return (
          <React.Fragment key={s.k}>
            <Panel x={x} y={196} w={252} h={364} delay={d} color={P.line} />
            <Solid x={x} y={196} w={252} h={46} color={colors[i]} text={s.k} delay={d} size={18} />
            <div style={{ position: "absolute", left: x + 18, top: 262, fontFamily: PF.cn, fontSize: 24, fontWeight: 700, color: P.ink, opacity: st(f, d + 2) }}>
              {s.zh}
            </div>
            <div style={{ position: "absolute", left: x + 18, top: 306, width: 216, fontFamily: PF.cn, fontSize: 15, lineHeight: 1.9, color: P.sub, opacity: st(f, d + 4), whiteSpace: "pre-line" }}>
              {s.d}
            </div>
            <div style={{ position: "absolute", left: x + 18, top: 414, width: 216, fontFamily: PF.mono, fontSize: 13, lineHeight: 1.7, color: colors[i], opacity: st(f, d + 5) }}>
              {s.eg}
            </div>
            <div
              style={{
                position: "absolute",
                left: x + 18,
                top: 488,
                padding: "4px 10px",
                border: `2px dashed ${s.empty === "必做" ? P.line : colors[i]}`,
                fontFamily: PF.cn,
                fontSize: 13,
                color: s.empty === "必做" ? P.faint : colors[i],
                opacity: st(f, d + 6),
              }}
            >
              {s.empty}
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 96, top: 600, width: 1380, fontFamily: PF.cn, fontSize: 19, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(6)) }}>
        空不等于不存在。五个阶段在结构上都要走一遍，只是有的格子里什么都不干 ——
        这也是后面算时间和画图时最容易漏掉的一点。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s01" />
      <Subs sceneId="s01" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s02 · 单周期 / 多周期 / 流水线
// ==========================================================================
export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s02");

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="02" text="单周期 / 多周期 / 流水线" color={P.ink} delay={at(0)} size={30} />

      <Bars
        x={96}
        y={200}
        rows={[
          {
            label: "单周期",
            cells: [
              { w: 150, text: "I1 全部", color: P.cyan },
              { w: 150, text: "I2 全部", color: P.cyan },
              { w: 150, text: "I3 全部", color: P.cyan },
            ],
          },
        ]}
        delay={at(1)}
        rowH={52}
        size={14}
      />

      <Bars
        x={96}
        y={300}
        rows={[
          {
            label: "多周期",
            cells: [
              { w: 54, text: "IF", color: P.cyan },
              { w: 54, text: "ID", color: P.indigo },
              { w: 54, text: "EX", color: P.magenta },
              { w: 54, text: "MEM", color: P.amberInk },
              { w: 54, text: "WB", color: P.green },
              { w: 54, text: "IF", color: P.cyan },
              { w: 54, text: "ID", color: P.indigo },
              { w: 54, text: "EX", color: P.magenta },
              { w: 54, text: "MEM", color: P.amberInk },
              { w: 54, text: "WB", color: P.green },
            ],
          },
        ]}
        delay={at(3)}
        rowH={52}
        size={12}
      />

      <div style={{ position: "absolute", left: 96, top: 400, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(5) - 6) }}>
        PIPELINE · 分段 + 重叠
      </div>
      <PipeGrid
        x={220}
        y={440}
        cw={72}
        ch={54}
        delay={at(5)}
        rows={[
          { label: "I1", cells: ["IF", "ID", "EX", "MEM", "WB", null, null, null] },
          { label: "I2", cells: [null, "IF", "ID", "EX", "MEM", "WB", null, null] },
          { label: "I3", cells: [null, null, "IF", "ID", "EX", "MEM", "WB", null] },
          { label: "I4", cells: [null, null, null, "IF", "ID", "EX", "MEM", "WB"] },
        ]}
      />

      <div style={{ position: "absolute", left: 900, top: 470, width: 500, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(6)) }}>
        多周期是"分段"，流水线是"分段还重叠"。<br />
        差的就是这一句，图上看是四条斜线。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s02" />
      <Subs sceneId="s02" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s03 · 时空图（她上来指）
// ==========================================================================
export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s03");
  const [mx, my] = hopTo(f, at(5), [1546, 592], [1140, 228], 4, 6);

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="03" text="时空图：一行一条指令，一列一个周期" color={P.ink} delay={at(0)} size={30} />

      <PipeGrid
        x={300}
        y={210}
        cw={84}
        ch={58}
        delay={at(0) + 6}
        rows={[
          { label: "I1", cells: ["IF", "ID", "EX", "MEM", "WB", null, null, null] },
          { label: "I2", cells: [null, "IF", "ID", "EX", "MEM", "WB", null, null] },
          { label: "I3", cells: [null, null, "IF", "ID", "EX", "MEM", "WB", null] },
          { label: "I4", cells: [null, null, null, "IF", "ID", "EX", "MEM", "WB"] },
          { label: "I5", cells: [null, null, null, null, "IF", "ID", "EX", "MEM"] },
        ]}
      />

      <Panel x={96} y={600} w={640} h={200} delay={at(5)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 618, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.cyan, opacity: st(f, at(5) + 4) }}>
        同一列
      </div>
      <div style={{ position: "absolute", left: 120, top: 646, width: 592, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        不能有两条指令抢同一个部件 —— 抢了就是结构冒险。
      </div>

      <Panel x={756} y={600} w={640} h={200} delay={at(5) + 6} color={P.line} />
      <div style={{ position: "absolute", left: 780, top: 618, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.magenta, opacity: st(f, at(5) + 10) }}>
        同一行
      </div>
      <div style={{ position: "absolute", left: 780, top: 646, width: 592, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: P.ink2, opacity: st(f, at(5) + 12) }}>
        必须按 IF 到 WB 的顺序走，不能倒过来 —— 倒了就是数据冒险。
      </div>

      <div style={{ position: "absolute", left: 96, top: 830, fontFamily: PF.cn, fontSize: 18, color: P.sub, opacity: st(f, at(6) + 4) }}>
        后面所有冒险，都是这两条规矩被破坏了。
      </div>

      <WhaleGirl x={mx} y={my} sceneId="s03" point={{ x: 1006, y: 300, delay: at(5) + 22 }} />
      <Subs sceneId="s03" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s04 · 流水段寄存器
// ==========================================================================
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s04");

  const chain: { t: string; sub?: string; c: string; w: number }[] = [
    { t: "IF", c: P.cyan, w: 110 },
    { t: "IF/ID", c: P.ink, w: 78 },
    { t: "ID", c: P.indigo, w: 110 },
    { t: "ID/EX", c: P.ink, w: 78 },
    { t: "EX", c: P.magenta, w: 110 },
    { t: "EX/MEM", c: P.ink, w: 86 },
    { t: "MEM", c: P.amberInk, w: 110 },
    { t: "MEM/WB", c: P.ink, w: 86 },
    { t: "WB", c: P.green, w: 110 },
  ];
  let acc = 0;

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="04" text="流水段寄存器：每段末尾锁一下" color={P.ink} delay={at(0)} size={30} />

      {chain.map((c, i) => {
        const x = 120 + acc;
        acc += c.w + 8;
        const isReg = c.t.indexOf("/") > 0;
        const d = at(1) + i * 5;
        return (
          <React.Fragment key={c.t}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: isReg ? 292 : 280,
                width: c.w,
                height: isReg ? 96 : 76,
                border: `2px ${isReg ? "solid" : "solid"} ${isReg ? P.ink : c.c}`,
                background: isReg ? P.paper2 : `${c.c}1A`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: PF.mono,
                fontSize: isReg ? 15 : 20,
                color: isReg ? P.ink : c.c,
                opacity: st(f, d),
              }}
            >
              {c.t}
            </div>
            {i < chain.length - 1 ? (
              <div style={{ position: "absolute", left: x + c.w, top: 330, width: 8, height: 2, background: P.line, opacity: st(f, d) }} />
            ) : null}
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 120, top: 410, fontFamily: PF.cn, fontSize: 16, color: P.sub, opacity: st(f, at(3) + 4) }}>
        时钟沿一到，所有寄存器一起把上一段的结果锁进去。
      </div>

      <Panel x={120} y={470} w={620} h={230} delay={at(2)} color={P.line} />
      <div style={{ position: "absolute", left: 144, top: 490, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.magenta, opacity: st(f, at(2) + 4) }}>
        不加寄存器会怎样
      </div>
      <div style={{ position: "absolute", left: 144, top: 520, width: 574, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(2) + 6) }}>
        组合逻辑的输出随着输入在变。下一段如果直接接上去，
        拿到的就是"还在变"的半截结果。寄存器的作用就是把它按住一拍。
      </div>

      <Panel x={790} y={470} w={640} h={230} delay={at(5)} color={P.line} />
      <div style={{ position: "absolute", left: 814, top: 490, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.cyan, opacity: st(f, at(5) + 4) }}>
        后面讲前推，就指这些寄存器
      </div>
      <div style={{ position: "absolute", left: 814, top: 520, width: 594, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        所谓"从 EX 转发"，物理上就是从 EX/MEM 这个寄存器里把值取出来，
        直接送进 ALU 的入口，不等它写回。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s04" />
      <Subs sceneId="s04" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s05 · 吞吐率
// ==========================================================================
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s05");

  return (
    <Paper label="408 · 计算机组成原理 · 指令流水线">
      <Head x={96} y={110} no="05" text="吞吐率：单位时间做完几条" color={P.ink} delay={at(0)} size={30} />

      <Formula x={96} y={210} w={620} tag="THROUGHPUT" main="TP = n / ((k + n − 1)T)" sub="n 条指令，k 段，每段 T" delay={at(5)} size={30} />

      <div style={{ position: "absolute", left: 96, top: 400, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.sub, opacity: st(f, at(1) + 4) }}>
        总时间不是 nT，也不是 kT ——
        第一条要把 k 段填满，后面每条只补一拍。
      </div>

      {/* 时间轴：k 段填充 + (n-1) 段 */}
      <div style={{ position: "absolute", left: 790, top: 220, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(3)) }}>
        k + n − 1 拍
      </div>
      <Bars
        x={790}
        y={252}
        labelW={0}
        rowH={64}
        size={15}
        delay={at(3) + 4}
        rows={[
          {
            label: "",
            cells: [
              { w: 320, text: "第一条：k 拍填满", color: P.cyan },
              { w: 96, text: "2", color: P.green },
              { w: 96, text: "3", color: P.green },
              { w: 96, text: "…", color: P.green },
              { w: 96, text: "n", color: P.green },
            ],
          },
        ]}
      />
      <div style={{ position: "absolute", left: 790, top: 350, fontFamily: PF.cn, fontSize: 16, color: P.sub, opacity: st(f, at(3) + 20) }}>
        后面每条只要 1 拍，所以总数是 k + (n − 1)。
      </div>

      <Panel x={96} y={500} w={620} h={190} delay={at(6)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 520, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.green, opacity: st(f, at(6) + 4) }}>
        极限
      </div>
      <div style={{ position: "absolute", left: 120, top: 548, fontFamily: PF.mono, fontSize: 32, color: P.green, opacity: st(f, at(6) + 6) }}>
        TP → 1 / T
      </div>
      <div style={{ position: "absolute", left: 120, top: 600, fontFamily: PF.cn, fontSize: 16, color: P.sub, opacity: st(f, at(6) + 8) }}>
        n 足够大时，每个周期出一条 —— 这是流水线的理论上限。
      </div>

      <div style={{ position: "absolute", left: 790, top: 500, width: 640, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 10) }}>
        注意 TP 衡量的是"条数 / 时间"，不是单条指令跑多快。
        流水线从不缩短单条指令的延迟，它只提高单位时间的产出。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s05" />
      <Subs sceneId="s05" right={480} />
    </Paper>
  );
};
