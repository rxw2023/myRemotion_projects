import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 1~3：开场 / RIP 防环 / OSPF 五种分组
// ==========================================================================

export const VWhy: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const qs = [
    { q: "RIP 的环怎么破？", a: "三个补丁", tone: C.warn },
    { q: "OSPF 的邻居怎么建？", a: "五种分组", tone: C.data },
    { q: "BGP 的会话怎么维持？", a: "四种报文 · 六个状态", tone: C.ctrl },
  ];
  return (
    <>
      <Head title="上一集没展开的三处" sub="DETAILS" badge={<Chip x={1320} y={160} text="第 3 集" w={68} />} />

      {qs.map((k, i) => (
        <Card key={k.q} x={CX + i * 306} y={206} w={288} h={140} tone={k.tone} hot={st >= 1 + i} dim={st < 1 + i}>
          <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink, lineHeight: 1.4 }}>{k.q}</div>
          <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 12, color: k.tone }}>→ {k.a}</div>
        </Card>
      ))}

      {st >= 2 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 380, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>上一集的三句话</div>
          {[
            ["RIP", "传距离：邻居说能到哪，加一跳"],
            ["OSPF", "传链路：人人都有一张全网地图"],
            ["BGP", "传路径：到某个网段，要经过哪些 AS"],
          ].map((r, i) => (
            <div key={r[0]} style={{ position: "absolute", left: CX, top: 408 + i * 54, width: 700, height: 44, borderRadius: 7, background: "#fff", border: `1px solid ${C.line}`, display: "flex", alignItems: "center", paddingLeft: 14, gap: 14 }}>
              <span style={{ width: 56, fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: C.ink }}>{r[0]}</span>
              <span style={{ fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>{r[1]}</span>
            </div>
          ))}
        </>
      ) : null}

      {st >= 4 ? (
        <Note x={CX} y={588} w={CW} tone={C.data} title="这一集只做三件事">
          把上一集一句带过的地方，换成考场上真会问的消息、状态和数字。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={684} w={CW} tone={C.warn} title="先看 RIP">
          它最大的毛病不是慢，是会把学来的路由原样告诉教它的那个人——环就是这么来的。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// RIP 三个补丁
// --------------------------------------------------------------------------
const RK = [
  { n: "A", x: CX, to: 3 },
  { n: "B", x: 700, to: 2 },
  { n: "C", x: 904, to: 1 },
  { n: "X", x: 1108, to: 0 },
];

export const VRipFix: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const fixes = [
    { t: "水平分割", d: "从哪学来的，就不再发回哪去", at: 2, tone: C.data },
    { t: "毒性逆转", d: "照发，但跳数写成 16", at: 5, tone: C.warn },
    { t: "触发更新", d: "拓扑一变立刻发，不等周期", at: 8, tone: C.ok },
  ];
  return (
    <>
      <Head title="RIP 的三个补丁" sub="SPLIT HORIZON · POISON REVERSE" badge={<Chip x={1330} y={160} text="跳数 16 = 不可达" w={130} />} />

      {RK.map((k, i) => (
        <React.Fragment key={k.n}>
          <Box x={k.x} y={200} w={150} h={86} name={k.n} sub={k.to ? `到 X：${k.to} 跳` : "断"} hot={st >= 1} tone={C.data} />
          {i < RK.length - 1 ? <Lines pts={[[k.x + 150, 243, RK[i + 1].x, 243]]} color={C.line2} w={3} /> : null}
        </React.Fragment>
      ))}
      {st >= 1 ? (
        <div style={{ position: "absolute", left: 900, top: 300, fontFamily: F.mono, fontSize: 11, color: C.bad }}>
          C—X 断开，A、B 还互相指着对方
        </div>
      ) : null}

      {fixes.map((k, i) => (
        <Card key={k.t} x={CX + i * 306} y={348} w={288} h={132} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, lineHeight: 1.55, color: C.ink2 }}>{k.d}</div>
        </Card>
      ))}

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 502, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>水平分割：A 从 B 学到 X，就不再告诉 B</div>
          <Lines pts={[[CX + 150, 320, 700, 320]]} color={C.data} w={2} dash />
        </>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX + 306, top: 502, fontFamily: F.mono, fontSize: 10.5, color: C.warn }}>毒性逆转：发回去，但写 16</div>
      ) : null}
      {st >= 9 ? (
        <div style={{ position: "absolute", left: CX + 612, top: 502, fontFamily: F.mono, fontSize: 10.5, color: C.ok }}>触发更新：一断就发，不等 30 秒</div>
      ) : null}

      {st >= 9 ? (
        <Tbl
          x={CX}
          y={546}
          w={CW}
          cols={[0.26, 0.38, 0.36]}
          head={["补丁", "治什么", "代价"]}
          rows={[
            ["水平分割", "不把路由送回学来的接口", "慢收敛时可能丢路"],
            ["毒性逆转", "明确告诉邻居：别走我", "表项变多，报文变大"],
            ["触发更新", "不等 30 秒周期，立刻通告", "可能引起更新风暴"],
          ]}
          hot={st >= 9 ? 0 : -1}
          fs={12}
          rowH={38}
        />
      ) : null}

      {st >= 10 ? (
        <Note x={CX} y={690} w={CW} tone={C.warn} title="考试口径">
          问到"怎么消除环路"，先答水平分割与毒性逆转；问到"收敛慢怎么改善"，答触发更新加抑制时间。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// OSPF 五种分组
// --------------------------------------------------------------------------
const PKTS = [
  { t: "Hello", u: "发现 / 维持邻居", d: "10 s 一次，40 s 判死", tone: C.addr },
  { t: "DD", u: "数据库描述", d: "只报目录：我有哪些 LSA", tone: C.data },
  { t: "LSR", u: "链路状态请求", d: "点名要缺的那几条", tone: C.ctrl },
  { t: "LSU", u: "链路状态更新", d: "把完整 LSA 装进去", tone: C.warn },
  { t: "LSAck", u: "确认", d: "收到了", tone: C.ok },
];

export const VOspfPkt: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="OSPF 的五种分组" sub="HELLO · DD · LSR · LSU · LSACK" badge={<Chip x={1330} y={160} text="IP 协议号 89" w={112} />} />

      {PKTS.map((k, i) => (
        <div
          key={k.t}
          style={{
            position: "absolute",
            left: CX,
            top: 200 + i * 62,
            width: 660,
            height: 54,
            boxSizing: "border-box",
            borderRadius: 8,
            background: st >= i ? `${k.tone}0C` : "#fff",
            border: `1.5px solid ${st >= i ? `${k.tone}66` : C.line}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
            paddingLeft: 14,
          }}
        >
          <div style={{ width: 62, fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: k.tone }}>{k.t}</div>
          <div style={{ width: 130, fontFamily: F.ui, fontSize: 12.5, color: C.ink }}>{k.u}</div>
          <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{k.d}</div>
        </div>
      ))}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX + 700, top: 200, width: 212 }}>
          <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>顺序</div>
          {["打招呼 Hello", "对目录 DD", "补缺的 LSR / LSU", "确认 LSAck"].map((t, i) => (
            <div key={t} style={{ marginTop: 12, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>
              {i + 1}. {t}
            </div>
          ))}
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={536} w={660} tone={C.data} title="封装">
          直接进 IP，协议号 89——所以它既不走 TCP 也不走 UDP。
        </Note>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={618} w={660} tone={C.ctrl} title="两个组播地址">
          224.0.0.5 是所有 OSPF 路由器；224.0.0.6 只有 DR 和 BDR 在听。
        </Note>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={700} w={CW} tone={C.warn} title="一句话串起来">
          Hello 建邻居 → DD 报目录 → LSR 点名要 → LSU 送货 → LSAck 签收。
        </Note>
      ) : null}
    </>
  );
};
