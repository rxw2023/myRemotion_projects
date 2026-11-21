import React from "react";
import { useCurrentFrame } from "remotion";
import { F, T } from "../shared/b3b/tokens";
import { Arrow, Chip, Fade, Rule, Stage, Subs, Table, Write, p, useCues } from "../shared/b3b/ui";
import { BitStrip, Box, Head, Lattice, SignalFan, VLine, VsRow } from "./parts";

// ==========================================================================
// s06 · 硬布线控制器：把表焊进电路
// ==========================================================================
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s06");

  const ins = [
    { label: "指令译码", sub: "IR → 操作码", c: T.blue },
    { label: "节拍", sub: "T0 · T1 · T2 · T3", c: T.yellow },
    { label: "状态反馈", sub: "ZF · CF · OF", c: T.purple },
  ];

  const feats = [
    { t: "快", en: "SPEED", d: "组合逻辑直出，延迟只有门电路", c: T.green },
    { t: "改不了", en: "FIXED", d: "加一条指令要重新布线，甚至换芯片", c: T.red },
    { t: "设计复杂", en: "COMPLEX", d: "指令越多，这片逻辑越乱", c: T.red },
    { t: "难验证", en: "HARD TO TEST", d: "时序上的隐蔽错误很难查", c: T.red },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 硬布线">
      <Head x={140} y={160} text="硬布线：表就是电路本身" color={T.ink2} delay={at(0)} size={19} />

      {ins.map((c, i) => {
        const y = 250 + i * 130;
        return (
          <React.Fragment key={c.label}>
            <Box
              x={150}
              y={y}
              w={230}
              h={84}
              label={c.label}
              sub={c.sub}
              color={c.c}
              delay={at(1) + i * 7}
              size={22}
              subSize={14}
              mono={false}
            />
            <Arrow from={[384, y + 42]} to={[414, y + 42]} color={`${c.c}99`} delay={at(1) + 12 + i * 7} dur={12} head={8} />
          </React.Fragment>
        );
      })}

      <Box
        x={420}
        y={228}
        w={340}
        h={424}
        label=""
        color={T.line}
        delay={at(1) + 20}
        on={0}
      />
      <Lattice x={424} y={232} w={332} h={416} color={T.faint} delay={at(1) + 22} n={54} />
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 240,
          width: 340,
          textAlign: "center",
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: 1.6,
          color: `${T.ink2}CC`,
          opacity: p(f, at(1) + 24, 16),
        }}
      >
        组合逻辑网络
      </div>
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 606,
          width: 340,
          textAlign: "center",
          fontFamily: F.cn,
          fontSize: 14,
          letterSpacing: 1,
          color: T.faint,
          opacity: p(f, at(1) + 28, 16),
        }}
      >
        与 · 或 · 非，连线焊死
      </div>

      <Arrow from={[764, 440]} to={[812, 440]} color={`${T.green}99`} delay={at(1) + 32} dur={14} head={9} />
      <Box x={816} y={368} w={128} h={148} label="信号" sub="一束线" color={T.green} delay={at(1) + 36} size={22} subSize={14} mono={false} />
      <SignalFan
        x={948}
        y={382}
        count={4}
        gap={34}
        len={62}
        color={T.green}
        delay={at(1) + 42}
        labels={["MemR", "PCout", "MARin", "Add"]}
      />

      <Head x={1200} y={190} text="四个特点" color={T.ink2} delay={at(2)} size={18} />
      {feats.map((c, i) => {
        const y = 246 + i * 112;
        const d = at(2) + 6 + i * 7;
        return (
          <React.Fragment key={c.t}>
            <Rule w={560} color={T.line} delay={d} dur={18} style={{ position: "absolute", left: 1200, top: y + 86 }} />
            <div style={{ position: "absolute", left: 1200, top: y, width: 560, opacity: p(f, d, 16) }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ fontFamily: F.cn, fontSize: 26, color: c.c, letterSpacing: 1 }}>{c.t}</span>
                <span style={{ fontFamily: F.mono, fontSize: 12, letterSpacing: 2, color: T.faint }}>{c.en}</span>
              </div>
              <div style={{ fontFamily: F.cn, fontSize: 17, color: T.sub, marginTop: 10, letterSpacing: 0.4 }}>{c.d}</div>
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 712,
          fontFamily: F.cn,
          fontSize: 18,
          color: T.ink2,
          letterSpacing: 0.4,
          opacity: p(f, at(4) + 6, 18),
        }}
      >
        本质上它是一个有限状态机：现态 + 输入 → 次态 + 输出。所有"智能"都固化在连线里。
      </div>

      <Subs sceneId="s06" />
    </Stage>
  );
};

