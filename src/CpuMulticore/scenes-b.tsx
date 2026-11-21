import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF } from "../shared/px/tokens";
import { Head, Panel, Paper, Solid, Subs, Type, st, useCues } from "../shared/px/ui";
import { WhaleGirl } from "../shared/px/mascot";
import { Bars } from "../CpuPipeline/parts";
import { Chip, Quad } from "./parts";

const LABEL = "408 · 计算机组成原理 · 多处理机";

const FOUR = [
  { k: "SISD", zh: "单指令 · 单数据", c: P.cyan },
  { k: "SIMD", zh: "单指令 · 多数据", c: P.magenta },
  { k: "MISD", zh: "多指令 · 单数据", c: P.indigo },
  { k: "MIMD", zh: "多指令 · 多数据", c: P.green },
];

// ==========================================================================
// s05 · 四格收口
// ==========================================================================
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s05");

  const notes = [
    { k: "SISD", d: "基准。单核、单流水线", c: P.cyan },
    { k: "SIMD", d: "数据并行。矩阵、图像、向量", c: P.magenta },
    { k: "MISD", d: "容错特例。几乎见不到", c: P.indigo },
    { k: "MIMD", d: "通用并行。多核就是它", c: P.green },
  ];

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="05" text="四格摆回一张表" color={P.ink} delay={at(0)} size={30} />

      <Quad x={236} y={220} cw={270} ch={168} cells={FOUR} delay={at(0) + 6} reveal={4} size={30} />

      {notes.map((n, i) => {
        const y = 220 + i * 96;
        const d = at(3) + i * 8;
        return (
          <React.Fragment key={n.k}>
            <Solid x={880} y={y} w={96} h={76} color={n.c} text={n.k} delay={d} size={15} />
            <div style={{ position: "absolute", left: 996, top: y + 18, width: 440, fontFamily: PF.cn, fontSize: 18, lineHeight: 1.6, color: P.ink2, opacity: st(f, d + 2) }}>
              {n.d}
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 96, top: 720, width: 1280, fontFamily: PF.cn, fontSize: 19, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(4) + 4) }}>
        记法不是首字母，是那两句话：先数指令流，再数数据流。名字是拼出来的，顺序反了也能拼对，但内容会错。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s05" />
      <Subs sceneId="s05" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s06 · 物理核与逻辑核
// ==========================================================================
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s06");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="06" text="多核：一块芯片里的几个核" color={P.ink} delay={at(0)} size={30} />

      <Chip x={96} y={200} w={420} h={300} cores={4} delay={at(1)} />

      <div style={{ position: "absolute", left: 96, top: 520, width: 420, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.sub, opacity: st(f, at(2) + 4) }}>
        物理核：真实存在、能独立取指执行的那一套。有自己的取指、译码、执行、寄存器和一级缓存。
      </div>
      <div style={{ position: "absolute", left: 96, top: 616, width: 420, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.magenta, opacity: st(f, at(3) + 4) }}>
        但二级、三级缓存和内存总线，通常是几个核共享的 —— 所以"每核一套完整缓存"是错的。
      </div>

      {/* 单核放大 */}
      <Panel x={580} y={200} w={860} h={470} delay={at(4)} color={P.line} />
      <div style={{ position: "absolute", left: 604, top: 218, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.cyan, opacity: st(f, at(4) + 4) }}>
        ONE CORE · 放 大
      </div>

      {[0, 1].map((i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: 620,
              top: 254 + i * 108,
              width: 780,
              height: 88,
              border: `2px solid ${P.indigo}`,
              background: P.indigoDim,
              opacity: st(f, at(4) + 8 + i * 8),
            }}
          />
          <div style={{ position: "absolute", left: 640, top: 270 + i * 108, fontFamily: PF.mono, fontSize: 16, color: P.indigo, opacity: st(f, at(4) + 10 + i * 8) }}>
            逻辑核 {i}
          </div>
          <div style={{ position: "absolute", left: 760, top: 272 + i * 108, fontFamily: PF.cn, fontSize: 14, color: P.sub, opacity: st(f, at(4) + 12 + i * 8) }}>
            PC · 通用寄存器 · 中断状态
          </div>
        </React.Fragment>
      ))}

      <div
        style={{
          position: "absolute",
          left: 620,
          top: 480,
          width: 780,
          height: 160,
          border: `2px dashed ${P.magenta}`,
          background: P.magentaDim,
          opacity: st(f, at(5) + 8),
        }}
      />
      <div style={{ position: "absolute", left: 640, top: 498, fontFamily: PF.mono, fontSize: 14, letterSpacing: 1, color: P.magenta, opacity: st(f, at(5) + 10) }}>
        共享 · 真正干活的资源
      </div>
      <div style={{ position: "absolute", left: 640, top: 528, width: 740, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 12) }}>
        执行单元 · 访存单元 · 物理寄存器堆 · 一级缓存 · 访存带宽
      </div>
      <div style={{ position: "absolute", left: 640, top: 600, fontFamily: PF.cn, fontSize: 15, color: P.sub, opacity: st(f, at(5) + 16) }}>
        所以两个逻辑核不是两个核，只是两套线程状态挂在同一套资源上。
      </div>

      <div style={{ position: "absolute", left: 96, top: 700, fontFamily: PF.mono, fontSize: 16, color: P.green, opacity: st(f, at(6) + 4) }}>
        4 物理核 × 2 路超线程 = 操作系统看到 8 个逻辑核
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s06" />
      <Subs sceneId="s06" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s07 · 超线程 与 并发/并行
