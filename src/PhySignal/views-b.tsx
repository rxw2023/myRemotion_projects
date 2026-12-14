import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note, Tbl } from "../shared/ls/box";
import { Tag } from "../shared/ls/ui";
import { Constellation, Formula, SCHEMES, Sine, Wave } from "./parts";

// ==========================================================================
// 视图 5~9：奈奎斯特 / 香农 / 五种编码 / 四种调制 / 收口
// ==========================================================================

export const VNyquist: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="无噪声：奈奎斯特" sub="NYQUIST" badge={<Tag tone="mute">理想低通信道</Tag>} />

      <Formula x={CX} y={204} w={592} text="C = 2W · log₂V" sub="W 是带宽（Hz），V 是码元的电平数（状态数）" tone={C.data} hot={st >= 2} size={28} />

      {st >= 3 ? (
        <Card x={CX + 616} y={204} w={296} h={126} tone={C.addr} hot>
          <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>2W 是从哪来的</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12.5, lineHeight: 1.85, color: C.ink2 }}>
            带宽 W 的理想低通信道
            <br />
            每秒最多 <b style={{ color: C.addr }}>2W</b> 个码元
            <br />
            <span style={{ fontSize: 10.5, color: C.ink4 }}>波特率上限，记结论即可</span>
          </div>
        </Card>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 392, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三步算完</div>
          {[
            { no: "1", t: "定带宽 W", d: "题目给的频率范围，单位换成 Hz", tone: C.data },
            { no: "2", t: "数电平 V", d: "几种振幅 / 几种状态，取 log₂", tone: C.addr },
            { no: "3", t: "相乘", d: "2W × log₂V，单位 bit/s", tone: C.ctrl },
          ].map((k, i) => (
            <div
              key={k.no}
              style={{
                position: "absolute",
                left: CX + i * 308,
                top: 418,
                width: 296,
                height: 104,
                borderRadius: 9,
                border: `1.5px solid ${st >= 4 + i ? k.tone : C.line}`,
                background: st >= 4 + i ? `${k.tone}0C` : "#fff",
                boxSizing: "border-box",
                padding: "12px 14px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, background: st >= 4 + i ? k.tone : "#E6ECF5", color: st >= 4 + i ? "#fff" : C.ink4, fontFamily: F.mono, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>{k.no}</div>
                <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</div>
              </div>
              <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11, color: C.ink4, lineHeight: 1.5 }}>{k.d}</div>
            </div>
          ))}
        </>
      ) : null}

      {st >= 6 ? (
        <Card x={CX} y={572} w={520} h={126} tone={C.ok} hot={st >= 6}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>例：W = 3 kHz，四电平</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 13.5, fontWeight: 700, color: C.ink }}>
            C = 2 × 3000 × log₂4 = 12000 bit/s
          </div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11, color: C.ok }}>波特率 6000 波特，每波特 2 bit</div>
        </Card>
      ) : null}

      {st >= 7 ? (
        <Note x={CX + 540} y={572} w={372} tone={C.warn} title="它的前提">
          只跟带宽和电平数有关，跟噪声无关——因为它假设信道是理想的、没有噪声。
        </Note>
      ) : null}
    </>
  );
};

export const VShannon: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="有噪声：香农" sub="SHANNON" badge={<Tag tone="mute">跟电平数无关</Tag>} />

      <Formula x={CX} y={204} w={592} text="C = W · log₂(1 + S/N)" sub="S/N 是信噪比，功率之比，不是分贝" tone={C.ctrl} hot={st >= 1} size={28} />

      {st >= 3 ? (
        <Card x={CX + 616} y={204} w={296} h={126} tone={C.warn} hot>
          <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>为什么没有 V</div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, lineHeight: 1.7, color: C.ink2 }}>
            噪声把电平糊成一团，你能分辨几档，是噪声说了算，不是你想分几档就分几档。
          </div>
        </Card>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 392, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>分贝换回比值</div>
          <Tbl
            x={CX}
            y={418}
            w={520}
            cols={[0.34, 0.32, 0.34]}
            head={["题目给", "换算式", "S/N 比值"]}
            rows={[
              ["10 dB", "10^(10/10)", "10"],
              ["20 dB", "10^(20/10)", "100"],
              ["30 dB", "10^(30/10)", "1000"],
            ]}
            hot={st >= 6 ? 2 : -1}
            fs={12}
            rowH={40}
          />
          <div style={{ position: "absolute", left: CX, top: 618, fontFamily: F.mono, fontSize: 12, color: C.ink3 }}>dB = 10 · log₁₀(S/N)</div>
        </>
      ) : null}

      {st >= 8 ? (
        <Card x={CX + 560} y={392} w={352} h={180} tone={C.ok} hot>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>例：W = 3 kHz，30 dB</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: C.ink, lineHeight: 1.7 }}>
            S/N = 1000
            <br />
            C = 3000 × log₂1001
            <br />≈ 30 kbit/s
          </div>
        </Card>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={668} w={CW} tone={C.data} title="两条定理怎么分工">
          无噪声用奈氏，有噪声用香农；两个条件都给，就都算一遍取小的那个——实际能跑到的速率，是两条上限里更紧的那条。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 五种编码：同一串比特，五行波形
