import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NS, PSView } from "./state";
import { VCircuit, VMap, VPacket, VSpaceTime } from "./views-a";
import { VCalc, VDev, VVC } from "./views-b";

// ==========================================================================
// SignalLab · 物理层第 2 集《交换》
//
// 同一台软件、同一个角色，只加模块：七个 tab
//   总览 / 电路 / 报文分组 / 时空图 / 算时间 / 数据报 / 设备
// ==========================================================================

const TABS = ["总览", "电路", "报文分组", "时空图", "算时间", "数据报", "设备"];

const TITLES: Record<PSView, { title: string; sub: string }> = {
  map: { title: "数据怎么从一端走到另一端", sub: "SWITCHING · 三种方式" },
  circuit: { title: "电路交换：先建路，再说话", sub: "CIRCUIT SWITCHING" },
  packet: { title: "一个整块，还是切成小块", sub: "MESSAGE · PACKET" },
  spacetime: { title: "一张图看三种方式的快慢", sub: "TIME–SPACE DIAGRAM" },
  calc: { title: "考的就是算总时间", sub: "TIME COST" },
  vc: { title: "分组交换内部还有两种", sub: "DATAGRAM · VIRTUAL CIRCUIT" },
  dev: { title: "物理层设备：只认电信号", sub: "DEVICES · MEDIA" },
};

const VIEWS: Record<PSView, React.FC<{ s: NS }>> = {
  map: VMap,
  circuit: VCircuit,
  packet: VPacket,
  spacetime: VSpaceTime,
  calc: VCalc,
  vc: VVC,
  dev: VDev,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 56;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 30, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>本集 10 · 全章 30</div>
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
              height: 30,
              borderRadius: 4,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 26, fontFamily: F.mono, fontSize: 9, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 11.5, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500, whiteSpace: "nowrap" }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 4, fontFamily: F.mono, fontSize: 9, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 32;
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
  map: [
    { k: "电路", v: "建路 → 连续传" },
    { k: "报文", v: "整条存储转发" },
    { k: "分组", v: "切块流水线", tone: C.data },
    { k: "主线", v: "都落在时间上" },
  ],
  circuit: [
    { k: "三阶段", v: "建立 / 传输 / 释放" },
    { k: "资源", v: "独占", tone: C.warn },
    { k: "时延", v: "低（无竞争）" },
    { k: "缺点", v: "建立贵、浪费" },
  ],
  packet: [
    { k: "报文", v: "完整、不可分" },
    { k: "分组", v: "切开 + 首部" },
    { k: "转发", v: "收完一块就走", tone: C.data },
    { k: "代价", v: "丢失 / 乱序" },
  ],
  spacetime: [
    { k: "横轴", v: "距离（A→D）" },
    { k: "纵轴", v: "时间" },
    { k: "竖直段", v: "传输时延" },
    { k: "斜线段", v: "传播时延" },
    { k: "最快", v: "电路 ≈ 分组 < 报文" },
  ],
  calc: [
    { k: "电路", v: "T = 建立 + 量/B" },
    { k: "分组", v: "T ≈ 建立 + 传播 + n·L/B", tone: C.data },
    { k: "瓶颈", v: "按最慢链路算" },
    { k: "常忽略", v: "处理 + 排队" },
  ],
  vc: [
    { k: "数据报", v: "无连接、独立选路" },
    { k: "虚电路", v: "先建逻辑通路", tone: C.ctrl },
    { k: "IP", v: "数据报" },
    { k: "ATM", v: "虚电路" },
  ],
  dev: [
    { k: "集线器", v: "广播到所有口" },
    { k: "中继器", v: "放大整形，延长距离" },
    { k: "网卡", v: "数字 ↔ 信号" },
    { k: "介质", v: "双绞线 / 光纤 / 同轴" },
  ],
};

const FOOTNOTES: Record<PSView, string> = {
  map: "三种交换的差别，最后都落在时间上",
  circuit: "建立 → 传输 → 释放；资源独占，适合实时语音",
  packet: "报文完整不可分；分组切开 + 首部，可独立选路",
  spacetime: "竖直段是传输，斜线段是传播；楼梯越密，重叠越多",
  calc: "T ≈ 建立 + 传播 + n·L/B；瓶颈链路决定快慢",
  vc: "数据报自己找路，虚电路先修好路",
  dev: "只看它看不看得懂帧：看不懂的是物理层设备",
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

export const PhySwitchApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as PSView[]).indexOf(s.view);
  return (
    <Frame
      title="SignalLab — 信号分析仪"
      subtitle="· 物理层 · 第 2 集 · 交换"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">10 考点</Tag>
          <Tag tone="mute">第 2 集</Tag>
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