// ==========================================================================
// s07 · 微程序控制器：把表存进存储器
// ==========================================================================
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s07");

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 微程序">
      <Head x={140} y={150} text="微程序：把每一拍的信号存成一个字" color={T.ink2} delay={at(0)} size={19} />

      <Box x={150} y={250} w={170} h={80} label="IR" sub="机器指令" color={T.green} delay={at(1) + 6} size={24} subSize={13} />
      <Box x={150} y={390} w={170} h={76} label="状态" sub="ZF · CF · OF" color={T.yellow} delay={at(7) + 4} size={22} subSize={13} />

      <Box
        x={400}
        y={260}
        w={270}
        h={210}
        label="地址形成部件"
        sub="操作码 → 起始地址"
        color={T.purple}
        delay={at(2) + 4}
        on={1}
        size={22}
        subSize={14}
        mono={false}
      />
      <Arrow from={[322, 288]} to={[396, 318]} color={`${T.green}88`} delay={at(2) + 10} dur={14} head={8} />
      <Arrow from={[322, 428]} to={[396, 404]} color={`${T.yellow}88`} delay={at(7) + 10} dur={14} head={8} dashed />

      <Box x={730} y={330} w={160} h={74} label="µPC" sub="微地址" color={T.blue} delay={at(3) + 8} size={22} subSize={13} />

      <Box
        x={950}
        y={260}
        w={220}
        h={210}
        label="控制存储器"
        sub="CM · 只读 · 用户不可见"
        color={T.orange}
        delay={at(2) + 12}
        size={21}
        subSize={13}
        mono={false}
      />

      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 246,
          width: 270,
          height: 238,
          borderRadius: 10,
          border: `1.5px solid ${T.purple}88`,
          background: `${T.purple}0C`,
          opacity: p(f, at(4) + 6, 18),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 216,
          width: 270,
          textAlign: "center",
          fontFamily: F.mono,
          fontSize: 15,
          letterSpacing: 1.6,
          color: `${T.purple}CC`,
          opacity: p(f, at(4) + 6, 16),
        }}
      >
        µIR 微指令寄存器
      </div>
      <div
        style={{
          position: "absolute",
          left: 1246,
          top: 268,
          width: 238,
          height: 116,
          borderRadius: 6,
          border: `1px solid ${T.green}55`,
          background: `${T.green}0E`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          opacity: p(f, at(4) + 12, 16),
        }}
      >
        <span style={{ fontFamily: F.cn, fontSize: 18, color: T.green }}>微命令字段</span>
        <span style={{ fontFamily: F.mono, fontSize: 13, color: T.faint }}>就是这一拍的信号</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 1246,
          top: 394,
          width: 238,
          height: 76,
          borderRadius: 6,
          border: `1px solid ${T.yellow}55`,
          background: `${T.yellow}0C`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          opacity: p(f, at(5) + 6, 16),
        }}
      >
        <span style={{ fontFamily: F.cn, fontSize: 18, color: T.yellow }}>下地址字段</span>
        <span style={{ fontFamily: F.mono, fontSize: 13, color: T.faint }}>下一条微指令在哪</span>
      </div>

      <SignalFan
        x={1508}
        y={300}
        count={4}
        gap={30}
        len={54}
        color={T.green}
        delay={at(4) + 26}
        labels={["MemR", "PCout", "MARin", "Add"]}
      />

      <Arrow from={[672, 340]} to={[726, 348]} color={`${T.purple}99`} delay={at(3) + 12} dur={12} head={8} />
      <Arrow from={[892, 352]} to={[946, 352]} color={`${T.orange}99`} delay={at(3) + 16} dur={12} head={8} />
      <Arrow from={[1172, 352]} to={[1226, 352]} color={`${T.purple}99`} delay={at(4) + 2} dur={12} head={8} />

      {/* 下地址回送：一条长回路 */}
      <VLine x={1365} y={484} h={132} color={`${T.yellow}88`} delay={at(6) + 4} />
      <div
        style={{
          position: "absolute",
          left: 510,
          top: 616,
          width: 855 * p(f, at(6) + 10, 24),
          height: 1.5,
          background: `${T.yellow}88`,
        }}
      />
      <Arrow from={[510, 616]} to={[510, 478]} color={`${T.yellow}AA`} delay={at(6) + 26} dur={14} head={9} />

      <div
        style={{
          position: "absolute",
          left: 560,
          top: 634,
          fontFamily: F.cn,
          fontSize: 16,
          color: `${T.yellow}BB`,
          letterSpacing: 0.4,
          opacity: p(f, at(6) + 20, 16),
        }}
      >
        下一条微指令的地址：可能来自下地址字段，也可能由状态标志判定
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 716,
          fontFamily: F.cn,
          fontSize: 18,
          color: T.ink2,
          letterSpacing: 0.4,
          opacity: p(f, at(7) + 14, 18),
        }}
      >
        注意 CM 是只读的：微程序在出厂时就烧好，程序改不了它，这也是"用户不可见"的含义。
      </div>

      <Chip x={960} y={492} text="微指令 = 微命令 + 下地址" color={T.purple} size={15} delay={at(5) + 14} />
      <Subs sceneId="s07" />
    </Stage>
  );
};

