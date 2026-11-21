import React from "react";
import { useCurrentFrame } from "remotion";
import { F, T } from "../shared/b3b/tokens";
import { Arrow, Chip, Fade, Rule, Stage, Subs, Write, p, useCues } from "../shared/b3b/ui";
import { Beat, BeatTable, Box, Head, SignalFan, Tok } from "./parts";

// ==========================================================================
// s00 · 主题页：控制器是 CPU 的指挥中心，全片主线是"开关表"
// ==========================================================================
export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s00");

  const toc = [
    { n: 1, zh: "它发什么信号", note: "mem · reg · alu" },
    { n: 2, zh: "怎么把信号写下来", note: "assign · parallel · seq" },
    { n: 3, zh: "两种造法", note: "hardwired · microprogram" },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器">
      <div style={{ position: "absolute", left: 140, top: 150 }}>
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 18,
            letterSpacing: 3.4,
            color: T.faint,
            opacity: p(f, at(0), 16),
          }}
        >
          CONTROL UNIT
        </div>
        <Write
          text="控制器"
          delay={at(1) + 2}
          dur={30}
          size={92}
          weight={600}
          spacing={6}
          style={{ marginTop: 14, textShadow: `0 0 90px ${T.green}22` }}
        />
        <Rule w={620} color={`${T.yellow}88`} h={2} delay={at(1) + 18} dur={34} style={{ marginTop: 18 }} />
      </div>

      <div style={{ position: "absolute", left: 140, top: 400 }}>
        {toc.map((t, i) => {
          const d = at(2) + i * 6;
          const v = p(f, d, 16);
          return (
            <div key={t.n} style={{ position: "absolute", left: 0, top: i * 92, opacity: v, whiteSpace: "nowrap" }}>
              <Rule w={780} color={T.line} delay={d} dur={22} style={{ position: "absolute", left: 0, top: 54 }} />
              <div style={{ display: "flex", alignItems: "baseline", gap: 18, transform: `translateX(${(1 - v) * 12}px)` }}>
                <span style={{ fontFamily: F.mono, fontSize: 17, color: T.teal, letterSpacing: 1.2 }}>0{t.n}</span>
                <span style={{ fontFamily: F.cn, fontSize: 29, color: T.ink, width: 250, letterSpacing: 0.5 }}>{t.zh}</span>
                <span style={{ fontFamily: F.mono, fontSize: 16, color: T.faint, letterSpacing: 0.6 }}>{t.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 右边：主线 —— 一部按时钟走针的开关表 */}
      <div
        style={{
          position: "absolute",
          left: 1090,
          top: 356,
          width: 700,
          height: 330,
          borderRadius: 14,
          border: `1px solid ${T.line}`,
          background: "rgba(255,255,255,0.02)",
          opacity: p(f, at(3), 22),
        }}
      />
      <Head x={1130} y={386} text="全片一条主线" color={T.yellow} delay={at(3) + 8} />
      <Box x={1130} y={470} w={120} h={54} label="译码" color={T.blue} delay={at(4)} size={20} subSize={13} />
      <Box x={1130} y={556} w={120} h={54} label="节拍" color={T.yellow} delay={at(4) + 6} size={20} subSize={13} />
      <Arrow from={[1254, 497]} to={[1318, 505]} color={`${T.blue}AA`} delay={at(4) + 12} dur={14} />
      <Arrow from={[1254, 583]} to={[1318, 575]} color={`${T.yellow}AA`} delay={at(4) + 16} dur={14} />
      <Box
        x={1322}
        y={468}
        w={186}
        h={146}
        label="开关表"
        sub="谁 × 何时 → 开什么"
        color={T.green}
        delay={at(4) + 20}
        on={1}
        size={26}
        subSize={14}
        mono={false}
      />
      <SignalFan
        x={1512}
        y={486}
        count={3}
        gap={34}
        len={48}
        color={T.green}
        delay={at(4) + 30}
        labels={["MemR", "PCout", "Add"]}
      />
      <div
        style={{
          position: "absolute",
          left: 1130,
          top: 640,
          fontFamily: F.cn,
          fontSize: 19,
          color: T.sub,
          letterSpacing: 0.4,
          opacity: p(f, at(4) + 40, 18),
        }}
      >
        输入是译码和节拍，输出是一串通断。
      </div>

      <div style={{ position: "absolute", left: 140, top: 760 }}>
        <Write text="一半是硬件，一半像程序" delay={at(5)} dur={26} size={44} weight={500} color={T.ink} />
        <Fade delay={at(5) + 24} y={10}>
          <div style={{ fontFamily: F.cn, fontSize: 21, color: T.sub, marginTop: 14, letterSpacing: 0.6 }}>
            这句话就是硬布线与微程序的分野 —— 表焊在电路里，还是存在存储器里。
          </div>
        </Fade>
      </div>

      <Chip x={1612} y={150} text="本节 · 中优先级" color={T.yellow} size={17} delay={at(0) + 10} />
      <Subs sceneId="s00" />
    </Stage>
  );
};

// ==========================================================================
// s01 · 三件事 → 三个部件
// ==========================================================================
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s01");

  const fns = [
    { zh: "译码", en: "DECODE", c: T.blue, sub: "操作码 → 要做什么" },
    { zh: "发信号", en: "SIGNAL", c: T.green, sub: "照结果打开开关" },
    { zh: "控节奏", en: "TIMING", c: T.yellow, sub: "决定先后，不能乱" },
  ];
  const parts = [
    { zh: "指令控制器", en: "INSTRUCTION", c: T.blue, sub: "取指 · 译码 · 算下一条地址" },
    { zh: "时序控制器", en: "TIMING UNIT", c: T.yellow, sub: "时钟发生器 · 倍频单元" },
    { zh: "控制信号发生器", en: "SIGNAL GEN", c: T.green, sub: "每个节拍把信号发出去" },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器">
      <Head x={140} y={170} text="控制器要干的三件事" color={T.ink2} delay={at(0)} size={19} />

      {fns.map((c, i) => {
        const x = 150 + i * 550;
        const d = at(1) + i * 8;
        return (
          <React.Fragment key={c.zh}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: 226,
                width: 500,
                height: 132,
                borderRadius: 10,
                border: `1px solid ${c.c}44`,
                background: `${c.c}0C`,
                opacity: p(f, d, 18),
                transform: `translateY(${(1 - p(f, d, 18)) * 10}px)`,
              }}
            />
            <div style={{ position: "absolute", left: x + 26, top: 250, opacity: p(f, d + 4, 16) }}>
              <div style={{ fontFamily: F.cn, fontSize: 28, color: c.c, letterSpacing: 1 }}>{c.zh}</div>
              <div style={{ fontFamily: F.cn, fontSize: 17, color: T.sub, marginTop: 8 }}>{c.sub}</div>
              <div style={{ fontFamily: F.mono, fontSize: 13, color: T.faint, letterSpacing: 2, marginTop: 6 }}>{c.en}</div>
            </div>
          </React.Fragment>
        );
      })}

      {/* 对应到硬件 */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 424,
          width: 1550,
          height: 1,
          background: `repeating-linear-gradient(90deg, ${T.line} 0 8px, transparent 8px 16px)`,
          opacity: p(f, at(4), 18),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 382,
          width: 1920,
          textAlign: "center",
          fontFamily: F.cn,
          fontSize: 17,
          color: T.faint,
          letterSpacing: 2,
          opacity: p(f, at(4) + 8, 16),
        }}
      >
        落到硬件，就是三块电路
      </div>

      {parts.map((c, i) => {
        const x = 150 + i * 550;
        const d = at(4) + 12 + i * 7;
        return (
          <React.Fragment key={c.zh}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: 462,
                width: 500,
                height: 168,
                borderRadius: 10,
                border: `1.5px solid ${c.c}55`,
                background: "rgba(255,255,255,0.02)",
                opacity: p(f, d, 20),
              }}
            />
            <div style={{ position: "absolute", left: x + 26, top: 492, opacity: p(f, d + 6, 16) }}>
              <div style={{ fontFamily: F.cn, fontSize: 26, color: T.ink, letterSpacing: 1 }}>{c.zh}</div>
              <div style={{ fontFamily: F.mono, fontSize: 13, color: `${c.c}BB`, letterSpacing: 2, marginTop: 8 }}>{c.en}</div>
              <div style={{ fontFamily: F.cn, fontSize: 17, color: T.sub, marginTop: 12 }}>{c.sub}</div>
            </div>
          </React.Fragment>
        );
      })}

      {/* 底部：CS:IP 一句话补充 */}
      <div style={{ position: "absolute", left: 150, top: 700 }}>
        <Fade delay={at(5) + 14} y={8}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span
              style={{
                padding: "4px 11px",
                borderRadius: 5,
                border: `1px solid ${T.blue}66`,
                background: `${T.blue}10`,
                fontFamily: F.mono,
                fontSize: 19,
                color: T.blue,
                whiteSpace: "nowrap",
              }}
            >
              CS:IP
            </span>
            <span style={{ fontFamily: F.cn, fontSize: 19, color: T.sub, letterSpacing: 0.4 }}>
              指令控制器靠它拿到当前指令地址，取完再把 IP 改成下一条 —— 这一步后面会拆成六拍。
            </span>
          </div>
        </Fade>
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 790,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.faint,
          letterSpacing: 0.4,
          opacity: p(f, at(6) + 10, 18),
        }}
      >
        时序控制器里的时钟发生器用石英晶振，倍频单元决定主频是总线频率的几倍。
      </div>

      <Subs sceneId="s01" />
    </Stage>
  );
};

