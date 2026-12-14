import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { BitString, Cells, Chip, CX, CW, Head, Note, Tbl, Wave } from "./parts";

// ==========================================================================
// 视图 1~5：栈 / 计数 / 定界 / 填充 / 违规
// ==========================================================================

const FRAME_SEGS = [
  { w: 200, t: "帧头", s: "地址 · 序号", tone: C.data, bg: C.dataBg },
  { w: 512, t: "数据", s: "网络层交下来的报文", tone: C.ink3, bg: "#F6F8FB" },
  { w: 200, t: "帧尾", s: "FCS 校验", tone: C.ctrl, bg: C.ctrlBg },
];

const FUNCS = [
  { n: "封装成帧", d: "给分组加上帧头帧尾" },
  { n: "帧同步与定界", d: "接收方知道一帧从哪到哪" },
  { n: "物理寻址", d: "用 MAC 地址找到下一跳" },
  { n: "差错控制", d: "校验码发现传输中的错误" },
  { n: "流量控制", d: "别把接收方灌爆" },
];

export const VStack: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const shown = Math.max(0, Math.min(5, st - 1));
  return (
    <>
      <Head title="链路层 · 五个功能" sub="LAYER 2 · FRAME" badge={<Chip x={1352} y={160} text="相邻结点" w={82} />} />

      <div style={{ position: "absolute", left: CX, top: 206, width: CW, height: 96, display: "flex", borderRadius: 8, overflow: "hidden", border: `1.5px solid ${C.line2}` }}>
        {FRAME_SEGS.map((g) => (
          <div key={g.t} style={{ width: g.w, background: g.bg, borderRight: `1px solid ${C.line2}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 800, color: g.tone }}>{g.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{g.s}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: CX, top: 310, fontFamily: F.mono, fontSize: 10.5, color: C.ink4, letterSpacing: 0.4 }}>
        帧 = 帧头 + 数据 + 帧尾　·　一条链路上跑的是连续比特流，帧边界得靠头尾划出来
      </div>

      {FUNCS.map((fn, i) => {
        const on = i < shown;
        const now = i === shown - 1;
        return (
          <div
            key={fn.n}
            style={{
              position: "absolute",
              left: CX,
              top: 352 + i * 96,
              width: CW,
              height: 84,
              boxSizing: "border-box",
              borderRadius: 9,
              background: now ? `${C.data}0C` : "#fff",
              border: `1.5px solid ${now ? C.data : C.line}`,
              opacity: on ? 1 : 0.18,
              display: "flex",
              alignItems: "center",
              paddingLeft: 18,
              gap: 18,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 700, color: C.data, opacity: 0.55 }}>0{i + 1}</div>
            <div style={{ width: 150, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{fn.n}</div>
            <div style={{ fontFamily: F.ui, fontSize: 13, color: C.ink3 }}>{fn.d}</div>
          </div>
        );
      })}

      {st >= 7 ? (
        <Note x={CX} y={836} w={700} tone={C.addr} title="这一集只讲两件">
          切帧（B1~B4）与检错（C1~C3）。寻址、流量控制、ARQ 在后面几集。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 字符计数法
// --------------------------------------------------------------------------
const F1 = ["5", "A", "B", "C", "D", "E"];
const F2 = ["5", "F", "G", "H", "I", "J"];

export const VCount: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const broken = st >= 6;
  const first = broken ? ["7", ...F1.slice(1)] : F1;
  return (
    <>
      <Head title="字符计数法" sub="CHARACTER COUNT" badge={<Chip x={1336} y={160} text="帧头放长度" w={98} />} />

      <div style={{ position: "absolute", left: CX, top: 210, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>TWO FRAMES ON THE WIRE</div>
      <Cells x={CX} y={234} values={first} cellW={46} gap={4} h={52} hot={[0]} tone={broken ? C.bad : C.data} />
      <Cells x={CX + 320} y={234} values={F2} cellW={46} gap={4} h={52} hot={[0]} tone={C.data} />
      <Cells x={CX + 640} y={234} values={["8", "K", "L", "M", "…"]} cellW={46} gap={4} h={52} hot={[0]} tone={C.data} dim />

      <div style={{ position: "absolute", left: CX, top: 300, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        每个帧的第一个字符 = 本帧长度
      </div>

      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 336, width: 300, height: 26, borderLeft: `2px solid ${C.data}`, borderRight: `2px solid ${C.data}`, borderBottom: `2px solid ${C.data}` }} />
      ) : null}
      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 370, fontFamily: F.mono, fontSize: 11, color: C.data }}>读 5 个字符 → 一帧</div>
      ) : null}

      {st >= 2 ? (
        <Tbl
          x={CX}
          y={430}
          w={CW}
          cols={[0.12, 0.88]}
          head={["步骤", "接收方做什么"]}
          rows={[
            ["1", "读帧首部的计数字段，得到 n"],
            ["2", "从下一个字符起，数 n 个字符，切下一帧"],
            ["3", "指针移到第 n+1 个字符，重复"],
          ]}
          hot={Math.min(2, Math.max(0, st - 3))}
          fs={12.5}
          rowH={38}
        />
      ) : null}

      {broken ? (
        <Note x={CX} y={580} w={700} tone={C.bad} title="计数字段一错，后面全乱">
          本来 5 变成 7：接收方多吃两个字符，把下一帧的长度字段也吞进来，从此再也对不齐。
        </Note>
      ) : null}

      {st >= 4 ? (
        <Note x={CX} y={696} w={700} tone={C.warn} title="它的评价">
          实现简单、没有额外字符；但一旦出错无法自同步，只能整段重传——所以只适合极可靠的链路。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 首尾定界字符法
// --------------------------------------------------------------------------
type Tok = { t: string; tone?: string; w: number; bg?: string };

const ROW_A: Tok[] = [
  { t: "FLAG", tone: C.addr, w: 92, bg: C.addrBg },
  { t: "A", w: 44 },
  { t: "B", w: 44 },
  { t: "FLAG", tone: C.bad, w: 92, bg: "#FDECEC" },
  { t: "D", w: 44 },
  { t: "E", w: 44 },
  { t: "FLAG", tone: C.addr, w: 92, bg: C.addrBg },
];

const ROW_B: Tok[] = [
  { t: "FLAG", tone: C.addr, w: 92, bg: C.addrBg },
  { t: "A", w: 44 },
  { t: "B", w: 44 },
  { t: "ESC", tone: C.ctrl, w: 76, bg: C.ctrlBg },
  { t: "FLAG", tone: C.ctrl, w: 92, bg: C.ctrlBg },
  { t: "D", w: 44 },
  { t: "E", w: 44 },
  { t: "FLAG", tone: C.addr, w: 92, bg: C.addrBg },
];

const Row: React.FC<{ x: number; y: number; toks: Tok[]; dim?: boolean }> = ({ x, y, toks, dim }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 4, opacity: dim ? 0.45 : 1 }}>
    {toks.map((k, i) => (
      <div
        key={i}
        style={{
          width: k.w,
          height: 52,
          boxSizing: "border-box",
          borderRadius: 4,
          background: k.bg ?? "#FAFBFD",
          border: `1px solid ${k.tone ?? C.line}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: F.mono,
          fontSize: k.t === "FLAG" || k.t === "ESC" ? 13 : 15,
          fontWeight: k.tone ? 700 : 500,
          color: k.tone ?? C.ink3,
        }}
      >
        {k.t}
      </div>
    ))}
  </div>
);

