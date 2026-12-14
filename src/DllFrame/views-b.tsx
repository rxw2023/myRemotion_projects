import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { BitString, Card, Cells, Chip, CX, CW, Head, Note, Tbl } from "./parts";

// ==========================================================================
// 视图 6~9：奇偶 / 模 2 除法 / CRC 发送 / CRC 接收
// ==========================================================================

// --------------------------------------------------------------------------
// 奇偶校验
// --------------------------------------------------------------------------
const DATA = "1011001"; // 四个 1
const WORD_ODD = "10110011"; // 奇校验：补 1，共五个 1

export const VParity: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const word = WORD_ODD;
  return (
    <>
      <Head title="奇偶校验" sub="PARITY BIT" badge={<Chip x={1348} y={160} text="+1 位" w={64} />} />

      <div style={{ position: "absolute", left: CX, top: 202, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>原始数据 d1…d7，末尾加一位校验位 P</div>
      <Cells x={CX} y={222} values={DATA.split("")} cellW={54} gap={4} h={52} tone={C.data} />
      <div style={{ position: "absolute", left: CX + 7 * 58 + 8, top: 222 }}>
        <Cells x={0} y={0} values={[word.slice(-1)]} cellW={54} gap={4} h={52} hot={[0]} tone={C.warn} />
      </div>
      <div style={{ position: "absolute", left: CX + 7 * 58 + 8, top: 280, width: 54, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.warn }}>
        校验位
      </div>

      {st >= 1 ? (
        <div style={{ position: "absolute", left: CX, top: 316, fontFamily: F.ui, fontSize: 13, color: C.ink2 }}>
          数据里 1 的个数：<b style={{ fontFamily: F.mono, color: C.data }}>4</b> 个（偶数）
        </div>
      ) : null}

      {st >= 2 ? (
        <Tbl
          x={CX}
          y={356}
          w={760}
          cols={[0.26, 0.24, 0.2, 0.3]}
          head={["校验方式", "数据中 1 的个数", "校验位", "接收端判定"]}
          rows={[
            ["奇校验", "偶数 4", "1", "总数为奇 → 对"],
            ["奇校验", "奇数 5", "0", "总数不是奇 → 错"],
            ["偶校验", "奇数 5", "1", "总数为偶 → 对"],
            ["偶校验", "偶数 4", "0", "总数不是偶 → 错"],
          ]}
          hot={st >= 3 ? 0 : -1}
          fs={12.5}
          rowH={38}
        />
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={520} w={760} tone={C.warn} title="校验位不表示奇偶">
          它只负责把「数据 + 校验位」里 1 的总数凑成约定值。数据已经是奇数个 1，奇校验就补 0。
        </Note>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 606, display: "flex", gap: 12 }}>
          <div style={{ padding: "10px 16px", borderRadius: 7, background: C.okBg, border: `1px solid ${C.ok}44`, fontFamily: F.mono, fontSize: 13, color: C.ok }}>
            检出：1 / 3 / 5 位错
          </div>
          <div style={{ padding: "10px 16px", borderRadius: 7, background: C.warnBg, border: `1px solid ${C.warn}44`, fontFamily: F.mono, fontSize: 13, color: C.warn }}>
            漏检：2 / 4 位错
          </div>
          <div style={{ padding: "10px 16px", borderRadius: 7, background: "#FDECEC", border: `1px solid ${C.bad}44`, fontFamily: F.mono, fontSize: 13, color: C.bad }}>
            不能纠错
          </div>
        </div>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={690} w={760} tone={C.bad} title="为什么漏检偶数位">
          两位同时翻转，1 的个数可能不变，校验位的约束依然成立——它只知道「总数对不对」，不知道「谁错了」。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 模 2 除法
// --------------------------------------------------------------------------
const divide = (dividend: string, divisor: string) => {
  const w = dividend.split("");
  const rows: { indent: number; bits: string }[] = [];
  for (let i = 0; i + divisor.length <= w.length; i += 1) {
    if (w[i] === "1") {
      rows.push({ indent: i, bits: divisor });
      for (let j = 0; j < divisor.length; j += 1) w[i + j] = w[i + j] === divisor[j] ? "0" : "1";
    }
  }
  return { rows, rem: w.join("").slice(-(divisor.length - 1)) };
};

const DIVIDEND = "101000110100000";
const DIVISOR = "110101";

const Division: React.FC<{ x: number; y: number; charW?: number; fs?: number; upto?: number }> = ({ x, y, charW = 12, fs = 17, upto = 99 }) => {
  const { rows, rem } = divide(DIVIDEND, DIVISOR);
  const lineH = fs * 1.75;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: F.mono, fontSize: fs, lineHeight: `${lineH}px`, letterSpacing: 0 }}>
      <div style={{ position: "relative" }}>
        <span style={{ color: C.ink4 }}>{DIVISOR}</span>
        <span style={{ color: C.ink4, margin: "0 8px" }}>)</span>
        <span style={{ color: C.ink }}>{DIVIDEND}</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ position: "relative", height: lineH }}>
          <span style={{ position: "absolute", left: (r.indent + DIVISOR.length + 1) * charW, color: i < upto ? C.data : C.ink4, fontWeight: i < upto ? 700 : 400 }}>{r.bits}</span>
          {i < upto ? (
            <span style={{ position: "absolute", left: (r.indent + DIVISOR.length + 1) * charW, top: lineH - 3, width: r.bits.length * charW, height: 2, background: C.data, opacity: 0.35 }} />
          ) : null}
        </div>
      ))}
      <div style={{ marginTop: 6, color: C.ctrl, fontWeight: 700 }}>余数 {rem}</div>
    </div>
  );
};

