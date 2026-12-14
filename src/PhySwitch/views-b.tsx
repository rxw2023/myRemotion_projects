import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note, Tbl } from "../shared/ls/box";
import { Formula } from "./parts";

// ==========================================================================
// 视图 4~7：算时间 / 数据报与虚电路 / 物理层设备
// ==========================================================================

export const VCalc: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;

  const limbs = [
    { name: "链路 1", bw: "100 Mb/s", h: 40, tone: C.data },
    { name: "链路 2", bw: "10 Mb/s", h: 12, tone: C.bad },
    { name: "链路 3", bw: "50 Mb/s", h: 26, tone: C.data },
  ];

  return (
    <>
      <Head title="考的就是算总时间" sub="TIME COST" badge={<span />} />

      <Formula x={CX} y={204} w={430} text="T = 建立 + 数据量 / B" sub="电路交换：建立之后一路直通，没有存储转发" tone={C.warn} hot={st >= 1} size={17} />
      <Formula
        x={CX + 450}
        y={204}
        w={462}
        text="T ≈ 建立 + 传播 + n·L/B"
        sub="分组交换：n 个分组、每个 L 比特、带宽 B，流水线往前推"
        tone={C.data}
        hot={st >= 2}
        size={17}
      />

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 352, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>流水线：不用等前面那组到终点</div>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", left: CX + i * 96, top: 380, width: 84, height: 34, boxSizing: "border-box", border: `1.5px solid ${C.data}66`, background: `${C.data}12`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 10.5, color: C.data }}>
              组 {i + 1}
            </div>
          ))}
          <div style={{ position: "absolute", left: CX, top: 424, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
            同一条链路上，第 1 组刚发完，第 2 组的比特就接上了 —— 只有最后一组的发送时间跑不掉
          </div>
        </>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 478, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>瓶颈：按最慢的那条链路算</div>
          {limbs.map((l, i) => (
            <React.Fragment key={l.name}>
              <div style={{ position: "absolute", left: CX + i * 310, top: 548 - l.h, width: 296, height: l.h, boxSizing: "border-box", background: i === 1 ? `${C.bad}2A` : `${C.data}1C`, border: `1.5px solid ${i === 1 ? C.bad : `${C.data}77`}` }} />
              <div style={{ position: "absolute", left: CX + i * 310, top: 556, width: 296, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: i === 1 ? C.bad : C.ink3 }}>
                {l.name} · {l.bw}
                {i === 1 ? " ← 瓶颈" : ""}
              </div>
            </React.Fragment>
          ))}
        </>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={596} w={CW} tone={C.warn} title="别混这两句">
          发送时延 = 数据量 / 带宽，跟数据多长有关；传播时延 = 距离 / 光速，跟路多远有关，跟分组大小完全无关。
        </Note>
      ) : null}

      {st >= 9 ? (
        <div style={{ position: "absolute", left: CX, top: 700, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>
          处理时延和排队时延：题目一般忽略，除非题目明说"每站处理 t 秒"。
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 数据报 vs 虚电路
// --------------------------------------------------------------------------
export const VVC: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="分组交换内部还有两种" sub="DATAGRAM · VIRTUAL CIRCUIT" badge={<span />} />

      {st >= 1 ? (
        <Tbl
          x={CX}
          y={210}
          w={CW}
          cols={[0.18, 0.41, 0.41]}
          head={["", "数据报 DataGram", "虚电路 Virtual Circuit"]}
          rows={[
            ["连接性", "无连接", "面向连接，先建虚电路"],
            ["选路", "每个分组独立选路", "沿同一条逻辑通路走"],
            ["顺序", "不保证，可能乱序", "按发送顺序到达"],
            ["开销", "低，不用建链", "高，要建、要维护"],
            ["可靠性", "可能丢，交给上层", "丢包率低，可靠传输"],
            ["场景", "互联网的 IP", "ATM、帧中继"],
          ]}
          hot={st >= 6 ? -1 : st >= 2 ? Math.min(5, st - 1) : -1}
          fs={12.5}
          rowH={40}
        />
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={510} w={540} tone={C.warn} title="虚电路 ≠ 电路交换">
          虚电路只是"逻辑上的一条路"：带宽不独占，中间节点仍然存储转发，只是路径固定下来了。电路交换是真的占住一条物理通路。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX + 560} y={510} w={352} tone={C.data} title="一句话">
          数据报自己找路（每一跳都可能变），虚电路先修好路（所有分组照走）。
        </Note>
      ) : null}

      {st >= 8 ? (
        <div style={{ position: "absolute", left: CX, top: 660, display: "flex", gap: 12 }}>
          {[
            { t: "IP = 数据报", tone: C.data },
            { t: "ATM = 虚电路", tone: C.ctrl },
            { t: "MPLS 介于两者之间", tone: C.addr },
          ].map((k) => (
            <div key={k.t} style={{ height: 40, padding: "0 16px", borderRadius: 7, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 11.5, color: C.ink2 }}>
              {k.t}
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 物理层设备
// --------------------------------------------------------------------------
const DEVS = [
  {
    t: "集线器 Hub",
    tag: "物理层",
    lines: ["一个口进，所有口出", "不认地址，不存不查", "同一时刻只能一个人发"],
    tone: C.data,
    at: 2,
  },
  {
    t: "中继器 Repeater",
    tag: "物理层",
    lines: ["放大、整形，再发出去", "只为延长传输距离", "不看帧，不改一个比特"],
    tone: C.addr,
    at: 4,
  },
  {
    t: "网卡 NIC",
    tag: "物理层 ↔ 链路层",
    lines: ["发送：数字 → 信号", "接收：信号 → 数字", "MAC 地址出厂烧好"],
    tone: C.ctrl,
    at: 6,
  },
  {
    t: "传输介质",
    tag: "物理层",
    lines: ["双绞线：绞合抗干扰", "光纤：反射，最强最快", "同轴：有屏蔽层"],
    tone: C.ok,
    at: 8,
  },
];

export const VDev: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="物理层设备：只认电信号" sub="DEVICES · MEDIA" badge={<span />} />

      {DEVS.map((d, i) => (
        <Card key={d.t} x={CX + (i % 2) * 464} y={212 + Math.floor(i / 2) * 190} w={448} h={170} tone={d.tone} hot={st >= d.at} dim={st < d.at}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={{ fontFamily: F.ui, fontSize: 14.5, fontWeight: 700, color: C.ink }}>{d.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 9.5, color: d.tone }}>{d.tag}</div>
          </div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7 }}>
            {d.lines.map((l) => (
              <div key={l} style={{ fontFamily: F.ui, fontSize: 12, color: C.ink2 }}>
                · {l}
              </div>
            ))}
          </div>
        </Card>
      ))}

      {st >= 5 ? (
        <Note x={CX} y={612} w={CW} tone={C.warn} title="为什么它们都在物理层">
          判断一个设备属于哪层，只看它"看得懂什么"：只看电平和光、不认帧的，是物理层；认 MAC 帧的，是链路层。所以集线器和中继器会把人家的冲突一起广播出去。
        </Note>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={700} w={CW} tone={C.ok} title="物理层收口">
          信号怎么描述、怎么算上限、怎么变成波形（第 1 集）；数据怎么走、走多快、用什么设备（这一集）。下一章从数据链路层的成帧讲起。
        </Note>
      ) : null}
    </>
  );
};
