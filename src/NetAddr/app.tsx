import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NS, NSView } from "./state";
import { VClass, VCidr, VAddr, VSpecial, VStack } from "./views-a";
import { VAgg, VFrag, VHeader, VSubnet, VTtl } from "./views-b";

// ==========================================================================
// PacketLab · 报文分析仪
//
// 同一台虚构软件（上一集它叫 BusLab，数总线上的拍子），这一集装上了
// 「报文」模块：左边是考点清单，右边是属性，中间那块是当前视图。
//
// 十个 tab 对应十幕：
//   栈 —— 第三层在哪     地址 —— 32 位怎么读
//   特殊 —— 哪些值不给主机  分类 —— A~E 的起始位
//   掩码 —— 前缀怎么变成与运算  子网 —— 二叉树对折
//   聚合 —— 叶子收回父节点   首部 —— 20 字节五行
//   分片 —— MTU 与偏移      时序 —— 校验和与 TTL
// ==========================================================================

const TABS = ["栈", "地址", "特殊", "分类", "掩码", "子网", "聚合", "首部", "分片", "时序"];

const TITLES: Record<NSView, { title: string; sub: string }> = {
  stack: { title: "网络层的五个功能", sub: "LAYER 3 · FUNCTIONS" },
  addr: { title: "32 位地址", sub: "IPv4 · DOTTED DECIMAL" },
  special: { title: "特殊地址", sub: "RESERVED VALUES" },
  class: { title: "分类寻址", sub: "CLASSFUL A~E" },
  cidr: { title: "CIDR 与子网掩码", sub: "PREFIX · MASK" },
  subnet: { title: "子网划分", sub: "VLSM · FLSM" },
  agg: { title: "子网聚合", sub: "SUPERNETTING" },
  header: { title: "IPv4 首部", sub: "20 BYTES · 5 ROWS" },
  frag: { title: "分片", sub: "MTU · OFFSET" },
  ttl: { title: "逐跳", sub: "CHECKSUM · TTL" },
};

const VIEWS: Record<NSView, React.FC<{ s: NS }>> = {
  stack: VStack,
  addr: VAddr,
  special: VSpecial,
  class: VClass,
  cidr: VCidr,
  subnet: VSubnet,
  agg: VAgg,
  header: VHeader,
  frag: VFrag,
  ttl: VTtl,
};

// ==========================================================================
// 左栏 · 考点清单
// ==========================================================================
const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 62;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>本集 21 · 全章 58</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(
            <div
              key={`${k.code}-g`}
              style={{ position: "absolute", left: 20, top: y, fontFamily: F.ui, fontSize: 10, fontWeight: 800, letterSpacing: 1.6, color: C.ink4 }}
            >
              {k.group}
            </div>,
          );
          y += 26;
        }
        const done = i < upto;
        const now = i === upto;
        items.push(
          <div
            key={k.code}
            style={{
              position: "absolute",
              left: 12,
              top: y - 2,
              width: COL.list.w - 24,
              height: 24,
              borderRadius: 5,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingLeft: 8,
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                width: 26,
                fontFamily: F.mono,
                fontSize: 10,
                fontWeight: 700,
                color: done ? C.addr : now ? C.addr : C.ink4,
                opacity: done || now ? 1 : 0.7,
              }}
            >
              {k.code}
            </div>
            <div style={{ fontFamily: F.ui, fontSize: 12, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500 }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 6, fontFamily: F.mono, fontSize: 11, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 26;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
    </div>
  );
};

// ==========================================================================
// 右栏 · 属性
// ==========================================================================
const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 42, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 104, fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 12.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<NSView, { k: string; v: string; tone?: string }[]> = {
  stack: [
    { k: "层号", v: "L3 · 网络层" },
    { k: "协议", v: "IP / ICMP / ARP / DHCP" },
    { k: "数据单元", v: "分组 packet" },
    { k: "标识", v: "IP 地址" },
    { k: "设备", v: "路由器" },
  ],
  addr: [
    { k: "位宽", v: "32 bit" },
    { k: "字节", v: "4 B" },
    { k: "记法", v: "点分十进制" },
    { k: "前段", v: "网络号", tone: C.data },
    { k: "后段", v: "主机号", tone: C.addr },
  ],
  special: [
    { k: "主机号全 0", v: "192.168.4.0", tone: C.data },
    { k: "主机号全 1", v: "192.168.4.255", tone: C.warn },
    { k: "0.0.0.0", v: "本机" },
    { k: "255.255.255.255", v: "本地广播" },
    { k: "/24 可用", v: "254 台" },
  ],
  class: [
    { k: "A", v: "0 · 255.0.0.0" },
    { k: "B", v: "10 · 255.255.0.0" },
    { k: "C", v: "110 · 255.255.255.0" },
    { k: "D", v: "1110 · 组播" },
    { k: "E", v: "1111 · 保留" },
  ],
  cidr: [
    { k: "/25", v: "255.255.255.128" },
    { k: "/26", v: "255.255.255.192" },
    { k: "/27", v: "255.255.255.224" },
    { k: "网络地址", v: "地址 AND 掩码" },
    { k: "块大小", v: "(32-n) 位主机", tone: C.ctrl },
  ],
  subnet: [
    { k: "原网络", v: "192.168.1.0/24" },
    { k: "块大小", v: "2^(32-n)" },
    { k: "可用", v: "块大小 − 2" },
    { k: "VLSM", v: "掩码不等长" },
    { k: "FLSM", v: "掩码等长", tone: C.warn },
  ],
  agg: [
    { k: "方向", v: "叶子 → 父节点" },
    { k: "条件 1", v: "地址对齐（低位 0）" },
    { k: "条件 2", v: "掩码变短" },
    { k: "例", v: "/23+/24+/24 → /22", tone: C.ok },
  ],
  header: [
    { k: "固定长度", v: "20 B" },
    { k: "版本", v: "4" },
    { k: "IHL", v: "× 4 字节 = 5" },
    { k: "总长度", v: "≤ 65535" },
    { k: "协议", v: "6 TCP · 17 UDP", tone: C.ctrl },
  ],
  frag: [
    { k: "以太网 MTU", v: "1500 B" },
    { k: "偏移单位", v: "8 B" },
    { k: "数据长度", v: "必须是 8 的倍数", tone: C.warn },
    { k: "每片首部", v: "20 B" },
    { k: "MF", v: "1 还有 · 0 最后" },
  ],
  ttl: [
    { k: "TTL", v: "8 bit" },
    { k: "初值", v: "32 / 64 / 128 / 255" },
    { k: "校验范围", v: "仅首部" },
    { k: "重算", v: "每跳都算", tone: C.ctrl },
    { k: "归零", v: "丢弃 + ICMP 超时", tone: C.bad },
  ],
};

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={62 + i * 44} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 300, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>本集</div>
    <div style={{ position: "absolute", left: 20, top: 320, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="addr">地址</Tag>
      <Tag tone="data">首部</Tag>
      <Tag tone="ctrl">分片</Tag>
    </div>
  </div>
);

// ==========================================================================
export const NetApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as NSView[]).indexOf(s.view);
  return (
    <Frame
      title="PacketLab — 报文分析仪"
      subtitle="· 网络层 · 第 1 集 · 地址"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">IPv4</Tag>
          <Tag tone="mute">192.168.1.13/24</Tag>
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
