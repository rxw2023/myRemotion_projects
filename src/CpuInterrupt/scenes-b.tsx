import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF, dither } from "../shared/px/tokens";
import { BitRow, Head, Panel, Paper, Pulse, Solid, Subs, Tag, Track, Type, st, useCues } from "../shared/px/ui";

// ==========================================================================
// s06 · 软件半场：ISR 里那四条
// ==========================================================================
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s06");

  const steps = [
    { n: "S1", t: "保存现场", d: "push R1, R2 …", s: "通用寄存器，硬件不管", on: at(1), c: P.green },
    { n: "S2", t: "处理事件", d: "读设备 · 清标志", s: "真正干活的地方", on: at(3), c: P.green },
    { n: "S3", t: "恢复现场", d: "pop R2, R1", s: "把寄存器弹回去", on: at(4), c: P.green },
    { n: "S4", t: "中断返回", d: "IRET", s: "恢复 CS、IP、PSW", on: at(5), c: P.magenta },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="06" text="软件半场：中断服务程序里" color={P.ink} delay={at(0)} size={30} />

      {steps.map((s, i) => {
        const y = 210 + i * 158;
        const on = st(f, s.on);
        return (
          <React.Fragment key={s.n}>
            <Panel x={140} y={y} w={520} h={132} delay={s.on} color={on ? `${s.c}88` : P.line} />
            <Solid x={140} y={y} w={58} h={40} color={on ? s.c : P.line} text={s.n} delay={s.on} size={17} />
            <div
              style={{
                position: "absolute",
                left: 214,
                top: y + 14,
                fontFamily: PF.cn,
                fontSize: 24,
                fontWeight: 700,
                color: on ? P.ink : P.faint,
                opacity: on,
              }}
            >
              {s.t}
            </div>
            <div
              style={{
                position: "absolute",
                left: 214,
                top: y + 52,
                fontFamily: PF.mono,
                fontSize: 17,
                color: on ? s.c : P.faint,
                opacity: on,
              }}
            >
              {s.d}
            </div>
            <div
              style={{
                position: "absolute",
                left: 214,
                top: y + 88,
                fontFamily: PF.cn,
                fontSize: 15,
                color: P.sub,
                opacity: on,
              }}
            >
              {s.s}
            </div>
            {i < 3 ? (
              <div style={{ position: "absolute", left: 398, top: y + 132, width: 0, height: 26, borderLeft: `2px dashed ${on ? s.c : P.line}`, opacity: on }} />
            ) : null}
          </React.Fragment>
        );
      })}

      {/* 栈：断点在下，现场在上面 */}
      <div
        style={{
          position: "absolute",
          left: 740,
          top: 190,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(1)),
        }}
      >
        STACK · 压栈顺序
      </div>
      {[
        { t: "R1", c: P.green, d: at(1) + 6, tag: "现场" },
        { t: "R2", c: P.green, d: at(1) + 12, tag: "" },
        { t: "…", c: P.line, d: at(1) + 18, tag: "" },
        { t: "CS", c: P.cyan, d: at(2) + 6, tag: "断点" },
        { t: "IP", c: P.cyan, d: at(2) + 12, tag: "" },
      ].map((c, i) => {
        const on = st(f, c.d);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 740,
              top: 220 + i * 72,
              width: 360,
              height: 64,
              border: `2px solid ${on ? (c.c === P.line ? P.line : c.c) : P.line2}`,
              background: on && c.c !== P.line ? `${c.c}10` : undefined,
              ...(on && c.c !== P.line ? {} : dither("rgba(18,32,43,0.06)", 4)),
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 18px",
              boxSizing: "border-box",
              fontFamily: PF.mono,
              fontSize: 20,
              color: on ? (c.c === P.line ? P.faint : c.c) : P.faint,
            }}
          >
            <span>{c.t}</span>
            {c.tag ? (
              <span style={{ fontFamily: PF.cn, fontSize: 14, color: c.c, opacity: 0.85 }}>{c.tag}</span>
            ) : null}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 1120,
          top: 226,
          width: 6,
          height: 200,
          background: P.green,
          opacity: st(f, at(1) + 8),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1136,
          top: 290,
          fontFamily: PF.cn,
          fontSize: 15,
          color: P.green,
          opacity: st(f, at(1) + 8),
          whiteSpace: "nowrap",
        }}
      >
        软件存
      </div>
      <div
        style={{
          position: "absolute",
          left: 1120,
          top: 436,
          width: 6,
          height: 128,
          background: P.cyan,
          opacity: st(f, at(2) + 8),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 1136,
          top: 484,
          fontFamily: PF.cn,
          fontSize: 15,
          color: P.cyan,
          opacity: st(f, at(2) + 8),
          whiteSpace: "nowrap",
        }}
      >
        硬件存
      </div>

      <div
        style={{
          position: "absolute",
          left: 1280,
          top: 230,
          width: 500,
          fontFamily: PF.cn,
          fontSize: 18,
          lineHeight: 1.9,
          color: P.sub,
          opacity: st(f, at(2) + 14),
        }}
      >
        硬件只保了断点。
        寄存器里那些算到一半的中间结果，它一概不管 —— 所以现场必须由软件自己存。
      </div>

      <Type
        x={1280}
        y={470}
        text="硬件存断点，软件存现场。"
        size={30}
        weight={700}
        delay={at(6)}
        cps={0.5}
        width={480}
        lineHeight={1.5}
        shadowText={`3px 3px 0 ${P.line}`}
      />
      <Panel x={1280} y={600} w={500} h={180} delay={at(7) + 4} color={P.line} />
      {[
        { k: "断点", v: "栈底两条：CS、IP", c: P.cyan, y: 626 },
        { k: "现场", v: "栈顶若干条：R1 … Rn", c: P.green, y: 694 },
      ].map((r) => (
        <React.Fragment key={r.k}>
          <div
            style={{
              position: "absolute",
              left: 1302,
              top: r.y,
              width: 60,
              fontFamily: PF.cn,
              fontSize: 18,
              fontWeight: 700,
              color: r.c,
              opacity: st(f, at(7) + 6),
            }}
          >
            {r.k}
          </div>
          <div
            style={{
              position: "absolute",
              left: 1372,
              top: r.y,
              fontFamily: PF.mono,
              fontSize: 16,
              color: P.ink2,
              opacity: st(f, at(7) + 8),
            }}
          >
            {r.v}
          </div>
        </React.Fragment>
      ))}
      <div
        style={{
          position: "absolute",
          left: 1302,
          top: 748,
          fontFamily: PF.cn,
          fontSize: 15,
          color: P.sub,
          opacity: st(f, at(7) + 12),
        }}
      >
        一混，整道题就跟着错。
      </div>

      <Subs sceneId="s06" />
    </Paper>
  );
};