// ==========================================================================
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s07");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="07" text="超线程：复制状态，共享资源" color={P.ink} delay={at(0)} size={30} />

      <Panel x={96} y={180} w={620} h={330} delay={at(1)} color={P.line} />
      <Solid x={96} y={180} w={620} h={42} color={P.indigo} text="复制 · 每个线程一份" delay={at(1)} size={15} mono={false} />
      {["程序计数器 PC", "通用寄存器 · 标志寄存器", "中断与异常状态"].map((t, i) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: 120,
            top: 240 + i * 62,
            padding: "8px 14px",
            border: `2px solid ${P.indigo}44`,
            background: P.indigoDim,
            fontFamily: PF.cn,
            fontSize: 17,
            color: P.indigo,
            opacity: st(f, at(1) + 8 + i * 8),
          }}
        >
          {t}
        </div>
      ))}
      <div style={{ position: "absolute", left: 120, top: 440, width: 570, fontFamily: PF.cn, fontSize: 14, color: P.sub, opacity: st(f, at(1) + 34) }}>
        这些是"我是谁、我走到哪了"，必须各有一份。
      </div>

      <Panel x={756} y={180} w={620} h={330} delay={at(2)} color={P.line} />
      <Solid x={756} y={180} w={620} h={42} color={P.magenta} text="共享 · 真正干活的资源" delay={at(2)} size={15} mono={false} />
      {["执行单元 · 整数 / 浮点", "Load / Store 单元", "物理寄存器堆 · 缓存 · 带宽"].map((t, i) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: 780,
            top: 240 + i * 62,
            padding: "8px 14px",
            border: `2px dashed ${P.magenta}66`,
            fontFamily: PF.cn,
            fontSize: 17,
            color: P.magenta,
            opacity: st(f, at(2) + 8 + i * 8),
          }}
        >
          {t}
        </div>
      ))}
      <div style={{ position: "absolute", left: 780, top: 440, width: 570, fontFamily: PF.cn, fontSize: 14, color: P.sub, opacity: st(f, at(2) + 34) }}>
        一套资源两个人抢 —— 所以不是核心翻倍。
      </div>

      <Type x={96} y={512} text="复制必要的状态，共享主要的执行资源。" size={28} weight={700} delay={at(3)} cps={0.5} width={1280} lineHeight={1.5} />

      {/* 并发 vs 并行 */}
      <div style={{ position: "absolute", left: 96, top: 580, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(5) + 4) }}>
        同一段时间里，两个线程在干什么
      </div>
      <div style={{ position: "absolute", left: 96, top: 608, fontFamily: PF.cn, fontSize: 15, color: P.cyan, opacity: st(f, at(5) + 6) }}>
        并发 · 一个核交替
      </div>
      <Bars
        x={96}
        y={634}
        labelW={0}
        rowH={44}
        size={12}
        delay={at(5) + 8}
        rows={[
          {
            label: "",
            cells: [
              { w: 96, text: "T1", color: P.cyan },
              { w: 96, text: "T2", color: P.magenta },
              { w: 96, text: "T1", color: P.cyan },
              { w: 96, text: "T2", color: P.magenta },
              { w: 96, text: "T1", color: P.cyan },
              { w: 96, text: "T2", color: P.magenta },
            ],
          },
        ]}
      />
      <div style={{ position: "absolute", left: 96, top: 700, fontFamily: PF.cn, fontSize: 15, color: P.green, opacity: st(f, at(5) + 20) }}>
        并行 · 两个核同时
      </div>
      <Bars
        x={96}
        y={726}
        labelW={0}
        rowH={40}
        size={12}
        delay={at(6) + 4}
        rows={[
          { label: "", cells: [{ w: 576, text: "T1 ─────────────────", color: P.cyan }] },
          { label: "", cells: [{ w: 576, text: "T2 ─────────────────", color: P.magenta }] },
        ]}
      />

      <div style={{ position: "absolute", left: 760, top: 620, width: 616, fontFamily: PF.cn, fontSize: 16, lineHeight: 2, color: P.ink2, opacity: st(f, at(4) + 8) }}>
        一个线程卡在缓存未命中、分支预测失败时，另一个线程正好把这些空档填上 ——
        超线程提升的是利用率，不是执行资源。
      </div>
      <div style={{ position: "absolute", left: 760, top: 730, fontFamily: PF.cn, fontSize: 15, color: P.sub, opacity: st(f, at(6) + 8) }}>
        单核也能并发；真正的并行要靠多个物理核。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s07" />
      <Subs sceneId="s07" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s08 · 共享内存多处理机