// ==========================================================================
// s02 · 控制信号：一根线上的电平，考的三类
// ==========================================================================
export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s02");

  const rows = [
    {
      zh: "内存读写",
      en: "MEM",
      c: T.orange,
      note: "对内存或 IO 设备读写",
      sigs: ["MemR", "MemW"],
    },
    {
      zh: "寄存器选择",
      en: "REG",
      c: T.blue,
      note: "选中某个寄存器进或出",
      sigs: ["Rin", "Rout"],
    },
    {
      zh: "ALU 操作码",
      en: "ALU",
      c: T.purple,
      note: "让它做加、减、与、或",
      sigs: ["ALUop = Add"],
    },
  ];

  const wave = [
    { x: 160, w: 150, hi: true },
    { x: 310, w: 150, hi: false },
    { x: 460, w: 150, hi: true },
    { x: 610, w: 170, hi: false },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器">
      <Head x={140} y={170} text="一个开关就是一根线" color={T.ink2} delay={at(0)} size={19} />

      <Box x={150} y={240} w={240} h={84} label="控制器" sub="发信号的一方" color={T.green} delay={at(1)} size={22} on={1} mono={false} />
      <Box x={620} y={240} w={200} h={84} label="MAR" sub="被指挥的部件" color={T.blue} delay={at(1) + 8} size={24} />
      <Arrow from={[396, 282]} to={[614, 282]} color={`${T.green}AA`} delay={at(1) + 14} dur={18} />
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 250,
          fontFamily: F.mono,
          fontSize: 15,
          color: T.faint,
          letterSpacing: 1.4,
          opacity: p(f, at(1) + 16, 14),
        }}
      >
        一根线
      </div>

      {/* 方波：高电平开、低电平关 */}
      {wave.map((s, i) => {
        const d = at(1) + 24 + i * 5;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: s.x,
                top: s.hi ? 404 : 486,
                width: s.w * p(f, d, 12),
                height: 2,
                background: s.hi ? T.green : T.faint,
              }}
            />
            {i > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: s.x,
                  top: 404,
                  width: 2,
                  height: 84,
                  background: `${T.line}`,
                  opacity: p(f, d, 10),
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 112, top: 386, fontFamily: F.mono, fontSize: 18, color: T.green, opacity: p(f, at(1) + 22, 14) }}>1</div>
      <div style={{ position: "absolute", left: 112, top: 470, fontFamily: F.mono, fontSize: 18, color: T.faint, opacity: p(f, at(1) + 22, 14) }}>0</div>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 534,
          fontFamily: F.cn,
          fontSize: 19,
          color: T.sub,
          letterSpacing: 0.4,
          opacity: p(f, at(1) + 34, 16),
        }}
      >
        高电平 = 开，低电平 = 关。所谓控制，就是安排这些线什么时候变高。
      </div>

      <div style={{ position: "absolute", left: 150, top: 610 }}>
        <Fade delay={at(2)} y={8}>
          <div style={{ fontFamily: F.cn, fontSize: 24, color: T.ink, letterSpacing: 0.6 }}>会考的就三类</div>
        </Fade>
      </div>

      {rows.map((r, i) => {
        const y = 660 + i * 94;
        const d = at(3) + i * 9;
        const v = p(f, d, 16);
        return (
          <React.Fragment key={r.zh}>
            <div style={{ position: "absolute", left: 150, top: y + 72, width: 1590 * v, height: 1, background: T.line, opacity: 0.7 }} />
            <div style={{ position: "absolute", left: 150, top: y, width: 1590, height: 72, opacity: v }}>
              <div style={{ position: "absolute", left: 0, top: 16, fontFamily: F.cn, fontSize: 26, color: r.c, width: 240 }}>{r.zh}</div>
              <div style={{ position: "absolute", left: 0, top: 48, fontFamily: F.mono, fontSize: 13, color: T.faint, letterSpacing: 2 }}>
                {r.en}
              </div>
              <div style={{ position: "absolute", left: 260, top: 24, fontFamily: F.cn, fontSize: 18, color: T.sub, width: 440 }}>
                {r.note}
              </div>
              <div style={{ position: "absolute", left: 760, top: 18, display: "flex", gap: 10, alignItems: "center" }}>
                {r.sigs.map((s) => (
                  <span
                    key={s}
                    style={{
                      padding: "4px 11px",
                      borderRadius: 5,
                      border: `1px solid ${r.c}66`,
                      background: `${r.c}12`,
                      fontFamily: F.mono,
                      fontSize: 18,
                      color: r.c,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      <Subs sceneId="s02" />
    </Stage>
  );
};

// ==========================================================================
// s03 · RTL：五个符号，三种写法
// ==========================================================================
export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s03");

  const syms = [
    { a: "R1, R2, …", b: "通用寄存器" },
    { a: "PC", b: "程序计数器" },
    { a: "IR", b: "指令寄存器" },
    { a: "MAR", b: "地址寄存器" },
    { a: "MDR", b: "数据寄存器" },
    { a: "M[x]", b: "地址 x 处的内存单元" },
    { a: "←", b: "传送（不是赋值）" },
    { a: ",", b: "同一拍并行" },
    { a: "if", b: "条件执行" },
  ];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器">
      <Head x={140} y={170} text="寄存器传送语言 RTL" color={T.ink2} delay={at(0)} size={19} />

      <div style={{ position: "absolute", left: 140, top: 226 }}>
        {syms.map((s, i) => {
          const d = at(1) + i * 4;
          const v = p(f, d, 14);
          return (
            <div
              key={s.a}
              style={{
                position: "absolute",
                left: 0,
                top: i * 44,
                width: 540,
                display: "flex",
                alignItems: "center",
                gap: 18,
                opacity: v,
                transform: `translateX(${(1 - v) * 8}px)`,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 20, color: T.blue, width: 132, whiteSpace: "nowrap" }}>{s.a}</span>
              <span style={{ fontFamily: F.cn, fontSize: 17, color: T.sub, whiteSpace: "nowrap" }}>{s.b}</span>
            </div>
          );
        })}
      </div>

      {/* 卡片 A：赋值 */}
      <CodeCard
        x={720}
        y={220}
        w={470}
        title="赋值 · 左边是目的"
        lines={["R1 ← R2 + R3"]}
        note="右边算出来，送进左边"
        color={T.blue}
        delay={at(2)}
      />
      {/* 卡片 B：并行 */}
      <CodeCard
        x={1230}
        y={220}
        w={500}
        title="并行 · 逗号 = 同一拍"
        lines={["PC ← PC + 4, MAR ← PC"]}
        note="一个时钟周期内两件事"
        color={T.green}
        delay={at(3)}
      />
      {/* 卡片 C：顺序 */}
      <CodeCard
        x={720}
        y={450}
        w={470}
        title="顺序 · 一行一拍"
        lines={["MAR ← PC", "MDR ← M(MAR)", "IR ← MDR"]}
        note="三行 = 三个时钟周期"
        color={T.yellow}
        delay={at(4)}
      />
      {/* 卡片 D：访存 */}
      <CodeCard
        x={1230}
        y={450}
        w={500}
        title="访存 · 写回内存"
        lines={["MAR ← R1, MDR ← R2", "M(MAR) ← MDR"]}
        note="写：地址和数据摆好，再写下去"
        color={T.orange}
        delay={at(5)}
      />

      <div style={{ position: "absolute", left: 1230, top: 800 }}>
        <Fade delay={at(6)} y={8}>
          <div style={{ fontFamily: F.cn, fontSize: 18, color: T.sub, width: 500, lineHeight: 1.7 }}>
            读要三拍，写只要两拍：地址和数据能挤进同一拍送出去。
          </div>
        </Fade>
      </div>

      <Subs sceneId="s03" />
    </Stage>
  );
};

/** 代码卡：标题 + 一行行写出来 + 一句中文注脚 */
const CodeCard: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  lines: string[];
  note: string;
  color: string;
  delay: number;
}> = ({ x, y, w, title, lines, note, color, delay }) => {
  const f = useCurrentFrame();
  const h = 62 + lines.length * 46 + 46;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 10,
          border: `1px solid ${T.line}`,
          background: "rgba(255,255,255,0.022)",
          opacity: p(f, delay - 6, 16),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x + 24,
          top: y + 18,
          fontFamily: F.mono,
          fontSize: 15,
          letterSpacing: 1.6,
          color: `${color}CC`,
          opacity: p(f, delay, 14),
        }}
      >
        {title}
      </div>
      {lines.map((l, i) => {
        const v = p(f, delay + 6 + i * 7, 12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + 24,
              top: y + 54 + i * 46,
              fontFamily: F.mono,
              fontSize: 22,
              color: T.ink,
              whiteSpace: "nowrap",
              opacity: v,
              clipPath: `inset(-10% ${(1 - v) * 100}% -10% 0)`,
            }}
          >
            {l}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: x + 24,
          top: y + 62 + lines.length * 46,
          fontFamily: F.cn,
          fontSize: 16,
          color: T.sub,
          opacity: p(f, delay + 10 + lines.length * 7, 14),
        }}
      >
        {note}
      </div>
    </>
  );
};

// ==========================================================================
// s04 · 取指六拍：所有指令共用的一段
// ==========================================================================
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s04");

  const rows: Beat[] = [
    { beat: "C1", rtl: "MAR ← PC", sigs: ["PCout", "MARin"], note: "先把地址交出去", color: T.blue },
    { beat: "C2", rtl: "MDR ← M(MAR)", sigs: ["MemR", "MDRin"], note: "按地址把指令取回来", color: T.blue },
    { beat: "C3", rtl: "IR ← MDR", sigs: ["MDRout", "IRin"], note: "指令进 IR，准备译码", color: T.blue },
    { beat: "C4", rtl: "MUXop ← PCIncr", sigs: ["PCIncr"], note: "给 ALU 一端备好常数 1", color: T.blue },
    { beat: "C5", rtl: "T2 ← PC + 1", sigs: ["PCout", "T2in", "Add"], note: "用 ALU 算下一条地址", color: T.blue },
    { beat: "C6", rtl: "PC ← T2", sigs: ["T2out", "PCin"], note: "写回 PC，指向下一条", color: T.blue },
    { beat: "—", rtl: "指令译码", sigs: [], note: "译码器拆出操作码，不产生控制信号", color: T.faint },
  ];

  const lights = [at(2), at(3), at(4), at(5), at(6), at(7), at(7) + 45];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 取指">
      <Head x={140} y={170} text="取指：六拍，所有指令完全一样" color={T.ink2} delay={at(0)} size={19} />
      <Tok x={140} y={204} text="ADD R0, (R1)" color={T.green} delay={at(0) + 10} size={22} />
      <div
        style={{
          position: "absolute",
          left: 380,
          top: 212,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.sub,
          letterSpacing: 0.3,
          opacity: p(f, at(0) + 14, 16),
        }}
      >
        意思是 R0 加上 R1 指向的那个内存单元
      </div>

      <BeatTable x={150} y={272} w={1620} rows={rows} lights={lights} rowH={74} />

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 890,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.sub,
          letterSpacing: 0.3,
          opacity: p(f, at(8) + 6, 16),
        }}
      >
        为什么加一还要绕这一圈？因为单总线一次只能送一个数：PC 的值先当地址用，再当加数用，中间必须落一次暂存器。
      </div>

      <Subs sceneId="s04" />
    </Stage>
  );
};