// ==========================================================================
// s07 · 断点 vs 现场
// ==========================================================================
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s07");

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="07" text="断点 vs 现场：别混这两个词" color={P.ink} delay={at(0)} size={30} />

      {/* 左：包含关系 */}
      <Panel x={140} y={214} w={720} h={430} delay={at(0) + 6} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 236,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.green,
          opacity: st(f, at(1) + 4),
        }}
      >
        现场（广义 · 上下文）
      </div>
      <Panel x={190} y={272} w={620} h={180} delay={at(1) + 8} color={P.cyan} fill="#FFFFFF" />
      <div
        style={{
          position: "absolute",
          left: 214,
          top: 292,
          fontFamily: PF.cn,
          fontSize: 24,
          fontWeight: 700,
          color: P.cyan,
          opacity: st(f, at(1) + 10),
        }}
      >
        断点
      </div>
      <div
        style={{
          position: "absolute",
          left: 214,
          top: 336,
          fontFamily: PF.mono,
          fontSize: 19,
          color: P.ink2,
          opacity: st(f, at(1) + 12),
        }}
      >
        PC（CS:IP）· PSW
      </div>
      <div
        style={{
          position: "absolute",
          left: 214,
          top: 372,
          fontFamily: PF.cn,
          fontSize: 16,
          color: P.sub,
          opacity: st(f, at(1) + 14),
        }}
      >
        回答：从哪继续
      </div>

      <div
        style={{
          position: "absolute",
          left: 214,
          top: 490,
          fontFamily: PF.cn,
          fontSize: 22,
          fontWeight: 700,
          color: P.green,
          opacity: st(f, at(2) + 4),
        }}
      >
        通用寄存器
      </div>
      <div
        style={{
          position: "absolute",
          left: 214,
          top: 528,
          fontFamily: PF.cn,
          fontSize: 16,
          color: P.sub,
          opacity: st(f, at(2) + 6),
        }}
      >
        回答：接着算的时候，手里得有什么
      </div>
      <div
        style={{
          position: "absolute",
          left: 214,
          top: 566,
          fontFamily: PF.mono,
          fontSize: 17,
          color: P.sub,
          opacity: st(f, at(3) + 4),
        }}
      >
        教材：断点 ⊂ 现场；考题：常把现场只指通用寄存器
      </div>

      {/* 右：三问 */}
      <Head x={940} y={214} text="本质就三问" color={P.ink} delay={at(4)} size={24} />
      {[
        { k: "谁保存", a: "硬件（隐指令）", b: "软件（ISR 开头）" },
        { k: "存在哪", a: "栈，CS 与 IP", b: "栈，通用寄存器" },
        { k: "谁恢复", a: "IRET（硬件执行）", b: "ISR 里的 pop" },
      ].map((r, i) => {
        const y = 272 + i * 124;
        const d = at(4) + 6 + i * 10;
        return (
          <React.Fragment key={r.k}>
            <Panel x={940} y={y} w={800} h={112} delay={d} color={P.line} />
            <div
              style={{
                position: "absolute",
                left: 962,
                top: y + 12,
                fontFamily: PF.mono,
                fontSize: 14,
                letterSpacing: 1.6,
                color: P.faint,
                opacity: st(f, d + 2),
              }}
            >
              {r.k}
            </div>
            <div
              style={{
                position: "absolute",
                left: 962,
                top: y + 42,
                fontFamily: PF.cn,
                fontSize: 19,
                color: P.cyan,
                opacity: st(f, d + 4),
              }}
            >
              <span style={{ fontFamily: PF.mono, fontSize: 14, color: P.faint, marginRight: 8 }}>断点</span>
              {r.a}
            </div>
            <div
              style={{
                position: "absolute",
                left: 962,
                top: y + 78,
                fontFamily: PF.cn,
                fontSize: 19,
                color: P.green,
                opacity: st(f, d + 6),
              }}
            >
              <span style={{ fontFamily: PF.mono, fontSize: 14, color: P.faint, marginRight: 8 }}>现场</span>
              {r.b}
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 940,
          top: 640,
          width: 800,
          padding: "18px 20px",
          boxSizing: "border-box",
          border: `2px solid ${P.magenta}`,
          background: P.magentaDim,
          fontFamily: PF.cn,
          fontSize: 18,
          lineHeight: 1.8,
          color: P.ink2,
          opacity: st(f, at(5) + 4),
        }}
      >
        答题时按题目给的定义走，别拿教材去纠正题干。
        题干说"保存现场"时，先看它保的是 PC 还是通用寄存器。
      </div>

      <Subs sceneId="s07" />
    </Paper>
  );
};