// ==========================================================================
// s08 · 四步循环 + 公共微程序
// ==========================================================================
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s08");

  const steps = [
    { n: "1", zh: "译码出起始地址", en: "OP → 入口", c: T.green },
    { n: "2", zh: "按地址取微指令", en: "CM[µPC] → µIR", c: T.orange },
    { n: "3", zh: "执行微命令", en: "信号发出去", c: T.purple },
    { n: "4", zh: "算出下一条地址", en: "下地址 + 状态", c: T.yellow },
  ];

  const slots = [
    { a: "00", t: "取指 C1", c: T.blue },
    { a: "01", t: "取指 C2", c: T.blue },
    { a: "02", t: "取指 C3", c: T.blue },
    { a: "03", t: "取指 C4", c: T.blue },
    { a: "04", t: "取指 C5", c: T.blue },
    { a: "05", t: "取指 C6", c: T.blue },
    { a: "06", t: "译码分发", c: T.yellow },
    { a: "07", t: "ADD 执行", c: T.orange },
    { a: "08", t: "SUB 执行", c: T.orange },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 微程序">
      <Head x={140} y={160} text="四步一个循环" color={T.ink2} delay={at(0)} size={19} />

      {steps.map((s, i) => {
        const y = 240 + i * 130;
        const d = at(1) + i * 7;
        return (
          <React.Fragment key={s.n}>
            <div
              style={{
                position: "absolute",
                left: 220,
                top: y,
                width: 330,
                height: 94,
                borderRadius: 9,
                border: `1.5px solid ${s.c}55`,
                background: `${s.c}0C`,
                opacity: p(f, d, 18),
              }}
            />
            <div style={{ position: "absolute", left: 244, top: y + 18, opacity: p(f, d + 4, 16) }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontFamily: F.mono, fontSize: 15, color: `${s.c}AA` }}>0{s.n}</span>
                <span style={{ fontFamily: F.cn, fontSize: 23, color: T.ink }}>{s.zh}</span>
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 14, color: T.faint, marginTop: 8 }}>{s.en}</div>
            </div>
            {i < steps.length - 1 ? (
              <Arrow from={[385, y + 98]} to={[385, y + 124]} color={`${T.line}`} delay={d + 8} dur={10} head={8} />
            ) : null}
          </React.Fragment>
        );
      })}
      {/* 回到第一步 */}
      <Arrow from={[200, 748]} to={[200, 234]} color={`${T.faint}AA`} delay={at(3) + 8} dur={22} head={10} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 470,
          fontFamily: F.mono,
          fontSize: 13,
          color: T.faint,
          letterSpacing: 2,
          transform: "rotate(-90deg)",
          opacity: p(f, at(3) + 20, 16),
        }}
      >
        LOOP
      </div>

      <Head x={1160} y={196} text="控制存储器 CM 里装了什么" color={T.ink2} delay={at(3) + 12} size={18} />
      {slots.map((s, i) => {
        const d = at(3) + 18 + i * 4;
        return (
          <React.Fragment key={s.a}>
            <div
              style={{
                position: "absolute",
                left: 1160,
                top: 238 + i * 60,
                width: 300,
                height: 52,
                borderRadius: 6,
                border: `1px solid ${s.c}44`,
                background: `${s.c}0C`,
                display: "flex",
                alignItems: "center",
                gap: 16,
                paddingLeft: 16,
                boxSizing: "border-box",
                opacity: p(f, d, 14),
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 14, color: `${s.c}99` }}>[{s.a}]</span>
              <span style={{ fontFamily: F.cn, fontSize: 17, color: s.c, letterSpacing: 0.4 }}>{s.t}</span>
            </div>
          </React.Fragment>
        );
      })}

      {[
        { y: 238, t: "公共取指微程序 · 只存一份", c: T.blue },
        { y: 598, t: "按操作码分开的执行微程序", c: T.orange },
      ].map((b) => (
        <div
          key={b.t}
          style={{
            position: "absolute",
            left: 1484,
            top: b.y,
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            opacity: p(f, at(3) + 30, 16),
          }}
        >
          <div style={{ width: 22, height: 1, background: `${b.c}AA`, marginTop: 10 }} />
          <span style={{ fontFamily: F.cn, fontSize: 15, color: `${b.c}CC`, width: 240, lineHeight: 1.6 }}>{b.t}</span>
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          left: 1160,
          top: 792,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.sub,
          letterSpacing: 0.3,
          opacity: p(f, at(6) + 8, 16),
        }}
      >
        ADD 和 SUB 只是入口不同，取指那六条谁都要走 —— 所以只存一份。
      </div>

      <div
        style={{
          position: "absolute",
          left: 220,
          top: 800,
          fontFamily: F.cn,
          fontSize: 18,
          color: T.ink2,
          letterSpacing: 0.4,
          opacity: p(f, at(6) + 16, 18),
        }}
      >
        CM 里存的不是数据，是做法。
      </div>

      <Subs sceneId="s08" />
    </Stage>
  );
};

