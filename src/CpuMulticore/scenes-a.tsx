import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF } from "../shared/px/tokens";
import { Head, Panel, Paper, Solid, Subs, Tag, Type, st, useCues } from "../shared/px/ui";
import { WhaleGirl } from "../shared/px/mascot";
import { Matrix2, PU, Quad } from "./parts";

const LABEL = "408 · 计算机组成原理 · 多处理机";

const FOUR = [
  { k: "SISD", zh: "单指令 · 单数据", c: P.cyan },
  { k: "SIMD", zh: "单指令 · 多数据", c: P.magenta },
  { k: "MISD", zh: "多指令 · 单数据", c: P.indigo },
  { k: "MIMD", zh: "多指令 · 多数据", c: P.green },
];

// ==========================================================================
// s00 · 主题：一个坐标系
// ==========================================================================
export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s00");

  return (
    <Paper label={LABEL}>
      <Solid x={96} y={150} w={128} h={34} color={P.sub} text="LOW · 了解" delay={at(0)} size={14} />

      <Type x={96} y={196} text="多处理机" size={88} weight={700} delay={at(0) + 4} cps={0.45} cursor spacing={4} lineHeight={1.02} shadowText={`6px 6px 0 ${P.line}`} />
      <div style={{ position: "absolute", left: 102, top: 306, fontFamily: PF.mono, fontSize: 17, letterSpacing: 4, color: P.sub, opacity: st(f, at(1) + 8) }}>
        MULTIPROCESSOR
      </div>
      <div style={{ position: "absolute", left: 96, top: 346, width: 560, height: 2, background: P.ink }} />

      <div style={{ position: "absolute", left: 96, top: 380, fontFamily: PF.cn, fontSize: 19, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(2) + 4) }}>
        不背四张图，只建一个坐标系：
        <br />
        横轴指令流几条，纵轴数据流几份。
      </div>

      <Quad x={236} y={468} cw={258} ch={148} cells={FOUR} delay={at(3)} reveal={4} size={26} />

      <div style={{ position: "absolute", left: 820, top: 420, width: 560, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(4)) }}>
        三个易错点
      </div>
      {[
        "SIMD / SIMT",
        "物理核 / 逻辑核",
        "并发 / 并行",
      ].map((t, i) => {
        const d = at(4) + 6 + i * 10;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 820,
              top: 454 + i * 70,
              padding: "10px 16px",
              border: `2px dashed ${P.line}`,
              fontFamily: PF.cn,
              fontSize: 19,
              color: P.ink2,
              opacity: st(f, d),
            }}
          >
            {t}
          </div>
        );
      })}

      <Type x={820} y={676} text="几条指令流，几份数据流。" size={30} weight={700} delay={at(3) + 24} cps={0.5} width={620} lineHeight={1.5} />
      <div style={{ position: "absolute", left: 822, top: 736, width: 560, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: P.sub, opacity: st(f, at(4) + 20) }}>
        这一期所有内容，都是把这四个格子里的某一个放大来看。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s00" />
      <Subs sceneId="s00" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s01 · 两条轴
// ==========================================================================
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s01");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="01" text="两条轴：指令流 与 数据流" color={P.ink} delay={at(0)} size={30} />

      <Panel x={96} y={190} w={620} h={250} delay={at(1)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 208, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.cyan, opacity: st(f, at(1) + 4) }}>
        指令流 · INSTRUCTION STREAM
      </div>
      {["ADD R1,R2", "SUB R3,R1", "LOAD R4,[A]", "JMP 200"].map((t, i) => {
        const d = at(1) + 10 + i * 8;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 120 + i * 146,
              top: 250,
              width: 134,
              height: 56,
              border: `2px solid ${P.cyan}`,
              background: P.cyanDim,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 13,
              color: P.cyan,
              opacity: st(f, d),
            }}
          >
            {t}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 120, top: 330, width: 570, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, at(1) + 44) }}>
        一条独立跑的程序，对应一条指令流 —— 判断标准是"有没有自己的程序计数器"。
      </div>

      <Panel x={756} y={190} w={620} h={250} delay={at(3)} color={P.line} />
      <div style={{ position: "absolute", left: 780, top: 208, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.amberInk, opacity: st(f, at(3) + 4) }}>
        数据流 · DATA STREAM
      </div>
      {["A[0][0]", "A[0][1]", "A[1][0]", "A[1][1]"].map((t, i) => {
        const d = at(3) + 10 + i * 8;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 780 + i * 146,
              top: 250,
              width: 134,
              height: 56,
              border: `2px solid ${P.amberInk}`,
              background: P.amberDim,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: PF.mono,
              fontSize: 13,
              color: P.amberInk,
              opacity: st(f, d),
            }}
          >
            {t}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 780, top: 330, width: 570, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, at(3) + 44) }}>
        同一句加法，算不同的两组数组，就是两份数据流 —— 数据是操作作用的对象。
      </div>

      <div style={{ position: "absolute", left: 96, top: 500, width: 1280, fontFamily: PF.cn, fontSize: 21, lineHeight: 1.9, color: P.ink, opacity: st(f, at(4) + 4) }}>
        所以判断属于哪一类，只问两句：
      </div>
      <Tag x={96} y={566} text="几条指令流？" color={P.cyan} delay={at(4) + 10} size={18} pad={14} />
      <Tag x={330} y={566} text="几份数据流？" color={P.amberInk} delay={at(4) + 16} size={18} pad={14} />

      <div style={{ position: "absolute", left: 96, top: 640, fontFamily: PF.cn, fontSize: 18, lineHeight: 1.9, color: P.ink2, width: 1280, opacity: st(f, at(5) + 4) }}>
        两个问题各有两种答案，四个组合就是 SISD、SIMD、MISD、MIMD。
        名字只是首字母拼起来，别反过来从名字猜内容。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s01" />
      <Subs sceneId="s01" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s02 · SISD
