import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NFView, NS } from "./state";
import { VArp, VDhcp, VIcmp, VMap, VTools } from "./views-a";
import { VForward, VOspf, VRip, VRtable } from "./views-b";
import { VDev, VNat } from "./views-c";

// ==========================================================================
// PacketLab · 网络层收口
//
// 同一台软件，第三个网络层模块：这次不是讲一个新概念，是把六页收在一起。
// 十一个 tab：全景 / ARP / DHCP / ICMP / 工具 / 路由表 / 转发 / RIP / OSPF / NAT / 设备
// ==========================================================================

const TABS = ["全景", "ARP", "DHCP", "ICMP", "工具", "路由表", "转发", "RIP", "OSPF", "NAT", "设备"];

const TITLES: Record<NFView, { title: string; sub: string }> = {
  map: { title: "一条路径，两次寻址", sub: "END TO END" },
  arp: { title: "ARP：IP 换成 MAC", sub: "ADDRESS RESOLUTION" },
  dhcp: { title: "DHCP：地址从哪来", sub: "DORA" },
  icmp: { title: "ICMP：出错了报一声", sub: "ERROR REPORT" },
  tools: { title: "两个工具", sub: "PING · TRACEROUTE" },
  rtable: { title: "路由表与最长前缀匹配", sub: "LONGEST PREFIX" },
  forward: { title: "分组转发五步", sub: "FORWARDING" },
  rip: { title: "RIP：只数跳数", sub: "DISTANCE VECTOR" },
  ospf: { title: "OSPF 与 BGP", sub: "LINK STATE · PATH VECTOR" },
  nat: { title: "NAT：出门换一张脸", sub: "ADDRESS TRANSLATION" },
  dev: { title: "路由器与 SDN", sub: "DEVICE · CONTROL PLANE" },
};

const VIEWS: Record<NFView, React.FC<{ s: NS }>> = {
  map: VMap,
  arp: VArp,
  dhcp: VDhcp,
  icmp: VIcmp,
  tools: VTools,
  rtable: VRtable,
  forward: VForward,
  rip: VRip,
  ospf: VOspf,
  nat: VNat,
  dev: VDev,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 56;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>37 条 · 6 页串讲</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(<div key={`${k.code}-g`} style={{ position: "absolute", left: 18, top: y - 1, width: COL.list.w - 36, height: 1, background: C.line }} />);
          y += 5;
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

const PROPS: Record<NFView, { k: string; v: string; tone?: string }[]> = {
  map: [
    { k: "端到端", v: "IP 不变" },
    { k: "每一跳", v: "MAC 换" },
    { k: "网络层", v: "分组 packet" },
    { k: "设备", v: "路由器" },
  ],
  arp: [
    { k: "作用", v: "IP → MAC" },
    { k: "请求", v: "广播 FF-FF-…-FF" },
    { k: "响应", v: "单播" },
    { k: "缓存", v: "动态老化" },
    { k: "跨网段", v: "问网关", tone: C.warn },
  ],
  dhcp: [
    { k: "封装", v: "UDP 67 / 68" },
    { k: "D", v: "Discover 广播" },
    { k: "O", v: "Offer" },
    { k: "R", v: "Request 广播" },
    { k: "A", v: "Ack / Nak" },
  ],
  icmp: [
    { k: "层次", v: "网络层" },
    { k: "封装", v: "在 IP 里" },
    { k: "差错", v: "5 类" },
    { k: "查询", v: "3 类" },
  ],
  tools: [
    { k: "ping", v: "Echo Request/Reply" },
    { k: "看什么", v: "时延 / 丢包" },
    { k: "traceroute", v: "TTL 递增" },
    { k: "靠什么", v: "Time Exceeded" },
  ],
  rtable: [
    { k: "字段", v: "目的 / 掩码 / 下一跳" },
    { k: "查表", v: "最长前缀" },
    { k: "兜底", v: "0.0.0.0/0" },
    { k: "度量", v: "跳数 / 带宽" },
  ],
  forward: [
    { k: "顺序", v: "查表 → TTL → 发" },
    { k: "TTL", v: "减 1" },
    { k: "校验和", v: "必须重算" },
    { k: "IP 地址", v: "一般不动" },
  ],
  rip: [
    { k: "类型", v: "距离向量" },
    { k: "度量", v: "跳数" },
    { k: "周期", v: "30 s 全表" },
    { k: "最大", v: "15，16 不可达" },
    { k: "封装", v: "UDP 520" },
  ],
  ospf: [
    { k: "类型", v: "链路状态" },
    { k: "算法", v: "Dijkstra" },
    { k: "封装", v: "直接进 IP" },
    { k: "BGP", v: "路径向量 / TCP" },
  ],
  nat: [
    { k: "私网", v: "10 / 172.16 / 192.168" },
    { k: "出站", v: "SNAT 改源" },
    { k: "入站", v: "DNAT 改目的" },
    { k: "表项", v: "一会话一条" },
  ],
  dev: [
    { k: "路由", v: "算表（软件）" },
    { k: "转发", v: "按表搬（硬件）" },
    { k: "南向", v: "OpenFlow" },
    { k: "北向", v: "RESTful" },
    { k: "流表", v: "匹配 / 优先 / 计数 / 动作" },
  ],
};

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={56 + i * 42} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 292, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>本集</div>
    <div style={{ position: "absolute", left: 20, top: 312, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="addr">解析</Tag>
      <Tag tone="data">选路</Tag>
      <Tag tone="ctrl">边界</Tag>
    </div>
  </div>
);

export const NetFinalApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as NFView[]).indexOf(s.view);
  return (
    <Frame
      title="PacketLab — 报文分析仪"
      subtitle="· 网络层 · 第 2 集 · 收口"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">37 考点</Tag>
          <Tag tone="mute">6 页</Tag>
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