export const VChar: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="首尾定界字符法" sub="FLAG · ESC" badge={<Chip x={1340} y={160} text="用特殊字符" w={94} />} />

      <div style={{ position: "absolute", left: CX, top: 204, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>原始数据（数据里正好有 FLAG）</div>
      <Row x={CX} y={224} toks={ROW_A} />

      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX + 180, top: 286, width: 96, textAlign: "center", fontFamily: F.mono, fontSize: 11, color: C.bad, fontWeight: 700 }}>
          提前结束 ✗
        </div>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 330, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>转义之后（ESC 告诉接收方：后面是数据）</div>
          <Row x={CX} y={350} toks={ROW_B} />
        </>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 414, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>ESC 自己出现在数据里 → 再补一个 ESC</div>
      ) : null}
      {st >= 7 ? <Row x={CX} y={434} toks={[{ t: "ESC", tone: C.ctrl, w: 76, bg: C.ctrlBg }, { t: "ESC", tone: C.ctrl, w: 76, bg: C.ctrlBg }, { t: "A", w: 44 }, { t: "ESC", tone: C.ctrl, w: 76, bg: C.ctrlBg }, { t: "FLAG", tone: C.ctrl, w: 92, bg: C.ctrlBg }]} /> : null}

      {st >= 5 ? (
        <Note x={CX} y={530} w={CW} tone={C.ctrl} title="两条转义规则">
          数据里的 FLAG → ESC + FLAG；数据里的 ESC → ESC + ESC。接收方见到 ESC，就把下一个字符当普通数据。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={630} w={CW} tone={C.warn} title="它的毛病">
          面向字符，只能传文本类数据；而且每遇到一个定界符都要多看一个字节，效率不高。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 零比特填充法
// --------------------------------------------------------------------------
const FLAG_BITS = "01111110";
const PAYLOAD = "0111101111110001";
const STUFFED = "01111011111010001";

export const VBit: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  // 插入的 0 在整串中的位置：原始第 11 位之后
  const insertedAt = 11;
  return (
    <>
      <Head title="零比特填充法" sub="BIT STUFFING" badge={<Chip x={1330} y={160} text="01111110" w={104} hot />} />

      <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>帧的格式：标志 + 数据 + 标志</div>
      <BitString x={CX} y={220} bits={FLAG_BITS} cellW={22} tone={C.addr} hot={st >= 0 ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
      <BitString x={CX + 8 * 24 + 8} y={220} bits={PAYLOAD} cellW={22} dim={st < 3} />
      <BitString x={CX + 24 * 24 + 16} y={220} bits={FLAG_BITS} cellW={22} tone={C.addr} hot={st >= 0 ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
      <div style={{ position: "absolute", left: CX, top: 268, width: 8 * 24, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.addr }}>标志</div>
      <div style={{ position: "absolute", left: CX + 8 * 24 + 8, top: 268, width: 16 * 24, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>数据</div>
      <div style={{ position: "absolute", left: CX + 24 * 24 + 16, top: 268, width: 8 * 24, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.addr }}>标志</div>

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 300, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>原始数据（中间有六个 1）</div>
          <BitString x={CX} y={320} bits={PAYLOAD} cellW={24} hot={[5, 6, 7, 8, 9, 10]} tone={C.bad} />
          <div style={{ position: "absolute", left: CX + 5 * 26, top: 368, width: 6 * 26 - 2, height: 2, background: C.bad }} />
          <div style={{ position: "absolute", left: CX + 5 * 26, top: 376, fontFamily: F.mono, fontSize: 10.5, color: C.bad }}>六个 1，会被当成标志</div>
        </>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 424, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>发送方：每五个 1 后面插一个 0</div>
          <BitString x={CX} y={444} bits={STUFFED} cellW={24} hot={[insertedAt]} tone={C.warn} />
          <div style={{ position: "absolute", left: CX + insertedAt * 26 - 6, top: 492, fontFamily: F.mono, fontSize: 10.5, color: C.warn, fontWeight: 700 }}>
            插 0
          </div>
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={534} w={CW} tone={C.ctrl} title="接收方反过来做">
          每看到五个 1 后面跟一个 0，就把这个 0 删掉，还原原始数据。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 624, display: "flex", gap: 12 }}>
          <div style={{ padding: "9px 14px", borderRadius: 7, background: C.addrBg, border: `1px solid ${C.addr}44`, fontFamily: F.mono, fontSize: 12, color: C.addr }}>
            标志 0 1 1 1 1 1 1 0
          </div>
          <div style={{ padding: "9px 14px", borderRadius: 7, background: C.warnBg, border: `1px solid ${C.warn}44`, fontFamily: F.mono, fontSize: 12, color: C.warn }}>
            数据里最多五个 1
          </div>
          <div style={{ padding: "9px 14px", borderRadius: 7, background: C.ctrlBg, border: `1px solid ${C.ctrl}44`, fontFamily: F.mono, fontSize: 12, color: C.ctrl }}>
            硬件只做移位 + 计数
          </div>
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 违规编码法
// --------------------------------------------------------------------------
const SEGS = [
  { k: "1" as const, label: "1" },
  { k: "0" as const, label: "0" },
  { k: "1" as const, label: "1" },
  { k: "0" as const, label: "0" },
  { k: "HH" as const, label: "帧始" },
  { k: "1" as const, label: "1" },
  { k: "0" as const, label: "0" },
  { k: "1" as const, label: "1" },
  { k: "LL" as const, label: "帧终" },
];

export const VViol: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="违规编码法" sub="CODE VIOLATION" badge={<Chip x={1330} y={160} text="曼彻斯特" w={84} />} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>曼彻斯特：每个比特中间必有一次跳变</div>
      <Wave x={CX} y={230} w={CW} h={150} segs={SEGS} hot={st >= 4 ? [4, 8] : []} />

      {st >= 1 ? (
        <div style={{ position: "absolute", left: CX, top: 396, display: "flex", gap: 10 }}>
          <div style={{ padding: "8px 12px", borderRadius: 6, background: C.dataBg, border: `1px solid ${C.data}44`, fontFamily: F.mono, fontSize: 12, color: C.data }}>1 = 高 → 低</div>
          <div style={{ padding: "8px 12px", borderRadius: 6, background: C.dataBg, border: `1px solid ${C.data}44`, fontFamily: F.mono, fontSize: 12, color: C.data }}>0 = 低 → 高</div>
          <div style={{ padding: "8px 12px", borderRadius: 6, background: "#F1F4F9", border: `1px solid ${C.line}`, fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>高-高 / 低-低 不出现</div>
        </div>
      ) : null}

      {st >= 4 ? (
        <Note x={CX} y={470} w={CW} tone={C.warn} title="拿不出现的电平对当边界">
          高-高 表示帧开始，低-低 表示帧结束。数据本身一个比特都不用改。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Tbl
          x={CX}
          y={566}
          w={620}
          cols={[0.3, 0.3, 0.4]}
          head={["特点", "好坏", "原因"]}
          rows={[
            ["无额外开销", "好", "不动数据，不加字符"],
            ["依赖编码方式", "坏", "换 4B/5B 就不成立"],
            ["硬件易识别", "好", "只判两个电平是否相同"],
          ]}
          fs={12.5}
          rowH={38}
        />
      ) : null}

      {st >= 6 ? (
        <Note x={CX + 650} y={566} w={262} tone={C.data} title="用在">
          早期以太网的曼彻斯特编码；令牌环也用过类似的非法编码。
        </Note>
      ) : null}
    </>
  );
};
