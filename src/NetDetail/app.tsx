import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NDView, NS } from "./state";
import { VRipFix, VOspfPkt, VWhy } from "./views-a";
import { VArea, VBgpPkt, VBgpState, VOutro } from "./views-b";

// ==========================================================================
// PacketLab · 路由细节（网络层合集第 3 集）
//
// 七个 tab 七幕：开场 / 防环 / 分组 / 区域 / 报文 / 状态 / 收口
// 只补上一集一句带过的地方：RIP 的补丁、OSPF 的消息与区域、BGP 的报文与状态。
// ==========================================================================

const TABS = ["开场", "防环", "分组", "区域", "报文", "状态", "收口"];

const TITLES: Record<NDView, { title: string; sub: string }> = {
  why: { title: "上一集没展开的三处", sub: "DETAILS" },
  ripfix: { title: "RIP 的三个补丁", sub: "SPLIT HORIZON · POISON REVERSE" },
  ospfpkt: { title: "OSPF 的五种分组", sub: "HELLO · DD · LSR · LSU · LSACK" },
  area: { title: "OSPF 的区域", sub: "AREA 0 · ABR" },
  bgppkt: { title: "BGP 的四种报文", sub: "OPEN · UPDATE · KEEPALIVE · NOTIFICATION" },
  bgpstate: { title: "BGP 的六个状态", sub: "FSM" },
  outro: { title: "三块收口", sub: "SUMMARY" },
};

const VIEWS: Record<NDView, React.FC<{ s: NS }>> = {
  why: VWhy,
  ripfix: VRipFix,
  ospfpkt: VOspfPkt,
  area: VArea,
  bgppkt: VBgpPkt,
  bgpstate: VBgpState,
  outro: VOutro,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 58;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>补漏清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>9 条 · 第 3 集</div>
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
              height: 26,
              borderRadius: 5,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 30, fontFamily: F.mono, fontSize: 9.5, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 11.5, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500 }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 6, fontFamily: F.mono, fontSize: 10, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 30;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
    </div>
  );
};

const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 40, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 96, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<NDView, { k: string; v: string; tone?: string }[]> = {
  why: [
    { k: "补什么", v: "机制背后的消息" },
    { k: "RIP", v: "三个补丁" },
    { k: "OSPF", v: "五种分组 + 区域" },
    { k: "BGP", v: "四种报文 + 六态" },
  ],
  ripfix: [
    { k: "水平分割", v: "不原路发回" },
    { k: "毒性逆转", v: "发回但写 16", tone: C.warn },
    { k: "触发更新", v: "立即通告" },
    { k: "最大跳数", v: "15，16 不可达" },
    { k: "周期", v: "30 s" },
  ],
  ospfpkt: [
    { k: "Hello", v: "10 s / 40 s" },
    { k: "DD", v: "报目录" },
    { k: "LSR / LSU", v: "要 / 送" },
    { k: "LSAck", v: "确认" },
    { k: "封装", v: "IP 89", tone: C.data },
  ],
  area: [
    { k: "骨干", v: "area 0" },
    { k: "边界", v: "ABR" },
    { k: "1 类", v: "路由器，区内" },
    { k: "2 类", v: "DR 产生，区内" },
    { k: "3 类", v: "ABR 汇总，跨区" },
  ],
  bgppkt: [
    { k: "Open", v: "建会话" },
    { k: "Update", v: "通告 / 撤销" },
    { k: "Keepalive", v: "60 s 保活" },
    { k: "Notification", v: "报错关会话" },
    { k: "封装", v: "TCP 179", tone: C.ctrl },
  ],
  bgpstate: [
    { k: "Idle", v: "等启动" },
    { k: "Connect", v: "建 TCP" },
    { k: "Active", v: "重试中", tone: C.warn },
    { k: "OpenSent", v: "等回应" },
    { k: "Established", v: "传路由", tone: C.ok },
  ],
  outro: [
    { k: "RIP", v: "30 s / UDP 520" },
    { k: "OSPF", v: "10 s / IP 89" },
    { k: "BGP", v: "60 s / TCP 179" },
    { k: "合集", v: "第 3 集" },
  ],
};

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={58 + i * 42} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 300, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>合集</div>
    <div style={{ position: "absolute", left: 20, top: 320, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="addr">第 1 集 地址</Tag>
      <Tag tone="data">第 2 集 收口</Tag>
      <Tag tone="ctrl">第 3 集 细节</Tag>
    </div>
  </div>
);

export const NetDetailApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as NDView[]).indexOf(s.view);
  return (
    <Frame
      title="PacketLab — 报文分析仪"
      subtitle="· 网络层 · 第 3 集 · 细节"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">9 补漏</Tag>
          <Tag tone="mute">第 3 集</Tag>
        </div>
      }
    >
      <Rail active={2} />
      <KPList upto={s.done ?? 0} />
      <Inspector s={s} />
      <View s={s} />
    </Frame>
  );
};
