import React from "react";
import { useCurrentFrame } from "remotion";
import { P, PF, dither } from "../shared/px/tokens";
import { BitRow, Head, Panel, Paper, Pulse, Solid, Sprite, Subs, Tag, Track, Type, st, useCues } from "../shared/px/ui";

// ==========================================================================
// s00 · 主题页：开机画面 + 三个问题 + 一条时间线
// ==========================================================================
export const S00: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s00");

  const qs = [
    { no: "01", zh: "谁在打断我", en: "WHO" },
    { no: "02", zh: "它插进来后谁做了什么", en: "WHAT" },
    { no: "03", zh: "谁能插它的队", en: "WHO WINS" },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Solid x={140} y={150} w={196} h={34} color={P.magenta} text="HIGH PRIORITY" delay={at(0)} size={15} />

      <Type
        x={140}
        y={200}
        text="中断与异常"
        size={96}
        weight={700}
        delay={at(0) + 4}
        cps={0.4}
        cursor
        spacing={4}
        lineHeight={1.02}
        shadowText={`6px 6px 0 ${P.line}`}
      />
      <div
        style={{
          position: "absolute",
          left: 146,
          top: 320,
          fontFamily: PF.mono,
          fontSize: 19,
          letterSpacing: 4,
          color: P.sub,
          opacity: st(f, at(1) + 10),
        }}
      >
        INTERRUPT / EXCEPTION
      </div>
      <div style={{ position: "absolute", left: 140, top: 364, width: 660, height: 2, background: P.ink }} />

      {qs.map((q, i) => {
        const y = 410 + i * 96;
        const d = at(2) + i * 10;
        return (
          <React.Fragment key={q.no}>
            <Solid x={140} y={y} w={52} h={44} color={P.ink} text={q.no} delay={d} size={18} />
            <div
              style={{
                position: "absolute",
                left: 210,
                top: y + 6,
                fontFamily: PF.cn,
                fontSize: 30,
                fontWeight: 700,
                color: P.ink,
                letterSpacing: 0.5,
                opacity: st(f, d + 3),
                whiteSpace: "nowrap",
              }}
            >
              {q.zh}
            </div>
            <div
              style={{
                position: "absolute",
                left: 210,
                top: y + 48,
                fontFamily: PF.mono,
                fontSize: 14,
                letterSpacing: 2.4,
                color: P.faint,
                opacity: st(f, d + 5),
              }}
            >
              {q.en}
            </div>
          </React.Fragment>
        );
      })}

      {/* 右边：主线预览 —— 一条被打断的时间线 */}
      <Panel x={1000} y={300} w={760} h={390} delay={at(3)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 1032,
          top: 326,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(3) + 4),
        }}
      >
        TIMELINE · 全片只有这一条线
      </div>
      <Pulse x={1032} y={372} w={696} h={54} from={0.38} to={0.64} color={P.magenta} delay={at(3) + 10} label="IRQ" />
      <Track
        x={1032}
        y={486}
        w={696}
        h={64}
        delay={at(3) + 14}
        segs={[
          { f: 0.38, label: "主程序", color: P.cyan },
          { f: 0.26, label: "ISR", color: P.green, kind: "isr" },
          { f: 0.36, label: "继续", color: P.cyan },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 1032,
          top: 566,
          fontFamily: PF.mono,
          fontSize: 14,
          color: P.faint,
          letterSpacing: 1,
          opacity: st(f, at(3) + 24),
        }}
      >
        断点 / 返回
      </div>
      <div
        style={{
          position: "absolute",
          left: 1032,
          top: 594,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.sub,
          letterSpacing: 0.3,
          opacity: st(f, at(4) + 4),
        }}
      >
        外加一张屏蔽字：一位管一个中断源。
      </div>
      <BitRow
        x={1032}
        y={610}
        bits="0111"
        labels={["A", "B", "C", "D"]}
        caseW={44}
        caseH={44}
        gap={6}
        size={18}
        color={P.amber}
        delay={at(4) + 10}
        stagger={4}
      />

      <Type
        x={140}
        y={790}
        text="一条时间线，一张屏蔽字。"
        size={38}
        weight={700}
        color={P.ink}
        delay={at(5)}
        cps={0.6}
        cursor
      />
      <div
        style={{
          position: "absolute",
          left: 143,
          top: 852,
          fontFamily: PF.cn,
          fontSize: 18,
          color: P.sub,
          opacity: st(f, at(5) + 20),
        }}
      >
        所有概念都挂在这两样东西上，不另开表。
      </div>

      <Sprite
        x={1712}
        y={150}
        px={7}
        delay={at(0)}
        map={[
          "..MMMM..",
          ".M....M.",
          "M.MMMM.M",
          "M.M..M.M",
          "M.M..M.M",
          "M.MMMM.M",
          ".M....M.",
          "..MMMM..",
        ]}
        palette={{ M: P.ink }}
      />

      <Subs sceneId="s00" />
    </Paper>
  );
};