export const VMod2: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="模 2 除法" sub="XOR · NO BORROW" badge={<Chip x={1330} y={160} text="110101" w={90} />} />

      <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        被除数 = 数据 + 五个 0　·　除数 = 生成多项式 110101
      </div>
      <Division x={CX} y={230} upto={st >= 4 ? 99 : Math.max(1, st)} />

      <div style={{ position: "absolute", left: 1030, top: 210, width: 378 }}>
        <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>每一步只做两件事</div>
        {[
          { t: "看最高位", d: "是 1 就异或除数，是 0 就跳过" },
          { t: "异或", d: "1⊕1=0，1⊕0=1，不进位不借位" },
          { t: "右移一位", d: "把窗口往前挪一格，继续" },
          { t: "收尾", d: "剩下的 r−1 位就是余数" },
        ].map((k, i) => (
          <div
            key={k.t}
            style={{
              marginTop: 10,
              padding: "10px 12px",
              borderRadius: 7,
              background: st >= i ? `${C.data}0C` : "#F8FAFC",
              border: `1px solid ${st >= i ? `${C.data}44` : C.line}`,
              opacity: st >= i ? 1 : 0.5,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: st >= i ? C.data : C.ink4 }}>
              {i + 1} · {k.t}
            </div>
            <div style={{ marginTop: 3, fontFamily: F.ui, fontSize: 12, color: C.ink2 }}>{k.d}</div>
          </div>
        ))}
      </div>

      {st >= 2 ? (
        <Note x={CX} y={760} w={760} tone={C.warn} title="和十进制长除法的唯一区别">
          减法换成按位异或。没有借位，所以每一步都能独立算，硬件一个异或门就够。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// CRC 发送方
// --------------------------------------------------------------------------
const MSG = "1010001101";
const FRAME = "101000110101110";
const FCS = "01110";

export const VCrcTx: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const steps = [
    { t: "约定生成多项式", v: "x⁵+x⁴+x²+1 → 110101", at: 0, tone: C.data },
    { t: "末尾补 k−1 个 0", v: "1010001101 → 101000110100000", at: 2, tone: C.ctrl },
    { t: "模 2 除法求余", v: "余数 = 01110（5 位）", at: 3, tone: C.warn },
    { t: "余数接在原数据后", v: "1010001101 + 01110", at: 5, tone: C.ok },
  ];
  return (
    <>
      <Head title="CRC · 发送方" sub="GENERATE FCS" badge={<Chip x={1320} y={160} text="k = 6 位" w={88} />} />

      {steps.map((k, i) => (
        <Card key={k.t} x={CX} y={206 + i * 108} w={CW} h={94} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <div style={{ fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: k.tone }}>0{i + 1}</div>
            <div style={{ fontFamily: F.ui, fontSize: 14.5, fontWeight: 700, color: C.ink }}>{k.t}</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 13, color: C.ink2 }}>{k.v}</div>
          </div>
        </Card>
      ))}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 664, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>最终发出的一帧</div>
          <div style={{ position: "absolute", left: CX, top: 684, display: "flex", gap: 10 }}>
            <BitString x={0} y={0} bits={MSG} cellW={22} hot={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} tone={C.data} />
            <BitString x={MSG.length * 24 + 10} y={0} bits={FCS} cellW={22} hot={[0, 1, 2, 3, 4]} tone={C.warn} />
          </div>
          <div style={{ position: "absolute", left: CX, top: 736, display: "flex", gap: 10, fontFamily: F.mono, fontSize: 10.5 }}>
            <span style={{ color: C.data }}>← 原始数据 10 位</span>
            <span style={{ color: C.warn, marginLeft: 130 }}>← FCS 5 位</span>
          </div>
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={772} w={CW} tone={C.warn} title="别搞混">
          发出去的是「原始数据 + 余数」，不是「补了五个 0 的那个数」。余数正好占掉那五个 0 的位置。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// CRC 接收方
// --------------------------------------------------------------------------
export const VCrcRx: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="CRC · 接收方" sub="CHECK REMAINDER" badge={<Chip x={1320} y={160} text="再除一次" w={88} />} />

      <div style={{ position: "absolute", left: CX, top: 202, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>收到的整帧（数据 + FCS），不补零</div>
      <div style={{ position: "absolute", left: CX, top: 222, display: "flex", gap: 10 }}>
        <BitString x={0} y={0} bits={MSG} cellW={22} tone={C.data} />
        <BitString x={MSG.length * 24 + 10} y={0} bits={FCS} cellW={22} tone={C.warn} />
      </div>

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 300, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>用同一个 110101 再做一次模 2 除法</div>
          <div style={{ position: "absolute", left: CX, top: 322, fontFamily: F.mono, fontSize: 18, color: C.ink }}>
            <span style={{ color: C.ink4 }}>110101 )</span> {FRAME}
            <span style={{ color: C.ok, marginLeft: 18, fontWeight: 700 }}>余数 00000</span>
          </div>
        </>
      ) : null}

      {st >= 2 ? (
        <>
          <Card x={CX} y={386} w={430} h={140} tone={C.ok} hot>
            <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: C.ok }}>余数 = 0</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 13, lineHeight: 1.5, color: C.ink2 }}>
              没检测到错误，剥掉尾部 5 位，把数据交给网络层。
            </div>
          </Card>
          <Card x={CX + 448} y={386} w={430} h={140} tone={C.bad} hot={st >= 3}>
            <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: C.bad }}>余数 ≠ 0</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 13, lineHeight: 1.5, color: C.ink2 }}>
              判定这一帧在传输中被破坏，直接丢弃，等发送方超时重传。
            </div>
          </Card>
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={556} w={CW} tone={C.ctrl} title="为什么整帧除完一定是 0">
          FCS 就是「数据 × 2^(k−1) 除以 G」的余数，再拼回去正好能被 G 整除——这是构造出来的性质，不是巧合。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={644} w={CW} tone={C.data} title="另一种等价写法">
          只取数据部分补 5 个 0 重算，再把结果和收到的 FCS 比。两种做法等价，考场上写哪种都给分。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 736, padding: "10px 14px", borderRadius: 7, background: C.ink, color: "#fff", fontFamily: F.mono, fontSize: 12 }}>
          下一集 · 海明码与滑动窗口
        </div>
      ) : null}
    </>
  );
};