// ==========================================================================
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s08");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="08" text="共享内存：靠同一块内存通信" color={P.ink} delay={at(0)} size={30} />

      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 230 + i * 130,
              width: 150,
              height: 84,
              border: `2px solid ${P.cyan}`,
              background: P.cyanDim,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 15,
              color: P.cyan,
              opacity: st(f, at(1) + i * 6),
            }}
          >
            CPU {i}
          </div>
          <div style={{ position: "absolute", left: 290, top: 270 + i * 130, width: 130, height: 2, background: P.line, opacity: st(f, at(1) + 6 + i * 6) }} />
        </React.Fragment>
      ))}

      <div
        style={{
          position: "absolute",
          left: 420,
          top: 230,
          width: 90,
          height: 370,
          border: `2px solid ${P.ink}`,
          background: P.paper2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: PF.cn,
          fontSize: 15,
          color: P.ink,
          opacity: st(f, at(1) + 12),
        }}
      >
        互连
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 510, top: 270 + i * 130, width: 120, height: 2, background: P.line, opacity: st(f, at(1) + 16 + i * 5) }} />
      ))}

      <div
        style={{
          position: "absolute",
          left: 630,
          top: 230,
          width: 300,
          height: 370,
          border: `2px solid ${P.amberInk}`,
          background: P.amberDim,
          opacity: st(f, at(1) + 20),
        }}
      >
        <span style={{ position: "absolute", left: 16, top: 12, fontFamily: PF.cn, fontSize: 16, color: P.amberInk }}>共享物理内存</span>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 16,
              top: 50 + i * 44,
              width: 268,
              height: 34,
              border: `2px solid ${P.amberInk}55`,
              background: "#FFFFFF",
              opacity: st(f, at(1) + 24 + i * 4),
            }}
          />
        ))}
      </div>
      <div style={{ position: "absolute", left: 630, top: 610, width: 300, textAlign: "center", fontFamily: PF.mono, fontSize: 12, color: P.faint, opacity: st(f, at(2) + 4) }}>
        一个指针就能传过去
      </div>

      <Panel x={980} y={230} w={480} h={370} delay={at(4)} color={P.line} />
      <div style={{ position: "absolute", left: 1004, top: 250, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.magenta, opacity: st(f, at(4) + 4) }}>
        代价 · 瓶颈在哪
      </div>
      <div style={{ position: "absolute", left: 1004, top: 282, width: 432, fontFamily: PF.cn, fontSize: 16, lineHeight: 2, color: P.ink2, opacity: st(f, at(4) + 6) }}>
        互连网络：总线或交叉开关。带宽不够，所有核一起堵在内存门口。
        <br /><br />
        核越多，抢内存越厉害 —— 这就是多核扩展性的天花板。
      </div>

      <div style={{ position: "absolute", left: 96, top: 700, width: 1360, fontFamily: PF.cn, fontSize: 19, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 4) }}>
        所以关键不在"共享"，在于互连能撑住多少共享。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s08" />
      <Subs sceneId="s08" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s09 · 三个易错点 + 收口
