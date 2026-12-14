import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { KPS, NS, DLLView } from "./state";
import { VBit, VChar, VCount, VStack, VViol } from "./views-a";
import { VCrcRx, VCrcTx, VMod2, VParity } from "./views-b";

// ==========================================================================
// FrameLab · 帧分析仪
//
// 同一台虚构软件（前几集叫 BusLab / PacketLab），这一集装的模块是「链路」。
// 九个 tab 对应九幕：
//   栈 计数 定界 填充 违规 ｜ 奇偶 除法 发送 接收
// 左边是考点清单，右边是属性，中间是一条会变化的带子。
// ==========================================================================

const TABS = ["栈", "计数", "定界", "填充", "违规", "奇偶", "除法", "发送", "接收"];

const TITLES: Record<DLLView, { title: string; sub: string }> = {
  stack: { title: "链路层 · 五个功能", sub: "LAYER 2 · FRAME" },
  count: { title: "字符计数法", sub: "CHARACTER COUNT" },
  char: { title: "首尾定界字符法", sub: "FLAG · ESC" },
  bit: { title: "零比特填充法", sub: "BIT STUFFING" },
  viol: { title: "违规编码法", sub: "CODE VIOLATION" },
  parity: { title: "奇偶校验", sub: "PARITY BIT" },
  mod2: { title: "模 2 除法", sub: "XOR · NO BORROW" },
  crcTx: { title: "CRC · 发送方", sub: "GENERATE FCS" },
  crcRx: { title: "CRC · 接收方", sub: "CHECK REMAINDER" },
};

const VIEWS: Record<DLLView, React.FC<{ s: NS }>> = {
  stack: VStack,
  count: VCount,
  char: VChar,
  bit: VBit,
  viol: VViol,
  parity: VParity,
  mod2: VMod2,
  crcTx: VCrcTx,
  crcRx: VCrcRx,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 62;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>本集 8 · 全章 42</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(
            <div key={`${k.code}-g`} style={{ position: "absolute", left: 20, top: y, fontFamily: F.ui, fontSize: 10, fontWeight: 800, letterSpacing: 1.6, color: C.ink4 }}>
              {k.group}
            </div>,
          );
          y += 30;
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
              height: 26,
              borderRadius: 5,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingLeft: 8,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 26, fontFamily: F.mono, fontSize: 10, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 12, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500 }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 6, fontFamily: F.mono, fontSize: 11, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 30;
        return <React.Fragment key={k.code}>{items}</React.Fragment>;
      })}
      <div style={{ position: "absolute", left: 20, right: 20, top: 400, fontFamily: F.ui, fontSize: 11, lineHeight: 1.7, color: C.ink4 }}>
        本章 42 个考点
        <br />
        分成五集：成帧 / 窗口 / 抢信道 / 无线 / 局域网
      </div>
    </div>
  );
};

const KV: React.FC<{ k: string; v: React.ReactNode; y: number; tone?: string }> = ({ k, v, y, tone }) => (
  <div style={{ position: "absolute", left: 20, right: 20, top: y, height: 42, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}` }}>
    <div style={{ width: 104, fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>{k}</div>
    <div style={{ fontFamily: F.mono, fontSize: 12.5, fontWeight: 600, color: tone ?? C.ink }}>{v}</div>
  </div>
);

const PROPS: Record<DLLView, { k: string; v: string; tone?: string }[]> = {
  stack: [
    { k: "层号", v: "L2 · 链路层" },
    { k: "单位", v: "帧 frame" },
    { k: "帧头", v: "地址 + 序号" },
    { k: "帧尾", v: "FCS" },
    { k: "关键", v: "帧定界" },
  ],
  count: [
    { k: "做法", v: "帧头放长度" },
    { k: "开销", v: "1 个字段" },
    { k: "同步", v: "出错即失步", tone: C.bad },
    { k: "适用", v: "可靠链路" },
  ],
  char: [
    { k: "定界符", v: "FLAG" },
    { k: "转义符", v: "ESC" },
    { k: "规则", v: "FLAG→ESC FLAG" },
    { k: "自身", v: "ESC→ESC ESC" },
    { k: "面向", v: "字符" },
  ],
  bit: [
    { k: "标志", v: "01111110" },
    { k: "标志里", v: "六个 1" },
    { k: "发送方", v: "五个 1 插 0", tone: C.warn },
    { k: "接收方", v: "删掉那个 0" },
    { k: "面向", v: "比特" },
  ],
  viol: [
    { k: "编码", v: "曼彻斯特" },
    { k: "1", v: "高 → 低" },
    { k: "0", v: "低 → 高" },
    { k: "帧始", v: "高-高", tone: C.warn },
    { k: "帧终", v: "低-低", tone: C.warn },
  ],
  parity: [
    { k: "位数", v: "1 bit" },
    { k: "奇校验", v: "1 的总数为奇" },
    { k: "偶校验", v: "1 的总数为偶" },
    { k: "检错", v: "奇数位错", tone: C.ok },
    { k: "漏检", v: "偶数位错", tone: C.bad },
  ],
  mod2: [
    { k: "运算", v: "按位异或" },
    { k: "借位", v: "没有" },
    { k: "除数", v: "生成多项式" },
    { k: "余数", v: "比除数少 1 位" },
    { k: "硬件", v: "异或门 + 移位" },
  ],
  crcTx: [
    { k: "生成多项式", v: "110101" },
    { k: "补零", v: "k−1 = 5 个" },
    { k: "余数", v: "01110" },
    { k: "发出", v: "数据 + 余数" },
    { k: "帧长", v: "10 + 5 = 15", tone: C.ctrl },
  ],
  crcRx: [
    { k: "输入", v: "整帧，不补零" },
    { k: "除数", v: "同一个 G" },
    { k: "余数 0", v: "收下", tone: C.ok },
    { k: "余数 ≠ 0", v: "丢弃重传", tone: C.bad },
  ],
};

const Inspector: React.FC<{ s: NS }> = ({ s }) => (
  <div style={{ position: "absolute", left: COL.insp.x, top: PanelTop, width: COL.insp.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderLeft: `1px solid ${C.line}` }}>
    <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
    <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{TITLES[s.view].sub}</div>
    {PROPS[s.view].map((p, i) => (
      <KV key={p.k} k={p.k} v={p.v} y={62 + i * 44} tone={p.tone} />
    ))}
    <div style={{ position: "absolute", left: 20, top: 306, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>本集</div>
    <div style={{ position: "absolute", left: 20, top: 326, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="addr">组帧</Tag>
      <Tag tone="data">检错</Tag>
      <Tag tone="ctrl">CRC</Tag>
    </div>
  </div>
);

export const DllApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as DLLView[]).indexOf(s.view);
  return (
    <Frame
      title="FrameLab — 帧分析仪"
      subtitle="· 数据链路层 · 成帧"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">Ethernet</Tag>
          <Tag tone="mute">MTU 1500</Tag>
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
