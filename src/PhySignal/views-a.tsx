import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note, Tbl } from "../shared/ls/box";
import { Tag } from "../shared/ls/ui";
import { DelayBar, Formula, Pipe } from "./parts";

// ==========================================================================
// 视图 1~4：接口特性 / 码元 / 速率 / 时延
// ==========================================================================

const IFACES = [
  { t: "机械特性", a: "接口形状：RJ45、USB", b: "引脚数量与排列顺序、线缆类型", tone: C.data },
  { t: "电气特性", a: "多高算 1，多低算 0", b: "电压幅值、传输速率、距离、上升沿", tone: C.addr },
  { t: "功能特性", a: "每个脚干什么", b: "Tx 发、Rx 收、RTS/CTS 握手", tone: C.ctrl },
  { t: "过程特性", a: "信号怎么配合", b: "起止方式、同步机制、串行还是并行", tone: C.ok },
];

export const VIFace: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="物理层只认电平和光" sub="PHYSICAL LAYER" badge={<Tag tone="mute">四类接口特性</Tag>} />

      {IFACES.map((k, i) => (
        <Card key={k.t} x={CX + (i % 2) * 464} y={210 + Math.floor(i / 2) * 172} w={448} h={152} tone={k.tone} hot={st >= 3 + i} dim={st < 3 + i}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{k.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.a}</div>
          </div>
          <div style={{ marginTop: 12, fontFamily: F.ui, fontSize: 13, lineHeight: 1.6, color: C.ink3 }}>{k.b}</div>
        </Card>
      ))}

      {st >= 6 ? (
        <Note x={CX} y={566} w={CW} tone={C.warn} title="一句话">
          上面四样，全是"接上就能用"的前提：形状对得上、电平认得清、每根线有分工、先后有次序。再往上的东西，物理层一概不管。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 672, display: "flex", gap: 10 }}>
          {[
            { t: "量指标", d: "码元 · 时延", tone: C.data },
            { t: "算极限", d: "奈氏 · 香农", tone: C.ctrl },
            { t: "换波形", d: "编码 · 调制", tone: C.ok },
          ].map((k) => (
            <div key={k.t} style={{ width: 288, height: 44, borderRadius: 8, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</span>
              <span style={{ fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.d}</span>
            </div>
          ))}
          <div style={{ width: 128 }} />
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 码元：一个脉冲装几个比特
// --------------------------------------------------------------------------
const AMPS = [
  { h: 30, bits: "00", name: "低" },
  { h: 62, bits: "01", name: "中" },
  { h: 94, bits: "10", name: "高" },
  { h: 126, bits: "11", name: "很高" },
];

export const VSymbol: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const base = 520;
  return (
    <>
      <Head title="一个脉冲能装几个比特" sub="SYMBOL · BAUD" badge={<Tag tone="mute">V 种状态 → log₂V bit</Tag>} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        码元 = 一个脉冲；每个脉冲取哪一种振幅，就决定了它携带的比特
      </div>

      {AMPS.map((a, i) => {
        const x = CX + 26 + i * 108;
        const on = st >= 4 + i;
        return (
          <React.Fragment key={a.bits}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: base - a.h,
                width: 68,
                height: a.h,
                background: on ? `${C.data}2A` : "#F1F5FA",
                border: `1.5px solid ${on ? C.data : C.line2}`,
                boxSizing: "border-box",
              }}
            />
            <div style={{ position: "absolute", left: x, top: base - a.h - 22, width: 68, textAlign: "center", fontFamily: F.ui, fontSize: 10.5, color: C.ink4 }}>{a.name}</div>
            <div style={{ position: "absolute", left: x, top: base + 8, width: 68, textAlign: "center", fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: on ? C.data : C.ink4 }}>{a.bits}</div>
            <div style={{ position: "absolute", left: x, top: base + 30, width: 68, textAlign: "center", fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>2 bit</div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: CX, top: base, width: 452, height: 2, background: C.line2 }} />

      {st >= 8 ? (
        <div style={{ position: "absolute", left: CX, top: 586, fontFamily: F.ui, fontSize: 12.5, lineHeight: 1.6, color: C.ink2, width: 452 }}>
          四个振幅就是四种状态，log₂4 = 2，一个脉冲送两个比特。八种状态就是 3 个比特，十六种是 4 个。
        </div>
      ) : null}

      {st >= 2 ? (
        <>
          {/* 标题和表格都放顶层：Tbl 自己是绝对定位，套进 absolute 容器会被再偏移一次 */}
          <div style={{ position: "absolute", left: CX + 500, top: 196, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>四个名词</div>
          <Tbl
            x={CX + 500}
            y={232}
            w={412}
            cols={[0.34, 0.66]}
            head={["名词", "是什么"]}
            rows={[
              ["信道", "信息传输的媒介或路径"],
              ["信号", "载有信息的物理现象"],
              ["信源", "发送信息的设备"],
              ["信宿", "接收信息的设备"],
            ]}
            hot={st >= 1 ? 0 : -1}
            fs={12}
            rowH={38}
          />
        </>
      ) : null}

      {st >= 9 ? <Formula x={CX + 500} y={470} w={412} text="比特率 = 波特率 × log₂V" sub="2000 波特、四电平 → 4000 bit/s" tone={C.ctrl} hot size={17} /> : null}

      {st >= 9 ? (
        <Note x={CX + 500} y={580} w={412} tone={C.data} title="别数错">
          波特率数的是"每秒几个码元"，比特率数的是"每秒几个比特"。两者只在 V = 2 时相等。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 速率：带宽两个含义 + 吞吐量
// --------------------------------------------------------------------------
export const VRate: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="带宽的两个含义" sub="RATE · BANDWIDTH" badge={<Tag tone="mute">吞吐量 ≤ 带宽</Tag>} />

      <Card x={CX} y={200} w={448} h={132} tone={C.addr} hot={st >= 1}>
        <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>通信里：频率范围</div>
        <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.addr }}>单位 Hz</div>
        <div style={{ marginTop: 6, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>一条线路能通过的频率有多宽</div>
      </Card>

      <Card x={CX + 464} y={200} w={448} h={132} tone={C.data} hot={st >= 2}>
        <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>计算机网络里：速率</div>
        <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.data }}>单位 bit/s</div>
        <div style={{ marginTop: 6, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>数字信道能跑到的最高数据率</div>
      </Card>

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 372, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>带宽与吞吐量</div>

          <div style={{ position: "absolute", left: CX + 96, top: 412, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>带宽</div>
          <div style={{ position: "absolute", left: CX + 150, top: 404, width: 620, height: 26, background: `${C.data}18`, border: `1.5px solid ${C.data}55`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: CX + 780, top: 407, fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: C.data }}>100 Mb/s</div>

          <div style={{ position: "absolute", left: CX + 96, top: 456, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>吞吐量</div>
          <div style={{ position: "absolute", left: CX + 150, top: 448, width: 620, height: 26, background: "#F4F7FB", border: `1.5px solid ${C.line}`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: CX + 150, top: 448, width: st >= 5 ? 434 : 0, height: 26, background: `${C.warn}33`, border: `1.5px solid ${C.warn}88`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: CX + 780, top: 451, fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: C.warn }}>70 Mb/s</div>
        </>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={504} w={620} tone={C.warn} title="一句话区分">
          带宽是理论上的车道数，吞吐量是实际跑出来的车流——拥塞、协议开销、设备性能都会把它压下来。
        </Note>
      ) : null}

      {st >= 3 ? (
        <Card x={CX + 660} y={372} w={252} h={156} tone={C.ctrl} hot={st >= 3}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>100 Mb/s 是多少</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, lineHeight: 1.9, color: C.ink2 }}>
            100 Mbit = 10⁸ bit
            <br />= 12.5 MB
          </div>
          <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>除 8 才是字节</div>
        </Card>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={640} w={CW} tone={C.bad} title="单位的坑">
          速率里 k = 10³、M = 10⁶、G = 10⁹；而存储容量里的 K 常常是 2¹⁰ = 1024。答题先看清问的是速率还是容量。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 时延：四段 + 管道
// --------------------------------------------------------------------------
export const VDelay: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="时延拆成四段" sub="DELAY · BDP" badge={<Tag tone="mute">总时延 = 四段之和</Tag>} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        一个分组从一端到另一端，路上花的时间
      </div>

      <DelayBar
        x={CX}
        y={230}
        w={CW}
        segs={[
          { w: 3, name: "发送时延", tone: C.data },
          { w: 3, name: "传播时延", tone: C.addr },
          { w: 1, name: "处理时延", tone: C.ctrl },
          { w: 1.4, name: "排队时延", tone: C.warn },
        ]}
        hot={st >= 1 && st <= 4 ? st - 1 : -1}
      />

      {st >= 2 ? <Formula x={CX} y={306} w={448} text="发送 = 数据量 / 发送速率" sub="取决于分组长度和网卡速率" tone={C.data} hot={st === 1} size={16} /> : null}
      {st >= 3 ? <Formula x={CX + 464} y={306} w={448} text="传播 = 距离 / 传播速度" sub="取决于线路长度，与分组大小无关" tone={C.addr} hot={st === 2} size={16} /> : null}

      {st >= 4 ? (
        <Note x={CX} y={404} w={CW} tone={C.warn} title="最容易混的两个">
          发送时延是"把比特推上链路"，传播时延是"比特在路上跑"。分组再大，传播时延也不变；链路再长，发送时延也不变。
        </Note>
      ) : null}

      {st >= 7 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 512, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>把链路想成一根管子</div>
          <Pipe x={CX} y={540} w={600} thick={64} cells={6} tone={C.addr} label="长度 = 传播时延　粗细 = 带宽　格数 = 时延带宽积" />
          <div style={{ position: "absolute", left: CX + 620, top: 530, fontFamily: F.mono, fontSize: 11.5, lineHeight: 1.9, color: C.ink3 }}>
            <div style={{ color: C.ink4, fontSize: 10 }}>一格 = 一个比特</div>
            <div style={{ color: C.addr, fontWeight: 700 }}>6 格 = 6 bit</div>
            <div style={{ fontSize: 10.5 }}>这就是"以比特为单位的链路长度"</div>
          </div>
        </>
      ) : null}

      {st >= 8 ? <Formula x={CX} y={680} w={600} text="时延带宽积 = 传播时延 × 带宽" sub="3000 km 光纤、1 Gb/s → 15 ms × 10⁹ = 15 Mbit" tone={C.ctrl} hot size={16} /> : null}

      {st >= 6 ? (
        <Note x={CX + 620} y={680} w={292} tone={C.data} title="还有两段">
          处理时延在路由器里查表校验，排队时延在队列里等，考试通常忽略。
        </Note>
      ) : null}
    </>
  );
};