// ==========================================================================
// s01 · 时间线：跑 → 被打断 → 回来
// ==========================================================================
export const S01: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s01");

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="01" text="时间线：跑、被打断、回来" color={P.ink} delay={at(0)} size={30} />

      <Pulse
        x={140}
        y={252}
        w={1560}
        h={58}
        from={0.34}
        to={0.62}
        color={P.magenta}
        delay={at(1) + 4}
        label="IRQ · 外设拉高"
        drop={90}
      />

      <Track
        x={140}
        y={400}
        w={1560}
        h={86}
        delay={at(0) + 5}
        stagger={6}
        size={20}
        segs={[
          { f: 0.11, label: "I1", color: P.cyan },
          { f: 0.11, label: "I2", color: P.cyan },
          { f: 0.12, label: "I3", color: P.cyan },
          { f: 0.28, label: "ISR 中断服务程序", color: P.green, kind: "isr" },
          { f: 0.11, label: "I4", color: P.cyan },
          { f: 0.11, label: "I5", color: P.cyan },
          { f: 0.16, label: "……", color: P.line, kind: "none" },
        ]}
      />

      <div
        style={{
          position: "absolute",
          left: 140 + 1560 * 0.34 - 34,
          top: 502,
          fontFamily: PF.mono,
          fontSize: 15,
          color: P.magenta,
          letterSpacing: 1,
          opacity: st(f, at(3) + 4),
          whiteSpace: "nowrap",
        }}
      >
        断点
      </div>
      <div
        style={{
          position: "absolute",
          left: 140 + 1560 * 0.62 - 40,
          top: 502,
          fontFamily: PF.mono,
          fontSize: 15,
          color: P.green,
          letterSpacing: 1,
          opacity: st(f, at(4) + 4),
          whiteSpace: "nowrap",
        }}
      >
        返回
      </div>

      {/* 接缝放大：指令之间才响应 */}
      <Panel x={140} y={596} w={720} h={250} delay={at(2)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 618,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(2) + 4),
        }}
      >
        接缝放大 · 指令边界
      </div>
      <Track
        x={168}
        y={654}
        w={420}
        h={62}
        delay={at(2) + 8}
        segs={[
          { f: 0.5, label: "I3", color: P.cyan },
          { f: 0.22, label: "", color: P.magenta, kind: "none" },
          { f: 0.28, label: "I4", color: P.cyan },
        ]}
      />
      <div style={{ position: "absolute", left: 168 + 420 * 0.5 - 1, top: 654, width: 4, height: 62, background: P.magenta, opacity: st(f, at(2) + 12) }} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 742,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.ink2,
          letterSpacing: 0.3,
          opacity: st(f, at(2) + 16),
        }}
      >
        请求在两条指令之间被采样，所以 I3 一定先跑完。
      </div>

      <Type
        x={920}
        y={620}
        text="回来接着跑的，是断点的下一条。"
        size={30}
        weight={700}
        delay={at(4) + 8}
        cps={0.55}
        width={720}
        lineHeight={1.5}
      />
      <div
        style={{
          position: "absolute",
          left: 922,
          top: 700,
          width: 700,
          fontFamily: PF.cn,
          fontSize: 18,
          lineHeight: 1.9,
          color: P.sub,
          opacity: st(f, at(5) + 6),
        }}
      >
        这条线是全片的地基。后面讲分类、优先级、嵌套、屏蔽，都是在往这条线上加约束。
      </div>

      <Solid x={920} y={800} w={300} h={42} color={P.magenta} text="执行完，才响应" delay={at(6)} size={18} mono={false} />

      <Subs sceneId="s01" />
    </Paper>
  );
};

