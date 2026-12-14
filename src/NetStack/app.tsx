import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NS, NSView } from "./state";
import { VE2E, VFuncs, VMap, VModels, VSeven } from "./views-a";
import { VDevices, VDomains, VPdu, VProtos, VSum } from "./views-b";

// ==========================================================================
// LayerLab · 《计算机网络概述》
//
// 第五台软件：BusLab（总线）→ PacketLab（报文）→ FrameLab（帧）
//            → SignalLab（信号）→ LayerLab（分层）
// 十个 tab：总览 / 七层 / 功能 / 端点 / 模型 / PDU / 两域 / 设备 / 协议 / 收口
// ==========================================================================

const TABS = ["总览", "七层", "功能", "端点", "模型", "PDU", "两域", "设备", "协议", "收口"];

const TITLES: Record<NSView, { title: string; sub: string }> = {
  map: { title: "把整个网络的骨架搭起来", sub: "OVERVIEW · 分层 / 设备 / 协议" },
  seven: { title: "OSI 七层：物链网输会示用", sub: "ISO / OSI · 7 LAYERS" },
  funcs: { title: "每层一句话", sub: "FUNCTIONS" },
  e2e: { title: "点到点，还是端到端", sub: "POINT-TO-POINT · END-TO-END" },
  models: { title: "七层、五层、四层", sub: "OSI · 5 LAYERS · TCP/IP" },
  pdu: { title: "每层的数据都换个名字", sub: "PDU · ENCAPSULATION" },
  domains: { title: "一个广播，能传多远", sub: "COLLISION · BROADCAST DOMAIN" },
  devices: { title: "五个设备，两个域", sub: "DEVICES" },
  protos: { title: "协议：三个要素，四层清单", sub: "PROTOCOLS" },
  sum: { title: "四句话收口", sub: "SUMMARY" },
};

const VIEWS: Record<NSView, React.FC<{ s: NS }>> = {
  map: VMap,
  seven: VSeven,
  funcs: VFuncs,
  e2e: VE2E,
  models: VModels,
  pdu: VPdu,
  domains: VDomains,
  devices: VDevices,
  protos: VProtos,
  sum: VSum,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 56;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>本章 16 · 三页合成</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(<div key={`${k.code}-g`} style={{ position: "absolute", left: 18, top: y - 2, width: COL.list.w - 36, height: 1, background: C.line }} />);
          y += 10;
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
              borderRadius: 4,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 7,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 26, fontFamily: F.mono, fontSize: 9, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 11, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500, whiteSpace: "nowrap" }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 4, fontFamily: F.mono, fontSize: 9, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 28;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
    </div>
  );
};

const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 40, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 108, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<NSView, { k: string; v: string; tone?: string }[]> = {
  map: [
    { k: "三件事", v: "分层 / 设备 / 协议" },
    { k: "分层", v: "7 · 5 · 4" },
    { k: "判据", v: "看得懂什么", tone: C.warn },
  ],
  seven: [
    { k: "七层", v: "物链网输会示用" },
    { k: "通信子网", v: "下三层" },
    { k: "资源子网", v: "上三层" },
    { k: "中间", v: "传输层承上启下", tone: C.ctrl },
  ],
  funcs: [
    { k: "物理", v: "透明传比特" },
    { k: "链路", v: "帧 / 差错控制" },
    { k: "网络", v: "路由选择" },
    { k: "传输", v: "端到端", tone: C.ctrl },
    { k: "会话", v: "检查点" },
    { k: "表示", v: "编码 · 压缩 · 加密" },
    { k: "应用", v: "协议最多" },
  ],
  e2e: [
    { k: "点到点", v: "相邻节点", tone: C.data },
    { k: "端到端", v: "两个进程", tone: C.ctrl },
    { k: "链路层", v: "点到点" },
    { k: "传输层起", v: "端到端" },
  ],
  models: [
    { k: "OSI", v: "7 层" },
    { k: "五层", v: "7 合一" },
    { k: "TCP/IP", v: "4 层" },
    { k: "网际层 =", v: "网络层", tone: C.data },
  ],
  pdu: [
    { k: "应用/表示/会话", v: "data" },
    { k: "传输", v: "segment / datagram" },
    { k: "网络", v: "packet" },
    { k: "链路", v: "frame" },
    { k: "物理", v: "bit" },
  ],
  domains: [
    { k: "冲突域", v: "同时发就撞", tone: C.warn },
    { k: "广播域", v: "广播能传到", tone: C.data },
    { k: "交换机", v: "隔冲突不隔广播" },
    { k: "路由器", v: "两个都隔", tone: C.ok },
  ],
  devices: [
    { k: "中继器/集线器", v: "物理层 ✗ ✗" },
    { k: "网桥/交换机", v: "链路层 ✓ ✗" },
    { k: "路由器", v: "网络层 ✓ ✓", tone: C.ok },
    { k: "判据", v: "看不看得懂帧" },
  ],
  protos: [
    { k: "三要素", v: "语法 · 语义 · 时序" },
    { k: "HTTP", v: "80 / TCP" },
    { k: "DNS", v: "53 / 多为 UDP" },
    { k: "DHCP", v: "67-68 / UDP" },
    { k: "链路层", v: "ARP · PPP · HDLC" },
  ],
  sum: [
    { k: "分层", v: "7 / 5 / 4" },
    { k: "数据", v: "PDU + 封装" },
    { k: "设备", v: "看懂什么" },
    { k: "协议", v: "语法语义时序" },
  ],
};

const FOOTNOTES: Record<NSView, string> = {
  map: "一张地图：分层、设备、协议，后面每章都是从它上面拆下来的一块",
  seven: "物链网输会示用；下三层通信子网，上三层资源子网",
  funcs: "每层记住一个动词：传、帧、路由、端到端、会话、编码、协议",
  e2e: "链路层是点到点，传输层才是端到端——这句别写反",
  models: "TCP/IP 的网际层 = OSI 的网络层；合并只发生在最上和最下",
  pdu: "data → segment → packet → frame → bit，往下走一层加一个首部",
  domains: "交换机隔冲突域，路由器隔广播域",
  devices: "设备的层次，就是它能看懂到哪一层",
  protos: "应用层只背端口和下层协议，其余记住名字就够",
  sum: "分层、数据、设备、协议——这四句话能撑起整章的选择题",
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
    <div style={{ position: "absolute", left: 20, top: 340, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>系列</div>
    <div style={{ position: "absolute", left: 20, top: 360, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="data">网络层 3 集</Tag>
      <Tag tone="addr">链路层 2 集</Tag>
      <Tag tone="ctrl">物理层 2 集</Tag>
      <Tag tone="ok">概述 1 集</Tag>
    </div>
  </div>
);

export const NetStackApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as NSView[]).indexOf(s.view);
  return (
    <Frame
      title="LayerLab — 协议栈分析仪"
      subtitle="· 计算机网络概述 · 分层 / 设备 / 协议"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">16 考点</Tag>
          <Tag tone="mute">一集</Tag>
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