// ==========================================================================
// s09 · 指令 / 微指令 / 微命令 三层
// ==========================================================================
export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s09");

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 三层">
      <Head x={140} y={160} text="三个层次，一条比一条小" color={T.ink2} delay={at(0)} size={19} />

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 220,
          fontFamily: F.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: T.faint,
          opacity: p(f, at(1), 14),
        }}
      >
        机器指令 · 程序员可见
      </div>
      <Box
        x={150}
        y={246}
        w={420}
        h={84}
        label="ADD R0, (R1)"
        sub="一条指令 —— 最小功能单位"
        color={T.green}
        delay={at(1) + 4}
        on={1}
        size={24}
        subSize={14}
      />
      <Arrow from={[360, 334]} to={[360, 384]} color={`${T.green}88`} delay={at(5) + 2} dur={12} head={9} />

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 392,
          fontFamily: F.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: T.faint,
          opacity: p(f, at(5) + 6, 14),
        }}
      >
        微程序 · 11 条微指令
      </div>
      {Array.from({ length: 11 }, (_, i) => {
        const v = p(f, at(5) + 10 + i * 3, 10);
        const exec = i >= 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 150 + i * 39,
              top: 418,
              width: 34,
              height: 40,
              borderRadius: 4,
              border: `1px solid ${exec ? `${T.orange}88` : `${T.blue}88`}`,
              background: exec ? `${T.orange}14` : `${T.blue}10`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 12,
              color: exec ? T.orange : `${T.blue}CC`,
              opacity: v,
            }}
          >
            {i + 1}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 470,
          fontFamily: F.cn,
          fontSize: 15,
          color: T.sub,
          opacity: p(f, at(5) + 40, 14),
        }}
      >
        一拍一条：前 6 条取指，后 5 条执行
      </div>

      <Arrow from={[190, 500]} to={[190, 540]} color={`${T.purple}88`} delay={at(5) + 46} dur={12} head={9} />

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 550,
          fontFamily: F.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: T.faint,
          opacity: p(f, at(5) + 50, 14),
        }}
      >
        微指令 · CM 里的一个字
      </div>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 574,
          width: 560,
          height: 140,
          borderRadius: 9,
          border: `1.5px solid ${T.purple}77`,
          background: `${T.purple}0C`,
          opacity: p(f, at(5) + 54, 16),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 174,
          top: 594,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.green,
          opacity: p(f, at(5) + 58, 14),
        }}
      >
        微命令字段
      </div>
      {["PCout", "MARin"].map((s, i) => (
        <span
          key={s}
          style={{
            position: "absolute",
            left: 174 + i * 104,
            top: 626,
            padding: "4px 10px",
            borderRadius: 4,
            border: `1px solid ${T.green}66`,
            background: `${T.green}12`,
            fontFamily: F.mono,
            fontSize: 16,
            color: T.green,
            opacity: p(f, at(5) + 62 + i * 4, 12),
          }}
        >
          {s}
        </span>
      ))}
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 594,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.yellow,
          opacity: p(f, at(5) + 66, 14),
        }}
      >
        下地址字段
      </div>
      <div
        style={{
          position: "absolute",
          left: 400,
          top: 626,
          fontFamily: F.mono,
          fontSize: 18,
          color: T.yellow,
          opacity: p(f, at(5) + 70, 14),
        }}
      >
        → 0x07
      </div>

      <Arrow from={[230, 714]} to={[230, 744]} color={`${T.green}88`} delay={at(5) + 74} dur={10} head={8} />
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 754,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.ink2,
          letterSpacing: 0.4,
          opacity: p(f, at(5) + 78, 16),
        }}
      >
        微命令 = 一根控制线上的电平，硬件直接执行，不能再分。
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 812,
          fontFamily: F.cn,
          fontSize: 15,
          color: T.faint,
          letterSpacing: 0.3,
          opacity: p(f, at(7) + 6, 16),
        }}
      >
        这条 ADD 的十一条微指令，对应前面讲过的 C1 到 C11。
      </div>

      <Table
        x={1000}
        y={240}
        cols={[
          { label: "", w: 180 },
          { label: "谁看得见", w: 190 },
          { label: "放在哪", w: 260 },
          { label: "谁执行", w: 160 },
        ]}
        rows={[
          { cells: ["机器指令", "程序员", "主存里的程序", "控制器"], color: T.green },
          { cells: ["微指令", "看不见", "控制存储器 CM", "控制器自己"], color: T.purple },
          { cells: ["微命令", "看不见", "一根控制线", "硬件电路"], color: T.ink2 },
        ]}
        delay={at(2)}
        stagger={12}
        rowH={78}
        size={20}
      />

      <div
        style={{
          position: "absolute",
          left: 1000,
          top: 540,
          fontFamily: F.cn,
          fontSize: 18,
          color: T.sub,
          lineHeight: 1.9,
          letterSpacing: 0.3,
          width: 780,
          opacity: p(f, at(6) + 8, 18),
        }}
      >
        从上往下是层层分解：一条指令拆成若干微指令，一条微指令拆成若干微命令。
        <br />
        从下往上是层层解释：微命令驱动硬件，微指令组织微命令，指令组织微指令。
      </div>

      <Subs sceneId="s09" />
    </Stage>
  );
};