// ==========================================================================
// s08 · 优先级
// ==========================================================================
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s08");

  const src = [
    { n: "A", p: "1", w: 460, c: P.magenta },
    { n: "B", p: "2", w: 360, c: P.cyan },
    { n: "C", p: "3", w: 280, c: P.indigo },
    { n: "D", p: "4", w: 200, c: P.faint },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="08" text="优先级：谁先被响应" color={P.ink} delay={at(0)} size={30} />

      {src.map((s, i) => {
        const y = 230 + i * 104;
        const d = at(1) + i * 8;
        return (
          <React.Fragment key={s.n}>
            <Solid x={140} y={y} w={56} h={56} color={s.c} text={s.n} delay={d} size={22} />
            <div
              style={{
                position: "absolute",
                left: 140,
                top: y + 64,
                width: 56,
                textAlign: "center",
                fontFamily: PF.mono,
                fontSize: 13,
                color: P.faint,
                opacity: st(f, d + 2),
              }}
            >
              P{s.p}
            </div>
            <div
              style={{
                position: "absolute",
                left: 220,
                top: y + 8,
                width: s.w,
                height: 40,
                background: `${s.c}22`,
                border: `2px solid ${s.c}`,
                opacity: st(f, d + 4),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 232,
                top: y + 16,
                fontFamily: PF.mono,
                fontSize: 16,
                color: s.c === P.faint ? P.sub : s.c,
                letterSpacing: 1,
                opacity: st(f, d + 6),
              }}
            >
              优先级 {s.p}
            </div>
          </React.Fragment>
        );
      })}

      {/* 排队器 */}
      <Panel x={800} y={300} w={320} h={260} delay={at(3)} color={P.ink} />
      <div
        style={{
          position: "absolute",
          left: 800,
          top: 300,
          width: 320,
          height: 44,
          background: P.ink,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: PF.cn,
          fontSize: 19,
          color: "#FFFFFF",
          opacity: st(f, at(3)),
        }}
      >
        排队器 / 优先级编码
      </div>
      <div
        style={{
          position: "absolute",
          left: 828,
          top: 366,
          width: 264,
          fontFamily: PF.cn,
          fontSize: 17,
          lineHeight: 1.9,
          color: P.sub,
          opacity: st(f, at(3) + 6),
        }}
      >
        同时到达时，硬件挑出优先级最高的那个。
      </div>
      <div
        style={{
          position: "absolute",
          left: 828,
          top: 470,
          fontFamily: PF.mono,
          fontSize: 22,
          color: P.magenta,
          opacity: st(f, at(3) + 12),
        }}
      >
        → 先响应 A
      </div>

      {/* 两个作用 */}
      {[
        { t: "同时到达", s: "决定先响应谁", c: P.magenta, y: 240 },
        { t: "发生嵌套", s: "决定谁能打断谁", c: P.green, y: 430 },
      ].map((c, i) => {
        const d = at(2) + i * 10;
        return (
          <React.Fragment key={c.t}>
            <Panel x={1200} y={c.y} w={560} h={150} delay={d} color={P.line} />
            <Solid x={1200} y={c.y} w={8} h={150} color={c.c} delay={d} />
            <div
              style={{
                position: "absolute",
                left: 1240,
                top: c.y + 26,
                fontFamily: PF.cn,
                fontSize: 24,
                fontWeight: 700,
                color: P.ink,
                opacity: st(f, d + 2),
              }}
            >
              {c.t}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1240,
                top: c.y + 74,
                fontFamily: PF.cn,
                fontSize: 18,
                color: P.sub,
                opacity: st(f, d + 4),
              }}
            >
              {c.s}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1240,
                top: c.y + 108,
                fontFamily: PF.mono,
                fontSize: 14,
                letterSpacing: 1.4,
                color: c.c,
                opacity: st(f, d + 6),
              }}
            >
              {i === 0 ? "ARRIVAL ORDER" : "NESTING ORDER"}
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 1200,
          top: 620,
          width: 560,
          padding: "16px 18px",
          boxSizing: "border-box",
          border: `2px dashed ${P.line}`,
          fontFamily: PF.cn,
          fontSize: 17,
          lineHeight: 1.8,
          color: P.ink2,
          opacity: st(f, at(4) + 4),
        }}
      >
        优先级是给中断源排的，不是给中断服务程序排的。
        同级之间不能互相打断 —— 嵌套题常拿这条当判定条件。
      </div>

      <Subs sceneId="s08" />
    </Paper>
  );
};