// ==========================================================================
export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s02");
  const filled = [0, 1, 2, 3].filter((i) => f >= at(3) + 8 + i * 18);

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="02" text="SISD：一格一格地算" color={P.ink} delay={at(0)} size={30} />

      <PU x={200} y={300} w={150} h={96} label="PU" color={P.cyan} delay={at(1)} />
      <div style={{ position: "absolute", left: 372, top: 320, width: 160, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.8, color: P.sub, opacity: st(f, at(1) + 10) }}>
        一次译码一条，<br />一次算一份
      </div>
      <div style={{ position: "absolute", left: 200, top: 250, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.faint, opacity: st(f, at(1) + 6) }}>
        单指令流 · 单数据流
      </div>

      <Matrix2 x={640} y={300} cell={64} delay={at(2)} filled={filled} />
      <div style={{ position: "absolute", left: 790, top: 316, fontFamily: PF.mono, fontSize: 15, color: P.sub, opacity: st(f, at(3) + 4) }}>
        + 第 {Math.min(4, Math.max(1, filled.length))} 次
      </div>

      <Panel x={96} y={480} w={620} h={210} delay={at(4)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 500, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.sub, opacity: st(f, at(4) + 4) }}>
        别被"串行"两个字骗了
      </div>
      <div style={{ position: "absolute", left: 120, top: 532, width: 574, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(4) + 6) }}>
        单核内部也在并行：流水线五段同时在干活。但同一时刻只有一条指令流在推进，
        所以它仍然是 SISD。
      </div>

      <Panel x={756} y={480} w={620} h={210} delay={at(5)} color={P.line} />
      <div style={{ position: "absolute", left: 780, top: 500, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.cyan, opacity: st(f, at(5) + 4) }}>
        基准
      </div>
      <div style={{ position: "absolute", left: 780, top: 532, width: 574, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(5) + 6) }}>
        后面三格都是拿它当参照：多加了处理单元，或者多加了数据。
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s02" />
      <Subs sceneId="s02" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s03 · SIMD（附 SIMT 对比）