// --------------------------------------------------------------------------
const BITS = "10110";

export const VEncode: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const X0 = CX + 168;
  const W0 = 742;
  const H0 = 46;
  const top = 246;
  const gap = 100;
  const hot = st >= 4 && st <= 5 ? 0 : st === 6 || st === 7 ? 2 : st === 8 ? 3 : st === 9 || st === 10 ? 4 : -1;

  return (
    <>
      <Head title="同一串比特，五种波形" sub="LINE CODING" badge={<Tag tone="mute">10110</Tag>} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        编码：数字 → 另一种数字波形；调制：数字 → 模拟波形
      </div>

      {st >= 3
        ? BITS.split("").map((b, i) => (
            <div
              key={`b${i}`}
              style={{ position: "absolute", left: X0 + (i * W0) / BITS.length, top: 224, width: W0 / BITS.length, textAlign: "center", fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: C.ink3 }}
            >
              {b}
            </div>
          ))
        : null}

      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
        {SCHEMES.map((sc, i) => (
          <Wave
            key={sc.key}
            bits={BITS}
            scheme={sc.key}
            x={X0}
            y={top + i * gap}
            w={W0}
            h={H0}
            tone={sc.tone}
            reveal={st >= 3 ? BITS.length : 0}
            grid
            fade={st >= 3 ? 1 : 0}
          />
        ))}
      </svg>

      {SCHEMES.map((sc, i) => (
        <React.Fragment key={`l${sc.key}`}>
          <div style={{ position: "absolute", left: CX, top: top + i * gap - 8, fontFamily: F.ui, fontSize: 12.5, fontWeight: hot === i ? 800 : 600, color: hot === i ? sc.tone : C.ink2, opacity: st >= 3 ? 1 : 0.35 }}>{sc.name}</div>
          <div style={{ position: "absolute", left: CX, top: top + i * gap + 14, fontFamily: F.mono, fontSize: 10, color: C.ink4, opacity: st >= 3 ? 1 : 0.35 }}>{sc.sub}</div>
          {i === 0 ? <div style={{ position: "absolute", left: CX - 74, top: top - 2, fontFamily: F.mono, fontSize: 9, color: C.ink4 }}>初值 0</div> : null}
        </React.Fragment>
      ))}

      {st >= 10 ? (
        <Note x={CX} y={714} w={560} tone={C.ctrl} title="差分编码要先钉初值">
          NRZI 与差分曼彻斯特只编码"跳不跳"，不编码"高还是低"。第一个电平必须预先给定，换一个初值，整条波形上下翻转，但数据照样能解对。
        </Note>
      ) : null}

      {st >= 11 ? (
        <Card x={CX + 580} y={714} w={332} h={68} tone={C.warn} hot>
          <div style={{ fontFamily: F.mono, fontSize: 11.5, lineHeight: 1.6, color: C.ink2 }}>
            曼彻斯特：1 bit 要两个波形周期
            <br />
            <span style={{ color: C.warn }}>波特率翻倍 · 效率 50% · 换来自同步</span>
          </div>
        </Card>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 四种调制
// --------------------------------------------------------------------------
const MODS = [
  { key: "ask" as const, name: "ASK 调幅度", sub: "有载波 1，无载波 0", tone: C.data },
  { key: "fsk" as const, name: "FSK 调频率", sub: "疏 = 0，密 = 1", tone: C.addr },
  { key: "psk" as const, name: "PSK 调相位", sub: "0° / 180°", tone: C.ctrl },
];

export const VMod: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="调制：搬到载波上" sub="MODULATION" badge={<Tag tone="mute">无线才需要</Tag>} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        比特 1 0 1 1 0 · 载波被改的是哪一个量，就是哪一种调制
      </div>

      {MODS.map((m, i) => (
        <Card key={m.key} x={CX + (i % 2) * 464} y={224 + Math.floor(i / 2) * 188} w={448} h={172} tone={m.tone} hot={st >= 1 + i} dim={st < 1 + i}>
          <div style={{ fontFamily: F.ui, fontSize: 13.5, fontWeight: 700, color: C.ink }}>{m.name}</div>
          <div style={{ marginTop: 3, fontFamily: F.mono, fontSize: 10, color: m.tone }}>{m.sub}</div>
        </Card>
      ))}

      {MODS.map((m, i) => (
        <Sine key={`w${m.key}`} bits="10110" kind={m.key} x={CX + (i % 2) * 464 + 16} y={224 + Math.floor(i / 2) * 188 + 64} w={416} h={86} tone={m.tone} />
      ))}

      {st >= 4 ? (
        <Card x={CX + 464} y={412} w={448} h={172} tone={C.ok} hot={st >= 4}>
          <div style={{ fontFamily: F.ui, fontSize: 13.5, fontWeight: 700, color: C.ink }}>QAM 调幅度和相位</div>
          <div style={{ marginTop: 3, fontFamily: F.mono, fontSize: 10, color: C.ok }}>16 个格点 = 4 bit / 码元</div>
        </Card>
      ) : null}

      {st >= 4 ? <Constellation x={CX + 464 + 232} y={412 + 26} size={132} n={16} tone={C.ok} hot={st >= 5 ? 5 : -1} /> : null}

      {st >= 6 ? (
        <Note x={CX} y={650} w={CW} tone={C.ctrl} title="一句话">
          ASK 看大小，FSK 看疏密，PSK 看正反，QAM 两个都看。改的状态越多，一个码元带的比特越多，但也越怕噪声。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 收口
// --------------------------------------------------------------------------
export const VSum: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="三句话收口" sub="SUMMARY" badge={<Tag tone="mute">20 个考点</Tag>} />

      {[
        { t: "量指标", d: "码元 · 波特 · 比特率 · 带宽 · 时延", tone: C.data, at: 1 },
        { t: "算极限", d: "无噪声奈氏，有噪声香农，都给取小的", tone: C.ctrl, at: 2 },
        { t: "换波形", d: "有线五种编码，无线四种调制", tone: C.ok, at: 3 },
      ].map((k, i) => (
        <Card key={k.t} x={CX} y={208 + i * 104} w={CW} h={88} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: k.tone, width: 60 }}>第 {i + 1} 句</div>
            <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{k.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 11.5, color: C.ink3 }}>{k.d}</div>
          </div>
        </Card>
      ))}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 546, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三个易错点</div>
          {[
            { n: "1", t: "2W 里的 W 是带宽，log₂V 里的 V 是电平数", at: 6 },
            { n: "2", t: "信噪比给的是分贝，进公式前要换回比值", at: 7 },
            { n: "3", t: "曼彻斯特的波特率是比特率的两倍", at: 8 },
          ].map((k, i) => (
            <div
              key={k.n}
              style={{
                position: "absolute",
                left: CX,
                top: 578 + i * 54,
                width: 660,
                height: 40,
                borderRadius: 7,
                border: `1.5px solid ${st >= k.at ? `${C.bad}55` : C.line}`,
                background: st >= k.at ? "#FDECEC" : "#fff",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                gap: 10,
                paddingLeft: 12,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: st >= k.at ? C.bad : C.ink4 }}>{k.n}</span>
              <span style={{ fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>{k.t}</span>
            </div>
          ))}
        </>
      ) : null}

      {st >= 9 ? (
        <Card x={CX + 692} y={578} w={220} h={150} tone={C.addr} hot>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>下一集</div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink, lineHeight: 1.6 }}>
            交换方式
            <br />
            物理层设备
          </div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10, color: C.addr }}>电路 / 报文 / 分组</div>
        </Card>
      ) : null}
    </>
  );
};