// ==========================================================================
// s10 · 三种编码方式 + 位宽怎么算
// ==========================================================================
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s10");

  const direct = "11101000".split("");
  const directNames = ["RA", "RB", "ADD", "SUB", "BUS_A", "BUS_B", "—", "—"];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 编码">
      <Head x={140} y={160} text="微命令字段怎么排：三种编码" color={T.ink2} delay={at(0)} size={19} />

      {/* ① 直接编码 */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 216,
          fontFamily: F.cn,
          fontSize: 22,
          color: T.blue,
          opacity: p(f, at(1), 16),
        }}
      >
        ① 直接编码 · 一位一动作
      </div>
      {direct.map((b, i) => {
        const v = p(f, at(1) + 8 + i * 3, 12);
        const on = b === "1";
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: 140 + i * 60,
                top: 268,
                width: 56,
                height: 52,
                borderRadius: 5,
                border: `1.5px solid ${on ? T.blue : `${T.line}`}`,
                background: on ? `${T.blue}24` : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 22,
                color: on ? T.blue : T.faint,
                opacity: v,
              }}
            >
              {b}
            </div>
            <div
              style={{
                position: "absolute",
                left: 140 + i * 60,
                top: 328,
                width: 56,
                textAlign: "center",
                fontFamily: F.mono,
                fontSize: 12,
                color: on ? `${T.blue}CC` : T.faint,
                opacity: v,
              }}
            >
              {directNames[i]}
            </div>
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 380,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.sub,
          width: 500,
          lineHeight: 1.8,
          opacity: p(f, at(2), 16),
        }}
      >
        1 就激活，0 就不动。这条微指令同时开了 RA、RB、ADD、BUS_A 四个动作。
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 470,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.green,
          opacity: p(f, at(2) + 14, 16),
        }}
      >
        + 无译码，最快；能同时开很多个
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 512,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.red,
          width: 500,
          lineHeight: 1.7,
          opacity: p(f, at(3), 16),
        }}
      >
        − 位数随微命令数线性增长，CM 装不下
      </div>
      <Chip x={140} y={586} text="也叫水平型" color={T.blue} size={14} delay={at(1) + 20} />

      {/* ② 字段直接编码 */}
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 216,
          fontFamily: F.cn,
          fontSize: 22,
          color: T.yellow,
          opacity: p(f, at(4), 16),
        }}
      >
        ② 字段直接编码 · 分组互斥
      </div>
      <BitStrip
        x={700}
        y={268}
        cw={56}
        ch={52}
        groups={[
          { bits: "01", name: "F1", sub: "寄存器", color: T.green },
          { bits: "01", name: "F2", sub: "ALU", color: T.yellow },
          { bits: "1", name: "F3", sub: "总线", color: T.purple },
        ]}
        delay={at(4) + 8}
        stagger={4}
      />
      {[
        { g: "F1", codes: "00 空 · 01 RA · 10 RB", c: T.green },
        { g: "F2", codes: "00 空 · 01 ADD · 10 SUB", c: T.yellow },
        { g: "F3", codes: "0 空 · 1 BUS_A", c: T.purple },
      ].map((r, i) => {
        const d = at(4) + 26 + i * 6;
        return (
          <div
            key={r.g}
            style={{
              position: "absolute",
              left: 700,
              top: 400 + i * 46,
              display: "flex",
              alignItems: "center",
              gap: 16,
              opacity: p(f, d, 14),
            }}
          >
            <span style={{ fontFamily: F.mono, fontSize: 15, color: r.c, width: 32 }}>{r.g}</span>
            <span style={{ fontFamily: F.mono, fontSize: 15, color: T.ink2, whiteSpace: "nowrap" }}>{r.codes}</span>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 552,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.sub,
          width: 512,
          lineHeight: 1.8,
          opacity: p(f, at(5), 16),
        }}
      >
        组内一次只能选一个（互斥），组与组之间可以同时生效（相容）。
      </div>
      <Chip x={700} y={648} text="也叫垂直型 · 要经译码器" color={T.yellow} size={14} delay={at(5) + 12} />

      {/* ③ 位宽公式 */}
      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 216,
          fontFamily: F.cn,
          fontSize: 22,
          color: T.ink,
          opacity: p(f, at(6), 16),
        }}
      >
        ③ 一组要几位
      </div>
      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 260,
          fontFamily: F.mono,
          fontSize: 40,
          color: T.green,
          letterSpacing: 1,
          opacity: p(f, at(6) + 6, 18),
        }}
      >
        ⌈ log₂ (n + 1) ⌉
      </div>
      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 318,
          fontFamily: F.cn,
          fontSize: 15,
          color: T.faint,
          opacity: p(f, at(6) + 10, 16),
        }}
      >
        n = 这一组里互斥的微命令个数，+1 是留给"不操作"
      </div>

      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 366,
          width: 520,
          height: 132,
          borderRadius: 9,
          border: `1px solid ${T.green}44`,
          background: `${T.green}0A`,
          opacity: p(f, at(6) + 16, 16),
        }}
      />
      <div style={{ position: "absolute", left: 1254, top: 386, opacity: p(f, at(6) + 20, 16) }}>
        <div style={{ fontFamily: F.cn, fontSize: 17, color: T.ink2, lineHeight: 1.9 }}>
          一组 7 个互斥微命令：7 + 1 = 8 种状态
          <br />
          2³ = 8，所以这一组占 <span style={{ color: T.green, fontFamily: F.mono }}>3 位</span>
        </div>
      </div>

      {/* 混合编码 */}
      <div
        style={{
          position: "absolute",
          left: 1230,
          top: 528,
          width: 520,
          height: 168,
          borderRadius: 9,
          border: `1px solid ${T.purple}44`,
          background: `${T.purple}0A`,
          opacity: p(f, at(7), 18),
        }}
      />
      <div style={{ position: "absolute", left: 1254, top: 548, opacity: p(f, at(7) + 6, 16) }}>
        <div style={{ fontFamily: F.cn, fontSize: 20, color: T.purple }}>③ 混合编码</div>
        <div style={{ fontFamily: F.cn, fontSize: 16, color: T.sub, marginTop: 12, width: 470, lineHeight: 1.8 }}>
          关键位直接控制，其余分组：既保住并行度，又把长度压下来。真实机器基本都这么干。
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 724,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.faint,
          letterSpacing: 0.3,
          opacity: p(f, at(6) + 30, 16),
        }}
      >
        总位宽：直接编码 = 微命令总数；字段编码 = 各组 ⌈log₂(n+1)⌉ 之和。
      </div>

      <Subs sceneId="s10" />
    </Stage>
  );
};