// ==========================================================================
// s02 · 三个开关
// ==========================================================================
export const S02: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s02");

  const panels = [
    {
      no: "01",
      title: "来源",
      en: "SOURCE",
      c: P.cyan,
      items: [
        { t: "外部中断", s: "外设 · 时钟 · 外部信号", c: P.cyan },
        { t: "内部中断", s: "异常 · CPU 内部状态", c: P.indigo },
      ],
      note: "外部 → 指令结束后；内部 → 执行过程中",
    },
    {
      no: "02",
      title: "能不能嵌套",
      en: "NESTING",
      c: P.magenta,
      items: [
        { t: "单级中断", s: "不许任何新中断插队", c: P.magenta },
        { t: "多重中断", s: "允许更高优先级插队", c: P.green },
      ],
      note: "单级 = 进门关中断，干完再开",
    },
    {
      no: "03",
      title: "能不能屏蔽",
      en: "MASKABLE",
      c: P.amberInk,
      items: [
        { t: "可屏蔽 IRQ", s: "受 IF 与屏蔽字控制", c: P.amberInk },
        { t: "不可屏蔽 NMI", s: "挡不住，永远能进来", c: P.ink },
      ],
      note: "NMI 是例外，不参与单重/多重讨论",
    },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="02" text="三个开关，三个维度" color={P.ink} delay={at(0)} size={30} />

      {panels.map((p, i) => {
        const x = 140 + i * 560;
        const d = at(1) + i * 10;
        return (
          <React.Fragment key={p.no}>
            <Panel x={x} y={216} w={520} h={470} delay={d} color={P.line} />
            <Solid x={x} y={216} w={520} h={48} color={p.c} text={`${p.no}  ${p.title}`} delay={d} size={19} mono={false} />
            <div
              style={{
                position: "absolute",
                left: x + 22,
                top: 274,
                fontFamily: PF.mono,
                fontSize: 13,
                letterSpacing: 2.4,
                color: P.faint,
                opacity: st(f, d + 4),
              }}
            >
              {p.en}
            </div>

            {p.items.map((it, k) => {
              const yy = 310 + k * 150;
              const dd = (i === 0 ? at(2) : i === 1 ? at(4) : at(5)) + k * 8;
              return (
                <React.Fragment key={it.t}>
                  <div
                    style={{
                      position: "absolute",
                      left: x + 22,
                      top: yy,
                      width: 476,
                      height: 130,
                      border: `2px solid ${st(f, dd) ? `${it.c}88` : P.line2}`,
                      background: st(f, dd) ? `${it.c}0E` : "transparent",
                      ...(st(f, dd) ? {} : dither("rgba(18,32,43,0.05)", 4)),
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: x + 40,
                      top: yy + 20,
                      fontFamily: PF.cn,
                      fontSize: 25,
                      fontWeight: 700,
                      color: it.c,
                      opacity: st(f, dd + 2),
                    }}
                  >
                    {it.t}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: x + 40,
                      top: yy + 62,
                      width: 440,
                      fontFamily: PF.cn,
                      fontSize: 16,
                      lineHeight: 1.6,
                      color: P.sub,
                      opacity: st(f, dd + 4),
                    }}
                  >
                    {it.s}
                  </div>
                </React.Fragment>
              );
            })}

            {i === 2 ? (
              <Tag x={x + 22} y={618} text="IF = 1 才响应 IRQ" color={P.amberInk} delay={at(5) + 20} size={14} />
            ) : null}
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 716,
          fontFamily: PF.cn,
          fontSize: 19,
          color: P.ink2,
          opacity: st(f, at(6)),
        }}
      >
        三个开关互相独立，一个问题可以同时是：
      </div>
      <div style={{ position: "absolute", left: 610, top: 706 }}>
        <Tag x={0} y={0} text="外部" color={P.cyan} delay={at(6) + 6} solid size={16} pad={12} />
        <Tag x={104} y={0} text="多重" color={P.green} delay={at(6) + 10} solid size={16} pad={12} />
        <Tag x={208} y={0} text="可屏蔽" color={P.amberInk} delay={at(6) + 14} solid size={16} pad={12} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 930,
          top: 716,
          fontFamily: PF.mono,
          fontSize: 16,
          letterSpacing: 1.4,
          color: P.faint,
          opacity: st(f, at(6) + 20),
        }}
      >
        → 键盘中断就是一个标准例子
      </div>

      <Subs sceneId="s02" />
    </Paper>
  );
};