// ==========================================================================
export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s09");

  const items = [
    { n: "01", t: "SIMD / SIMT", c: P.magenta, a: "同一拍必须同一条指令", b: "线程可以走不同分支" },
    { n: "02", t: "物理核 / 逻辑核", c: P.indigo, a: "真实存在的那一套资源", b: "只是多了一套线程状态" },
    { n: "03", t: "并发 / 并行", c: P.green, a: "交替推进，一个核也能做到", b: "同一时刻真跑，要多核" },
  ];

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="09" text="三个易错点" color={P.ink} delay={at(0)} size={30} />

      {items.map((it, i) => {
        const x = 96 + i * 444;
        const d = at(1) + i * 12;
        return (
          <React.Fragment key={it.n}>
            <Panel x={x} y={180} w={410} h={380} delay={d} color={P.line} />
            <Solid x={x} y={180} w={64} h={40} color={it.c} text={it.n} delay={d} size={15} />
            <div style={{ position: "absolute", left: x + 82, top: 188, fontFamily: PF.cn, fontSize: 20, fontWeight: 700, color: P.ink, opacity: st(f, d + 2) }}>
              {it.t}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 250, fontFamily: PF.cn, fontSize: 15, lineHeight: 1.8, color: P.sub, opacity: st(f, d + 6) }}>
              前者
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 276, width: 366, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: P.ink2, opacity: st(f, d + 8) }}>
              {it.a}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 366, fontFamily: PF.cn, fontSize: 15, lineHeight: 1.8, color: P.sub, opacity: st(f, d + 12) }}>
              后者
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 392, width: 366, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: it.c, opacity: st(f, d + 14) }}>
              {it.b}
            </div>
            <div style={{ position: "absolute", left: x + 22, top: 480, width: 366, height: 0, borderTop: `2px dashed ${P.line}`, opacity: st(f, d + 16) }} />
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: 96, top: 600, fontFamily: PF.cn, fontSize: 19, lineHeight: 1.9, color: P.ink2, width: 1360, opacity: st(f, at(4) + 4) }}>
        判断一个架构属于哪一类，还是回到那两句：几条指令流，几份数据流。
        名字只是这两个数字拼出来的缩写。
      </div>

      <Type x={96} y={700} text="下一期：缓存一致性。" size={32} weight={700} delay={at(5)} cps={0.55} cursor />
      <div style={{ position: "absolute", left: 98, top: 760, fontFamily: PF.cn, fontSize: 16, color: P.sub, opacity: st(f, at(5) + 24) }}>
        多个核各有一份缓存，同一块内存被改了，别人怎么知道 —— 那才是多核真正难的地方。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s09" />
      <Subs sceneId="s09" right={480} />
    </Paper>
  );
};