// ==========================================================================
// s11 · 两种控制器的取舍 + 收口
// ==========================================================================
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s11");

  const rows: { k: string; a: string; b: string; win: 0 | 1 | null }[] = [
    { k: "速度", a: "一拍直出，最快", b: "多一次取微指令", win: 0 },
    { k: "改指令", a: "重新设计电路", b: "改 CM 里的内容", win: 1 },
    { k: "成本", a: "纯门电路，便宜", b: "多一块只读存储器", win: 0 },
    { k: "指令很多时", a: "逻辑爆炸", b: "多存几段就行", win: 1 },
    { k: "典型机器", a: "RISC", b: "CISC", win: null },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 取舍">
      <Head x={140} y={160} text="同一张表，两种放法" color={T.ink2} delay={at(0)} size={19} />

      <div
        style={{
          position: "absolute",
          left: 380,
          top: 244,
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: 2,
          color: T.green,
          opacity: p(f, at(0) + 8, 14),
        }}
      >
        HARDWIRED
      </div>
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 244,
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: 2,
          color: T.purple,
          opacity: p(f, at(0) + 10, 14),
        }}
      >
        MICROPROGRAM
      </div>

      {rows.map((r, i) => (
        <VsRow key={r.k} x={150} y={282 + i * 74} w={1620} k={r.k} a={r.a} b={r.b} win={r.win} delay={at(1) + i * 8} />
      ))}

      <div style={{ position: "absolute", left: 150, top: 654 }}>
        <Fade delay={at(4)} y={10}>
          <div style={{ fontFamily: F.cn, fontSize: 17, color: T.sub, letterSpacing: 0.4 }}>
            所以 RISC 指令少、格式规整，硬布线划算；CISC 指令又多又杂，写微程序更省事。
          </div>
        </Fade>
      </div>

      {/* 收口：两张表 */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 702,
          width: 560,
          height: 110,
          borderRadius: 10,
          border: `1.5px solid ${T.green}55`,
          background: `${T.green}0A`,
          opacity: p(f, at(5), 18),
        }}
      />
      <div style={{ position: "absolute", left: 178, top: 724, opacity: p(f, at(5) + 6, 16) }}>
        <div style={{ fontFamily: F.cn, fontSize: 22, color: T.green }}>硬布线</div>
        <div style={{ fontFamily: F.cn, fontSize: 16, color: T.sub, marginTop: 10 }}>把表焊进电路</div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 890,
          top: 702,
          width: 560,
          height: 110,
          borderRadius: 10,
          border: `1.5px solid ${T.purple}55`,
          background: `${T.purple}0A`,
          opacity: p(f, at(5) + 8, 18),
        }}
      />
      <div style={{ position: "absolute", left: 918, top: 724, opacity: p(f, at(5) + 14, 16) }}>
        <div style={{ fontFamily: F.cn, fontSize: 22, color: T.purple }}>微程序</div>
        <div style={{ fontFamily: F.cn, fontSize: 16, color: T.sub, marginTop: 10 }}>把表存进存储器</div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 730,
          top: 736,
          fontFamily: F.cn,
          fontSize: 15,
          color: T.faint,
          letterSpacing: 1,
          width: 140,
          textAlign: "center",
          opacity: p(f, at(5) + 16, 16),
        }}
      >
        同一张表
      </div>

      <div style={{ position: "absolute", left: 150, top: 842 }}>
        <Write text="区别只在表放在哪。" delay={at(6)} dur={26} size={36} weight={500} color={T.ink} />
      </div>

      <Subs sceneId="s11" />
    </Stage>
  );
};