// ==========================================================================
// s03 · 中断 vs 异常：断点落在哪
// ==========================================================================
export const S03: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s03");

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="03" text="中断 vs 异常：看断点落在哪" color={P.ink} delay={at(0)} size={30} />

      {/* 上：外部中断 */}
      <Solid x={140} y={216} w={132} h={34} color={P.cyan} text="外部中断" delay={at(1)} size={16} mono={false} />
      <Pulse x={300} y={196} w={1400} h={44} from={0.36} to={0.64} color={P.magenta} delay={at(1) + 6} label="IRQ 落在指令之间" />
      <Track
        x={300}
        y={266}
        w={1400}
        h={70}
        delay={at(1) + 2}
        segs={[
          { f: 0.18, label: "I1", color: P.cyan },
          { f: 0.18, label: "I2", color: P.cyan },
          { f: 0.28, label: "ISR", color: P.green, kind: "isr" },
          { f: 0.18, label: "I3", color: P.cyan },
          { f: 0.18, label: "I4", color: P.cyan },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 352,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.sub,
          opacity: st(f, at(1) + 26),
        }}
      >
        断点 = I2 与 I3 之间的接缝 → 返回地址就是 I3
      </div>

      {/* 下：异常 */}
      <Solid x={140} y={508} w={132} h={34} color={P.indigo} text="内部异常" delay={at(2)} size={16} mono={false} />
      <Pulse x={300} y={488} w={1400} h={44} from={0.36} to={0.64} color={P.indigo} delay={at(2) + 6} label="异常落在指令内部" />
      <Track
        x={300}
        y={558}
        w={1400}
        h={70}
        delay={at(2) + 2}
        segs={[
          { f: 0.18, label: "I1", color: P.cyan },
          { f: 0.18, label: "I2", color: P.cyan },
          { f: 0.18, label: "I3 前半", color: P.indigo, kind: "wait" },
          { f: 0.28, label: "异常处理", color: P.indigo, kind: "isr" },
          { f: 0.18, label: "I3 后半", color: P.indigo, kind: "wait" },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 644,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.sub,
          opacity: st(f, at(3) + 6),
        }}
      >
        同一条指令被从中截断 → 恢复时要重执行，或者直接终止
      </div>

      <Panel x={140} y={716} w={760} h={214} delay={at(4)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 738,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.magenta,
          opacity: st(f, at(4) + 4),
        }}
      >
        所以"断点"不等于"下一条指令"
      </div>
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 772,
          width: 704,
          fontFamily: PF.cn,
          fontSize: 19,
          lineHeight: 1.9,
          color: P.ink2,
          opacity: st(f, at(4) + 10),
        }}
      >
        外部中断的断点在指令边界，异常可能落在指令中间。
        问"返回地址指向哪"时，先判断它是哪一种。
      </div>

      <Panel x={940} y={716} w={760} h={214} delay={at(5)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 968,
          top: 738,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(5) + 4),
        }}
      >
        派生自"执行完再响应"这条规则
      </div>
      <div
        style={{
          position: "absolute",
          left: 968,
          top: 772,
          width: 704,
          fontFamily: PF.cn,
          fontSize: 19,
          lineHeight: 1.9,
          color: P.ink2,
          opacity: st(f, at(5) + 10),
        }}
      >
        中断是"你正好站在两条指令中间"，异常是"你正踩着这条指令"。
        位置不同，恢复方式就不同。
      </div>

      <Subs sceneId="s03" />
    </Paper>
  );
};

