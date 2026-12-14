import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NS, PSView } from "./state";
import { VDelay, VIFace, VRate, VSymbol } from "./views-a";
import { VEncode, VMod, VNyquist, VShannon, VSum } from "./views-b";

// ==========================================================================
// SignalLab · 物理层第 1 集《信号》
//
// 同一套 Living Screencast 语言，第四台软件：
//   BusLab（总线）→ PacketLab（报文）→ FrameLab（帧）→ SignalLab（信号）
// 九个 tab：特性 / 码元 / 速率 / 时延 / 奈氏 / 香农 / 编码 / 调制 / 收口
// ==========================================================================

const TABS = ["特性", "码元", "速率", "时延", "奈氏", "香农", "编码", "调制", "收口"];

const TITLES: Record<PSView, { title: string; sub: string }> = {
  iface: { title: "物理层只认电平和光", sub: "PHYSICAL LAYER" },
  symbol: { title: "一个脉冲能装几个比特", sub: "SYMBOL · BAUD" },
  rate: { title: "带宽的两个含义", sub: "RATE · BANDWIDTH" },
  delay: { title: "时延拆成四段", sub: "DELAY · BDP" },
  nyquist: { title: "无噪声：奈奎斯特", sub: "NYQUIST" },
  shannon: { title: "有噪声：香农", sub: "SHANNON" },
  encode: { title: "同一串比特，五种波形", sub: "LINE CODING" },
  mod: { title: "调制：搬到载波上", sub: "MODULATION" },
  sum: { title: "三句话收口", sub: "SUMMARY" },
};

const VIEWS: Record<PSView, React.FC<{ s: NS }>> = {
  iface: VIFace,
  symbol: VSymbol,
  rate: VRate,
  delay: VDelay,
  nyquist: VNyquist,
  shannon: VShannon,
  encode: VEncode,
  mod: VMod,
  sum: VSum,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 56;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>本集 20 · 全章 30</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(<div key={`${k.code}-g`} style={{ position: "absolute", left: 18, top: y - 2, width: COL.list.w - 36, height: 1, background: C.line }} />);
          y += 6;
        }
        const done = i < upto;
        const now = i === upto;
        items.push(
          <div
            key={k.code}
            style={{
              position: "absolute",
              left: 10,
              top: y,
              width: COL.list.w - 20,
              height: 21,
              borderRadius: 4,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 6,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 26, fontFamily: F.mono, fontSize: 9, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 10.5, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500, whiteSpace: "nowrap" }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 4, fontFamily: F.mono, fontSize: 9, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 22;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
    </div>
  );
};

const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 40, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 104, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<PSView, { k: string; v: string; tone?: string }[]> = {
  iface: [
    { k: "机械", v: "形状 · 引脚" },
    { k: "电气", v: "电压 · 速率" },
    { k: "功能", v: "每个脚干什么" },
    { k: "过程", v: "先后次序" },
  ],
  symbol: [
    { k: "码元", v: "一个脉冲" },
    { k: "波特率", v: "码元 / 秒" },
    { k: "比特率", v: "波特率 × log₂V", tone: C.ctrl },
    { k: "V = 2", v: "两者相等" },
  ],
  rate: [
    { k: "带宽（通信）", v: "Hz" },
    { k: "带宽（网络）", v: "bit/s", tone: C.data },
    { k: "吞吐量", v: "实际速率 ≤ 带宽" },
    { k: "100 Mb/s", v: "12.5 MB/s" },
  ],
  delay: [
    { k: "发送", v: "数据量 / 速率" },
    { k: "传播", v: "距离 / 光速", tone: C.addr },
    { k: "处理 + 排队", v: "通常忽略" },
    { k: "时延带宽积", v: "传播 × 带宽", tone: C.ctrl },
  ],
  nyquist: [
    { k: "条件", v: "无噪声 · 带宽有限" },
    { k: "公式", v: "C = 2W·log₂V" },
    { k: "2W", v: "波特率上限" },
    { k: "例", v: "3kHz 四电平 → 12 kbps" },
  ],
  shannon: [
    { k: "条件", v: "有噪声 · 带宽有限" },
    { k: "公式", v: "C = W·log₂(1+S/N)" },
    { k: "30 dB", v: "S/N = 1000" },
    { k: "例", v: "3kHz 30dB → 30 kbps" },
  ],
  encode: [
    { k: "RZ", v: "1 是半高半零" },
    { k: "NRZ", v: "1 高 0 低" },
    { k: "NRZI", v: "0 变 1 不变", tone: C.ctrl },
    { k: "曼彻斯特", v: "中间必跳" },
    { k: "差分曼彻斯特", v: "0 不变 1 变" },
  ],
  mod: [
    { k: "ASK", v: "幅度" },
    { k: "FSK", v: "频率" },
    { k: "PSK", v: "相位" },
    { k: "QAM", v: "幅度 + 相位", tone: C.ok },
    { k: "16QAM", v: "4 bit / 码元" },
  ],
  sum: [
    { k: "指标", v: "码元 · 带宽 · 时延" },
    { k: "上限", v: "奈氏 / 香农" },
    { k: "波形", v: "编码 / 调制" },
    { k: "本集", v: "20 个考点" },
  ],
};

const FOOTNOTES: Record<PSView, string> = {
  iface: "形状对得上 · 电平认得清 · 每根线有分工 · 先后有次序",
  symbol: "比特率 = 波特率 × log₂V（V = 2 时两者相等）",
  rate: "带宽是上限，吞吐量是实测；速率用 10³，容量用 2¹⁰",
  delay: "发送看长度，传播看距离；时延带宽积 = 传播时延 × 带宽",
  nyquist: "无噪声：C = 2W · log₂V，只看带宽和电平数",
  shannon: "有噪声：C = W · log₂(1 + S/N)，S/N 要用比值不用分贝",
  encode: "编码靠波形，差分靠跳变；曼彻斯特中间必跳，能自同步",
  mod: "ASK 幅度 · FSK 频率 · PSK 相位 · QAM 两个都改",
  sum: "量指标 → 算极限 → 换波形；下一集讲交换方式与物理层设备",
};

const FootNote: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.canvas.x + 24, top: 800, width: 700 }}>
    <div style={{ height: 1, background: C.line }} />
    <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 11.5, color: C.ink3, letterSpacing: 0.2 }}>{FOOTNOTES[s.view]}</div>
  </div>
);

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={56 + i * 42} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 320, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>合集</div>
    <div style={{ position: "absolute", left: 20, top: 340, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="data">第 1 集 信号</Tag>
      <Tag tone="addr">第 2 集 交换</Tag>
    </div>
  </div>
);

export const PhySignalApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as PSView[]).indexOf(s.view);
  return (
    <Frame
      title="SignalLab — 信号分析仪"
      subtitle="· 物理层 · 第 1 集 · 信号"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">20 考点</Tag>
          <Tag tone="mute">第 1 集</Tag>
        </div>
      }
    >
      <Rail active={1} />
      <KPList upto={s.done ?? 0} />
      <Inspector s={s} />
      <FootNote s={s} />
      <View s={s} />
    </Frame>
  );
};