// ==========================================================================
// s09 · 单重 vs 多重
// ==========================================================================
export const S09: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s09");

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="09" text="单级与多重：时间线长不长出嵌套" color={P.ink} delay={at(0)} size={30} />

      {/* 单级 */}
      <Panel x={140} y={180} w={1640} h={240} delay={at(0) + 6} color={P.line} />
      <Solid x={168} y={204} w={180} h={40} color={P.cyan} text="单级中断" delay={at(0) + 8} size={18} mono={false} />
      <Track
        x={168}
        y={264}
        w={1400}
        h={72}
        delay={at(1) + 4}
        size={19}
        segs={[
          { f: 0.3, label: "主程序", color: P.cyan },
          { f: 0.44, label: "ISR（IF = 0，全程不响应）", color: P.cyan, kind: "isr" },
          { f: 0.26, label: "主程序", color: P.cyan },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 352,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.sub,
          opacity: st(f, at(1) + 16),
        }}
      >
        进门关中断，一直干到 IRET 才开 —— 时间线是平的。
      </div>

      {/* 多重：轨道按栈的方向排，A 在最上 */}
      <Panel x={140} y={470} w={1640} h={430} delay={at(2) + 4} color={P.line} />
      <Solid x={168} y={494} w={180} h={40} color={P.green} text="多重中断" delay={at(2) + 6} size={18} mono={false} />
      <div
        style={{
          position: "absolute",
          left: 372,
          top: 504,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 1.4,
          color: P.faint,
          opacity: st(f, at(2) + 10),
        }}
      >
        IF = 1 + 屏蔽字
      </div>

      {/* 层 2：A（高级） */}
      <Track
        x={168}
        y={520}
        w={1400}
        h={56}
        offset={0.42}
        delay={at(4) + 4}
        size={17}
        segs={[{ f: 0.24, label: "ISR-A（高级）", color: P.magenta, kind: "isr" }]}
      />
      {/* 层 1：B（低级） */}
      <Track
        x={168}
        y={590}
        w={1400}
        h={56}
        offset={0.3}
        delay={at(2) + 12}
        size={17}
        segs={[{ f: 0.48, label: "ISR-B（低级）", color: P.green, kind: "isr" }]}
      />
      {/* 层 0：主程序，被 B 占着的那段用棋盘格 */}
      <Track
        x={168}
        y={660}
        w={1400}
        h={56}
        delay={at(2) + 8}
        size={17}
        segs={[
          { f: 0.3, label: "主程序", color: P.cyan },
          { f: 0.48, label: "被中断占着", color: P.line, kind: "wait" },
          { f: 0.22, label: "主程序", color: P.cyan },
        ]}
      />

      {/* A 打断 B 的那条竖线 */}
      <div
        style={{
          position: "absolute",
          left: 168 + 1400 * 0.42,
          top: 520,
          width: 2,
          height: 196,
          background: `repeating-linear-gradient(180deg, ${P.magenta} 0 6px, transparent 6px 12px)`,
          opacity: st(f, at(4) + 12),
        }}
      />
      <Tag x={168 + 1400 * 0.42 + 12} y={744} text="A 到达，打断 B" color={P.magenta} delay={at(3) + 4} size={14} />

      <div
        style={{
          position: "absolute",
          left: 168,
          top: 800,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.sub,
          opacity: st(f, at(5) + 4),
        }}
      >
        像栈：A 压在上面，做完先弹 A，再回去继续 B —— 后进先出。
      </div>
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 856,
          fontFamily: PF.cn,
          fontSize: 16,
          color: P.ink2,
          opacity: st(f, at(6) + 4),
        }}
      >
        所以多重中断要两个条件：重新开中断（IF = 1），外加屏蔽字挡住同级和低级。
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 924,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 0.6,
          color: P.faint,
          opacity: st(f, at(6) + 10),
        }}
      >
        类比操作系统：单级 ≈ 非抢占调度，多重 ≈ 抢占式调度（同级不抢占）
      </div>

      <Subs sceneId="s09" />
    </Paper>
  );
};