// ==========================================================================
// s04 · 向量表
// ==========================================================================
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s04");

  const rows = [
    { no: "0x00", vec: "0x0100", isr: "除零", hl: false },
    { no: "0x01", vec: "0x0140", isr: "单步", hl: false },
    { no: "0x02", vec: "0x0180", isr: "NMI", hl: false },
    { no: "0x03", vec: "0x1200", isr: "键盘", hl: true },
    { no: "0x04", vec: "0x1240", isr: "定时", hl: false },
    { no: "0x05", vec: "0x1280", isr: "串口", hl: false },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="04" text="向量表：中断号就是下标" color={P.ink} delay={at(0)} size={30} />

      <Panel x={140} y={214} w={620} h={466} delay={at(0) + 6} color={P.line} />
      <Solid x={140} y={214} w={620} h={44} color={P.ink} text="中断向量表 IVT" delay={at(0) + 6} size={16} />
      {["号码", "表项", "谁"].map((t, i) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: 178 + i * 200,
            top: 274,
            fontFamily: PF.mono,
            fontSize: 13,
            letterSpacing: 2,
            color: P.faint,
            opacity: st(f, at(0) + 10),
          }}
        >
          {t}
        </div>
      ))}
      {rows.map((r, i) => {
        const y = 302 + i * 60;
        const on = st(f, at(1) + 6 + i * 4);
        return (
          <React.Fragment key={r.no}>
            <div
              style={{
                position: "absolute",
                left: 140,
                top: y,
                width: 620,
                height: 60,
                background: r.hl && st(f, at(1) + 34) ? P.amberDim : "transparent",
                borderBottom: `2px solid ${P.line2}`,
                opacity: on,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 178,
                top: y + 16,
                fontFamily: PF.mono,
                fontSize: 19,
                color: P.sub,
                opacity: on,
              }}
            >
              {r.no}
            </div>
            <div
              style={{
                position: "absolute",
                left: 368,
                top: y + 14,
                fontFamily: PF.mono,
                fontSize: 21,
                fontWeight: 700,
                color: r.hl && st(f, at(1) + 34) ? P.amberInk : P.ink,
                opacity: on,
              }}
            >
              {r.vec}
            </div>
            <div
              style={{
                position: "absolute",
                left: 578,
                top: y + 16,
                fontFamily: PF.cn,
                fontSize: 18,
                color: P.ink2,
                opacity: on,
              }}
            >
              {r.isr}
            </div>
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 690,
          fontFamily: PF.cn,
          fontSize: 17,
          color: P.amberInk,
          opacity: st(f, at(1) + 36),
        }}
      >
        高亮那一项 = 这次要处理的中断（0x03 → 0x1200）
      </div>

      <Head x={840} y={214} text="查表就是一次地址计算" color={P.ink} delay={at(2)} size={24} />

      {[
        { x: 840, t: "IVTBR", s: "表基址", c: P.cyan },
        { x: 1070, t: "中断号 × 4", s: "偏移", c: P.magenta },
        { x: 1300, t: "表项", s: "CS : IP", c: P.amberInk },
        { x: 1530, t: "ISR", s: "入口", c: P.green },
      ].map((b, i) => {
        const d = at(2) + 6 + i * 12;
        return (
          <React.Fragment key={b.t}>
            <Panel x={b.x} y={282} w={190} h={104} delay={d} color={b.c} />
            <div
              style={{
                position: "absolute",
                left: b.x + 16,
                top: 300,
                fontFamily: PF.mono,
                fontSize: 17,
                fontWeight: 700,
                color: b.c,
                opacity: st(f, d + 2),
                whiteSpace: "nowrap",
              }}
            >
              {b.t}
            </div>
            <div
              style={{
                position: "absolute",
                left: b.x + 16,
                top: 336,
                fontFamily: PF.cn,
                fontSize: 15,
                color: P.sub,
                opacity: st(f, d + 4),
              }}
            >
              {b.s}
            </div>
            {i < 3 ? (
              <div
                style={{
                  position: "absolute",
                  left: b.x + 192,
                  top: 332,
                  width: 34,
                  height: 2,
                  background: P.ink,
                  opacity: st(f, d + 8),
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 840,
          top: 410,
          fontFamily: PF.mono,
          fontSize: 15,
          letterSpacing: 1,
          color: P.faint,
          opacity: st(f, at(3) + 8),
        }}
      >
        全程硬件完成，没有一条指令被执行
      </div>

      <Panel x={840} y={470} w={900} h={210} delay={at(4)} color={P.line} />
      <div
        style={{
          position: "absolute",
          left: 868,
          top: 492,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.magenta,
          opacity: st(f, at(4) + 4),
        }}
      >
        最容易混的一对
      </div>
      <div
        style={{
          position: "absolute",
          left: 868,
          top: 526,
          width: 844,
          fontFamily: PF.cn,
          fontSize: 18,
          lineHeight: 1.9,
          color: P.ink2,
          opacity: st(f, at(4) + 8),
        }}
      >
        向量表在内存里，存的是"跳哪去"；微程序的 CM 在 CPU 里，存的是"怎么走"。
        一个是数据，一个是做法，别混。
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 736,
          width: 1600,
          fontFamily: PF.cn,
          fontSize: 19,
          color: P.ink2,
          opacity: st(f, at(5) + 4),
        }}
      >
        "向量"两个字的含义：中断号不同，跳进去的处理程序就不同 —— 一个号码通向一个入口。
      </div>

      <Subs sceneId="s04" />
    </Paper>
  );
};

// ==========================================================================
// s05 · 硬件半场：中断隐指令
// ==========================================================================
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useCues("s05");

  const steps = [
    { n: "H1", t: "关中断", d: "IF ← 0", s: "刚进来不许再被打断", c: P.cyan },
    { n: "H2", t: "保存断点", d: "push CS, IP", s: "回来时的路标", c: P.cyan },
    { n: "H3", t: "取向量", d: "CS:IP ← 向量表[号]", s: "跳到 ISR 入口", c: P.cyan },
  ];

  return (
    <Paper label="408 · 计算机组成原理 · 中断与异常">
      <Head x={140} y={124} no="05" text="硬件半场：中断隐指令" color={P.ink} delay={at(0)} size={30} />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 178,
          fontFamily: PF.cn,
          fontSize: 18,
          color: P.sub,
          opacity: st(f, at(0) + 8),
        }}
      >
        没有指令码，是 CPU 响应中断时自动做的三件事。
      </div>

      <Track
        x={140}
        y={252}
        w={880}
        h={72}
        delay={at(1) + 4}
        segs={[
          { f: 0.32, label: "I_k 正在执行", color: P.cyan },
          { f: 0.3, label: "隐指令", color: P.magenta, kind: "isr" },
          { f: 0.38, label: "ISR 第一条", color: P.green, kind: "isr" },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 340,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 1,
          color: P.faint,
          opacity: st(f, at(1) + 20),
        }}
      >
        这三步不占指令周期，也不出现在程序里
      </div>

      {steps.map((s, i) => {
        const y = 240 + i * 172;
        const d = at(2) + i * 14;
        return (
          <React.Fragment key={s.n}>
            <Panel x={1080} y={y} w={700} h={150} delay={d} color={P.line} />
            <Solid x={1080} y={y} w={62} h={46} color={s.c} text={s.n} delay={d} size={18} />
            <div
              style={{
                position: "absolute",
                left: 1168,
                top: y + 10,
                fontFamily: PF.cn,
                fontSize: 25,
                fontWeight: 700,
                color: P.ink,
                opacity: st(f, d + 2),
              }}
            >
              {s.t}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1168,
                top: y + 52,
                fontFamily: PF.mono,
                fontSize: 21,
                color: s.c,
                letterSpacing: 0.5,
                opacity: st(f, d + 4),
              }}
            >
              {s.d}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1168,
                top: y + 96,
                fontFamily: PF.cn,
                fontSize: 16,
                color: P.sub,
                opacity: st(f, d + 6),
              }}
            >
              {s.s}
            </div>
          </React.Fragment>
        );
      })}

      {/* 栈：CS / IP */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 400,
          fontFamily: PF.mono,
          fontSize: 14,
          letterSpacing: 2,
          color: P.sub,
          opacity: st(f, at(3) + 4),
        }}
      >
        栈顶 ─ 断点
      </div>
      {[
        { t: "IP", d: at(3) + 10, c: P.cyan },
        { t: "CS", d: at(3) + 16, c: P.cyan },
        { t: "……", d: at(3) + 22, c: P.line },
      ].map((c, i) => (
        <React.Fragment key={c.t}>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 432 + i * 66,
              width: 420,
              height: 60,
              border: `2px solid ${c.c}`,
              background: c.t === "……" ? undefined : P.panel,
              ...(c.t === "……" ? dither("rgba(18,32,43,0.10)", 4) : {}),
              display: "flex",
              alignItems: "center",
              paddingLeft: 20,
              boxSizing: "border-box",
              fontFamily: PF.mono,
              fontSize: 20,
              color: c.c === P.line ? P.faint : c.c,
              opacity: st(f, c.d),
            }}
          >
            {c.t}
          </div>
        </React.Fragment>
      ))}
      <div
        style={{
          position: "absolute",
          left: 590,
          top: 420,
          width: 440,
          fontFamily: PF.cn,
          fontSize: 17,
          lineHeight: 1.9,
          color: P.sub,
          opacity: st(f, at(3) + 26),
        }}
      >
        压进去的就是断点。
        恢复时按后进先出弹回来，所以顺序是 IP 先出、CS 后出。
      </div>

      <Solid x={140} y={700} w={300} h={44} color={P.magenta} text="全在硬件里" delay={at(5)} size={18} mono={false} />
      <div
        style={{
          position: "absolute",
          left: 470,
          top: 710,
          fontFamily: PF.cn,
          fontSize: 19,
          color: P.ink2,
          opacity: st(f, at(5) + 6),
        }}
      >
        一条指令都没执行 —— 所以叫"隐指令"。
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 780,
          fontFamily: PF.cn,
          fontSize: 18,
          color: P.ink2,
          opacity: st(f, at(6) + 4),
        }}
      >
        三步之后，CPU 已经站在中断服务程序的第一条指令上。
      </div>

      <Subs sceneId="s05" />
    </Paper>
  );
};