// ==========================================================================
export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s03");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="03" text="SIMD：一条指令，一排数据" color={P.ink} delay={at(0)} size={30} />

      {/* 控制器 + 广播 */}
      <div style={{ position: "absolute", left: 96, top: 190, width: 760, height: 44, border: `2px solid ${P.cyan}`, background: P.cyanDim, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PF.mono, fontSize: 15, color: P.cyan, opacity: st(f, at(1)) }}>
        ADD A[i][j] + B[i][j]
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 96 + i * 190 + 74, top: 236, width: 2, height: 34, background: P.cyan, opacity: st(f, at(1) + 6 + i * 3) }} />
      ))}

      {[0, 1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <PU x={96 + i * 190} y={270} w={150} h={80} label={`PU${i}`} color={P.magenta} delay={at(1) + 10 + i * 6} instr={false} data={false} />
          <div
            style={{
              position: "absolute",
              left: 96 + i * 190,
              top: 362,
              width: 150,
              textAlign: "center",
              fontFamily: PF.mono,
              fontSize: 12,
              color: P.amberInk,
              opacity: st(f, at(2) + i * 4),
            }}
          >
            A[{i}] · B[{i}]
          </div>
        </React.Fragment>
      ))}

      <Matrix2 x={900} y={270} cell={72} delay={at(3)} filled={[0, 1, 2, 3]} />

      <div style={{ position: "absolute", left: 96, top: 420, width: 760, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(2) + 8) }}>
        四个单元执行的是同一条指令，只是各自算自己的数据 —— 并行的是数据，不是任务。
      </div>

      <div style={{ position: "absolute", left: 900, top: 470, fontFamily: PF.mono, fontSize: 15, color: P.green, opacity: st(f, at(4) + 4) }}>
        N×N：N² 次 → N 次
      </div>

      {/* SIMT 对比 */}
      <Panel x={96} y={540} w={1280} h={232} delay={at(6)} color={P.line} />
      <div style={{ position: "absolute", left: 120, top: 558, fontFamily: PF.mono, fontSize: 13, letterSpacing: 2, color: P.indigo, opacity: st(f, at(6) + 4) }}>
        SIMD 与 SIMT 的差别
      </div>
      {[
        { t: "SIMD", d: "一条指令必须同一拍、同一条路径。适合矩阵、图像、向量这类规整重复。", c: P.magenta },
        { t: "SIMT", d: "一条指令发给一组线程，允许线程走不同分支（GPU 的做法）。", c: P.indigo },
      ].map((r, i) => (
        <React.Fragment key={r.t}>
          <div style={{ position: "absolute", left: 120, top: 594 + i * 92, fontFamily: PF.mono, fontSize: 22, fontWeight: 700, color: r.c, opacity: st(f, at(6) + 8 + i * 8) }}>
            {r.t}
          </div>
          <div style={{ position: "absolute", left: 220, top: 594 + i * 92, width: 1120, fontFamily: PF.cn, fontSize: 17, lineHeight: 1.8, color: P.ink2, opacity: st(f, at(6) + 10 + i * 8) }}>
            {r.d}
          </div>
        </React.Fragment>
      ))}

      <WhaleGirl x={1546} y={592} sceneId="s03" />
      <Subs sceneId="s03" right={480} />
    </Paper>
  );
};

// ==========================================================================
// s04 · MISD 与 MIMD
// ==========================================================================
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s04");

  return (
    <Paper label={LABEL}>
      <Head x={96} y={104} no="04" text="MISD 与 MIMD：多指令的两种极端" color={P.ink} delay={at(0)} size={30} />

      {/* MISD */}
      <Panel x={96} y={180} w={620} h={470} delay={at(0) + 6} color={P.line} />
      <Solid x={96} y={180} w={620} h={44} color={P.indigo} text="MISD · 多指令 / 单数据" delay={at(0) + 6} size={16} mono={false} />
      {[0, 1, 2].map((i) => (
        <PU key={i} x={140 + i * 0} y={254 + i * 100} w={130} h={72} label={`PU${i}`} color={P.indigo} delay={at(1) + i * 6} instr data={false} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 300, top: 288 + i * 100, width: 130, height: 2, background: P.line, opacity: st(f, at(1) + 10 + i * 6) }} />
      ))}
      <div style={{ position: "absolute", left: 450, top: 340, width: 100, height: 100, border: `3px solid ${P.amberInk}`, background: P.amberDim, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: PF.mono, fontSize: 14, color: P.amberInk, opacity: st(f, at(1) + 16) }}>
        同一份数据
      </div>
      <div style={{ position: "absolute", left: 120, top: 560, width: 570, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.sub, opacity: st(f, at(2) + 4) }}>
        几条路对同一份数据做不同运算，几乎见不到。只在容错系统里用：几个结果互相校验。
      </div>

      {/* MIMD */}
      <Panel x={756} y={180} w={620} h={470} delay={at(3) + 4} color={P.line} />
      <Solid x={756} y={180} w={620} h={44} color={P.green} text="MIMD · 多指令 / 多数据" delay={at(3) + 4} size={16} mono={false} />
      {[0, 1, 2].map((i) => (
        <PU key={i} x={800 + i * 190} y={268} w={130} h={90} label={`CORE${i}`} color={P.green} delay={at(3) + 10 + i * 6} />
      ))}
      <div style={{ position: "absolute", left: 800, top: 380, width: 540, textAlign: "center", fontFamily: PF.mono, fontSize: 12, letterSpacing: 1, color: P.faint, opacity: st(f, at(4) + 4) }}>
        各自取指 · 各自算 · 各自写
      </div>
      <div style={{ position: "absolute", left: 780, top: 420, width: 570, fontFamily: PF.cn, fontSize: 16, lineHeight: 1.9, color: P.ink2, opacity: st(f, at(4) + 8) }}>
        每个单元有自己的指令流和数据流，各跑各的。
      </div>
      <div style={{ position: "absolute", left: 780, top: 500, padding: "10px 14px", border: `2px solid ${P.green}`, background: P.greenDim, fontFamily: PF.cn, fontSize: 17, color: P.green, opacity: st(f, at(5) + 4) }}>
        多核处理器 = 这一格 + 同一块芯片
      </div>

      <WhaleGirl x={1546} y={592} sceneId="s04" />
      <Subs sceneId="s04" right={480} />
    </Paper>
  );
};