// ==========================================================================
// s05 · 执行五拍：本条指令专属的那一段
// ==========================================================================
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s05");

  const rows: Beat[] = [
    { beat: "C7", rtl: "MAR ← R1", sigs: ["R1out", "MARin"], note: "R1 里是地址，先送到 MAR", color: T.orange },
    { beat: "C8", rtl: "MDR ← M(MAR)", sigs: ["MemR", "MDRin"], note: "按地址把操作数取回", color: T.orange },
    { beat: "C9", rtl: "T1 ← R0", sigs: ["R0out", "T1in"], note: "R0 先存进暂存器 T1", color: T.orange },
    { beat: "C10", rtl: "T2 ← MDR + T1", sigs: ["MDRout", "Add", "T2in"], note: "两个操作数进 ALU 相加", color: T.orange },
    { beat: "C11", rtl: "R0 ← T2", sigs: ["T2out", "R0in"], note: "结果写回 R0，指令结束", color: T.orange },
  ];

  const lights = [at(1), at(2), at(3), at(4), at(5)];

  return (
    <Stage label="408 · 计算机组成原理 · 控制器 · 执行">
      <Head x={140} y={170} text="执行 · 访存 · 写回：五拍，本条指令专属" color={T.ink2} delay={at(0)} size={19} />
      <Tok x={140} y={204} text="ADD R0, (R1)" color={T.green} delay={at(0) + 8} size={20} />
      <div
        style={{
          position: "absolute",
          left: 370,
          top: 210,
          fontFamily: F.cn,
          fontSize: 17,
          color: T.sub,
          opacity: p(f, at(0) + 12, 16),
        }}
      >
        译码器已经知道：这是加法，源操作数在内存
      </div>

      <BeatTable x={150} y={268} w={1620} rows={rows} lights={lights} rowH={82} />

      {/* 十一拍条 */}
      <div style={{ position: "absolute", left: 150, top: 738, opacity: p(f, at(6), 18) }}>
        <div style={{ fontFamily: F.mono, fontSize: 14, letterSpacing: 2, color: T.faint }}>一条指令 = 六拍取指 + 五拍执行</div>
      </div>
      {Array.from({ length: 11 }, (_, i) => {
        const exec = i >= 6;
        const v = p(f, at(6) + i * 3, 12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 150 + i * 124,
              top: 772,
              width: 112,
              height: 48,
              borderRadius: 6,
              border: `1.5px solid ${exec ? `${T.orange}AA` : `${T.blue}55`}`,
              background: exec ? `${T.orange}18` : `${T.blue}0A`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 16,
              color: exec ? T.orange : `${T.blue}CC`,
              opacity: v,
            }}
          >
            C{i + 1}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 828,
          width: 744,
          height: 1,
          background: `${T.blue}66`,
          opacity: p(f, at(6) + 24, 14),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 900,
          top: 828,
          width: 620,
          height: 1,
          background: `${T.orange}66`,
          opacity: p(f, at(6) + 24, 14),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 838,
          width: 744,
          textAlign: "center",
          fontFamily: F.cn,
          fontSize: 16,
          color: `${T.blue}CC`,
          opacity: p(f, at(6) + 26, 14),
        }}
      >
        取指 · 所有指令相同
      </div>
      <div
        style={{
          position: "absolute",
          left: 900,
          top: 838,
          width: 620,
          textAlign: "center",
          fontFamily: F.cn,
          fontSize: 16,
          color: `${T.orange}CC`,
          opacity: p(f, at(6) + 26, 14),
        }}
      >
        执行 · 本条指令专属
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          top: 890,
          fontFamily: F.cn,
          fontSize: 18,
          color: T.ink2,
          letterSpacing: 0.3,
          opacity: p(f, at(7) + 4, 16),
        }}
      >
        手写题的答案就是这张表：一行一拍，中间写 RTL，右边列信号。顺序错一拍，整题就废了。
      </div>

      <Subs sceneId="s05" />
    </Stage>
  );
};