// ==========================================================================
// s10 · 屏蔽字
// ==========================================================================
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s10");

  const src = [
    { n: "A", p: "1" },
    { n: "B", p: "2" },
    { n: "C", p: "3" },
    { n: "D", p: "4" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="10" text="屏蔽字：一位管一个源" color={P.ink} delay={at(0)} size={30} />

      {/* 图例 */}
      <div style={{ position: "absolute", left: 1290, top: 132 }}>
        <Solid x={0} y={0} w={40} h={34} color={P.amber} text="1" delay={at(1)} size={17} />
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 6,
            fontFamily: PF.cn,
            fontSize: 16,
            color: P.sub,
            opacity: st(f, at(1)),
            whiteSpace: "nowrap",
          }}
        >
          屏蔽
        </div>
        <div
          style={{
            position: "absolute",
            left: 130,
            top: 0,
            width: 40,
            height: 34,
            border: `2px solid ${P.line}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: PF.mono,
            fontSize: 17,
            color: P.sub,
            opacity: st(f, at(1)),
          }}
        >
          0
        </div>
        <div
          style={{
            position: "absolute",
            left: 180,
            top: 6,
            fontFamily: PF.cn,
            fontSize: 16,
            color: P.sub,
            opacity: st(f, at(1)),
            whiteSpace: "nowrap",
          }}
        >
          允许
        </div>
      </div>

      {/* 左：四个源 + 正在执行 B */}
      <Panel x={140} y={214} w={560} h={336} delay={at(2)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 236,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(2) + 4),
        }}
      >
        A &gt; B &gt; C &gt; D
      </div>
      {src.map((s, i) => {
        const d = at(2) + 8 + i * 6;
        const cur = s.n === "B" && st(f, at(3));
        return (
          <React.Fragment key={s.n}>
            <div
              style={{
                position: "absolute",
                left: 168,
                top: 276 + i * 58,
                width: 504,
                height: 50,
                border: `2px solid ${cur ? P.magenta : P.line2}`,
                background: cur ? P.magentaDim : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 16px",
                boxSizing: "border-box",
                opacity: st(f, d),
              }}
            >
              <span style={{ fontFamily: PF.mono, fontSize: 20, color: cur ? P.magenta : P.ink2 }}>{s.n}</span>
              <span style={{ fontFamily: PF.mono, fontSize: 15, color: P.faint }}>优先级 {s.p}</span>
            </div>
          </React.Fragment>
        );
      })}
      <Tag x={168} y={512} text="正在执行 B 的 ISR" color={P.magenta} delay={at(3) + 4} solid size={15} pad={12} />

      {/* 右：屏蔽字 */}
      <Panel x={740} y={214} w={1040} h={310} delay={at(4) + 4} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 772,
          top: 236,
          fontFamily: PF.cn,
          fontSize: 22,
          fontWeight: 700,
          color: P.ink,
          opacity: st(f, at(4) + 6),
        }}
      >
        在 B 里，屏蔽字该写成什么？
      </div>
      <BitRow
        x={792}
        y={300}
        bits="0111"
        labels={["A", "B", "C", "D"]}
        delay={at(4) + 12}
        stagger={8}
        color={P.amber}
        value="→ 7"
      />
      <div
        style={{
          position: "absolute",
          left: 792,
          top: 420,
          width: 900,
          fontFamily: PF.cn,
          fontSize: 17,
          lineHeight: 1.8,
          color: P.sub,
          opacity: st(f, at(6) + 4),
        }}
      >
        A 比我高，允许，写 0；B 屏蔽自己，防止重复进入；C、D 比我低，写 1 等着。
      </div>

      {/* 下：换到 D */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 600,
          fontFamily: PF.cn,
          fontSize: 19,
          color: P.ink2,
          opacity: st(f, at(7)),
        }}
      >
        换到正在执行 D 呢？
      </div>
      <BitRow
        x={420}
        y={592}
        bits="0001"
        labels={["A", "B", "C", "D"]}
        delay={at(7) + 4}
        stagger={8}
        color={P.amber}
        caseW={64}
        caseH={72}
        value="→ 1"
      />
      <div
        style={{
          position: "absolute",
          left: 860,
          top: 606,
          width: 640,
          fontFamily: PF.cn,
          fontSize: 17,
          lineHeight: 1.8,
          color: P.sub,
          opacity: st(f, at(7) + 20),
        }}
      >
        只有自己挡自己：优先级最低的那个，谁也挡不住。
      </div>

      <Subs sceneId="s10" />
    </Paper>
  );
};

// ==========================================================================
// s11 · NMI 例外 + 收口
// ==========================================================================
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s11");

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="11" text="例外与收口：三件事对三件事" color={P.ink} delay={at(0)} size={30} />

      {/* 左上：NMI 穿透 */}
      <Panel x={140} y={196} w={760} h={360} delay={at(0) + 6} color={P.line} />
      <Solid x={168} y={224} w={130} h={38} color={P.ink} text="NMI" delay={at(0) + 8} size={18} />
      <Track
        x={168}
        y={300}
        w={700}
        h={64}
        delay={at(1) + 4}
        size={17}
        segs={[
          { f: 0.3, label: "主程序", color: P.cyan },
          { f: 0.4, label: "ISR（低级）", color: P.green, kind: "isr" },
          { f: 0.3, label: "主程序", color: P.cyan },
        ]}
      />
      <Pulse
        x={168}
        y={396}
        w={700}
        h={44}
        from={0.42}
        to={0.6}
        color={P.magenta}
        delay={at(1) + 10}
        label="NMI · 无视 IF 与屏蔽字"
      />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 486,
          width: 700,
          fontFamily: PF.cn,
          fontSize: 16,
          lineHeight: 1.8,
          color: P.sub,
          opacity: st(f, at(2) + 4),
        }}
      >
        因为它根本挡不住，所以不参与单重/多重的讨论 —— 不是"多重"，是"超规则"。
      </div>

      {/* 右上：收口表 */}
      <Panel x={960} y={196} w={820} h={360} delay={at(3)} color={P.line} />
      <Solid x={960} y={196} w={410} h={40} color={P.cyan} text="硬件做 · 隐指令" delay={at(3)} size={16} mono={false} />
      <Solid x={1370} y={196} w={410} h={40} color={P.green} text="软件做 · ISR" delay={at(3)} size={16} mono={false} />
      {[
        { h: "① 关中断 IF←0", s: "① 保存现场 push", y: 260 },
        { h: "② 保存断点 CS,IP", s: "② 处理事件", y: 340 },
        { h: "③ 取向量 CS:IP", s: "③ 恢复现场 pop", y: 420 },
      ].map((r, i) => {
        const d = at(4) + i * 8;
        return (
          <React.Fragment key={r.h}>
            <div
              style={{
                position: "absolute",
                left: 984,
                top: r.y,
                fontFamily: PF.cn,
                fontSize: 18,
                color: P.cyan,
                opacity: st(f, d),
                whiteSpace: "nowrap",
              }}
            >
              {r.h}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1394,
                top: r.y,
                fontFamily: PF.cn,
                fontSize: 18,
                color: P.green,
                opacity: st(f, d + 3),
                whiteSpace: "nowrap",
              }}
            >
              {r.s}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 1368, top: 196, width: 2, height: 340, background: P.line, opacity: st(f, at(3) + 6) }} />
      <div
        style={{
          position: "absolute",
          left: 984,
          top: 500,
          fontFamily: PF.mono,
          fontSize: 15,
          letterSpacing: 1,
          color: P.ink2,
          opacity: st(f, at(4) + 24),
        }}
      >
        返回：IRET（软件触发，硬件执行）
      </div>

      {/* 底部三问 */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 606,
          fontFamily: PF.cn,
          fontSize: 21,
          fontWeight: 700,
          color: P.ink,
          opacity: st(f, at(5)),
        }}
      >
        拿到一道中断题，先问三件事：
      </div>
      {[
        { no: "Q1", t: "谁触发的", s: "外部设备 / 指令内部", c: P.cyan },
        { no: "Q2", t: "在哪个时刻", s: "指令边界 / 指令中间", c: P.magenta },
        { no: "Q3", t: "谁保存了什么", s: "断点硬件 / 现场软件", c: P.green },
      ].map((q, i) => {
        const x = 140 + i * 540;
        const d = at(5) + 6 + i * 10;
        return (
          <React.Fragment key={q.no}>
            <Panel x={x} y={652} w={500} h={150} delay={d} color={q.c} />
            <Solid x={x} y={652} w={64} h={36} color={q.c} text={q.no} delay={d} size={16} />
            <div
              style={{
                position: "absolute",
                left: x + 84,
                top: 660,
                fontFamily: PF.cn,
                fontSize: 22,
                fontWeight: 700,
                color: P.ink,
                opacity: st(f, d + 2),
              }}
            >
              {q.t}
            </div>
            <div
              style={{
                position: "absolute",
                left: x + 26,
                top: 716,
                fontFamily: PF.cn,
                fontSize: 17,
                color: P.sub,
                opacity: st(f, d + 4),
              }}
            >
              {q.s}
            </div>
          </React.Fragment>
        );
      })}

      <Type
        x={140}
        y={836}
        text="这三个答案，就是那条时间线。"
        size={30}
        weight={700}
        delay={at(6)}
        cps={0.5}
        cursor
      />

      <Subs sceneId="s11" />
    </Paper>
  );
};
