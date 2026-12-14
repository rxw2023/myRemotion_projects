import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { DFView, KPS, NS } from "./state";
import { VCompare, VDist, VHamming, VMap, VStop, VWindow } from "./views-a";
import { VCA, VCD, VLan, VMux, VRand } from "./views-b";

// ==========================================================================
// FrameLab · 链路层第 2 集《收口》
//
// 接第 1 集《成帧》：这一集把剩下 34 个考点串完。
// 十一个 tab：总览 / 海明 / 距离 / 停等 / 窗口 / 对比 / 复用 / 抢占 / CD / CA / 局域网
// ==========================================================================

const TABS = ["总览", "海明", "距离", "停等", "窗口", "对比", "复用", "抢占", "CD", "CA", "局域网"];

const TITLES: Record<DFView, { title: string; sub: string }> = {
  map: { title: "剩下的四类问题", sub: "LINK LAYER · PART 2" },
  hamming: { title: "海明码：能纠一位", sub: "HAMMING (7,4)" },
  dist: { title: "海明距离", sub: "HAMMING DISTANCE" },
  stop: { title: "停等：一帧一确认", sub: "STOP AND WAIT" },
  window: { title: "GBN 与 SR", sub: "GO-BACK-N · SELECTIVE REPEAT" },
  compare: { title: "三张表：对比、窗口、利用率", sub: "SUMMARY" },
  mux: { title: "不抢，而是分", sub: "MULTIPLEXING" },
  rand: { title: "抢：ALOHA 与 CSMA", sub: "RANDOM ACCESS" },
  cd: { title: "CSMA/CD：边发边听", sub: "COLLISION DETECT" },
  ca: { title: "CSMA/CA：改成避免", sub: "COLLISION AVOID" },
  lan: { title: "以太网与交换机", sub: "ETHERNET · SWITCH" },
};

const VIEWS: Record<DFView, React.FC<{ s: NS }>> = {
  map: VMap,
  hamming: VHamming,
  dist: VDist,
  stop: VStop,
  window: VWindow,
  compare: VCompare,
  mux: VMux,
  rand: VRand,
  cd: VCD,
  ca: VCA,
  lan: VLan,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 56;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>本集 34 · 全章 42</div>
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
              height: 19,
              borderRadius: 4,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 6,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 24, fontFamily: F.mono, fontSize: 9, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 10.5, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500, whiteSpace: "nowrap" }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 4, fontFamily: F.mono, fontSize: 9, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 20;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
    </div>
  );
};

const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 40, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 100, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<DFView, { k: string; v: string; tone?: string }[]> = {
  map: [
    { k: "本集", v: "34 个考点" },
    { k: "上一集", v: "组帧 + CRC" },
    { k: "主线", v: "一帧走完一跳" },
  ],
  hamming: [
    { k: "校验位", v: "2^r ≥ k+r+1" },
    { k: "位置", v: "1 / 2 / 4 / 8" },
    { k: "例", v: "1011 → 0110011" },
    { k: "能力", v: "纠 1 位", tone: C.ok },
  ],
  dist: [
    { k: "定义", v: "不同的位数" },
    { k: "检错", v: "d − 1", tone: C.data },
    { k: "纠错", v: "⌊(d−1)/2⌋", tone: C.ctrl },
  ],
  stop: [
    { k: "窗口", v: "1" },
    { k: "ACK n", v: "期望下一帧 n" },
    { k: "出错", v: "不回 ACK" },
    { k: "效率", v: "低", tone: C.bad },
  ],
  window: [
    { k: "GBN 发送", v: "≤ 2ⁿ − 1" },
    { k: "GBN 接收", v: "1" },
    { k: "SR 两端", v: "≤ 2ⁿ⁻¹" },
    { k: "区别", v: "回退 vs 挑补" },
  ],
  compare: [
    { k: "停等 U", v: "T / (T+RTT)" },
    { k: "连续 U", v: "W·T / (T+RTT)" },
    { k: "窗口", v: "决定一切" },
  ],
  mux: [
    { k: "FDM", v: "分频率" },
    { k: "TDM", v: "分时间" },
    { k: "WDM", v: "分波长" },
    { k: "CDM", v: "分码片" },
    { k: "前提", v: "码片正交", tone: C.ctrl },
  ],
  rand: [
    { k: "纯 ALOHA", v: "18.4%" },
    { k: "时隙 ALOHA", v: "36.8%" },
    { k: "1-坚持", v: "冲突最多" },
    { k: "非坚持", v: "时延最大" },
  ],
  cd: [
    { k: "退避", v: "[0, 2ᵏ−1]" },
    { k: "k 上限", v: "10" },
    { k: "重试", v: "16 次" },
    { k: "最小帧", v: "64 B", tone: C.warn },
  ],
  ca: [
    { k: "为什么不用 CD", v: "听不见 + 隐藏站", tone: C.warn },
    { k: "NAV", v: "虚拟载波监听" },
    { k: "IFS", v: "SIFS < PIFS < DIFS" },
    { k: "地址", v: "RA / TA / DA / SA" },
  ],
  lan: [
    { k: "帧长", v: "64 ~ 1518 B" },
    { k: "学", v: "源 MAC → 端口" },
    { k: "查", v: "目的 MAC → 端口" },
    { k: "交换", v: "直通 / 存储 / 碎片" },
  ],
};

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={56 + i * 42} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 300, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>合集</div>
    <div style={{ position: "absolute", left: 20, top: 320, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="addr">第 1 集 成帧</Tag>
      <Tag tone="data">第 2 集 收口</Tag>
    </div>
  </div>
);

export const DllFinalApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as DFView[]).indexOf(s.view);
  return (
    <Frame
      title="FrameLab — 帧分析仪"
      subtitle="· 数据链路层 · 第 2 集 · 收口"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">34 考点</Tag>
          <Tag tone="mute">第 2 集</Tag>
        </div>
      }
    >
      <Rail active={1} />
      <KPList upto={s.done ?? 0} />
      <Inspector s={s} />
      <View s={s} />
    </Frame>
  );
};
