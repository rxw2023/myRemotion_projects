import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 4~7：区域 / BGP 报文 / BGP 状态 / 收口
// ==========================================================================

export const VArea: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="OSPF 的区域" sub="AREA 0 · ABR" badge={<Chip x={1330} y={160} text="骨干 = area 0" w={116} />} />

      <Box x={CX} y={206} w={250} h={132} name="Area 1" sub="普通区域" tone={C.data} hot={st >= 1} />
      <Box x={790} y={206} w={300} h={132} name="Area 0" sub="骨干区域 · 所有区域都要连它" tone={C.warn} hot={st >= 1} />
      <Box x={1134} y={206} w={250} h={132} name="Area 2" sub="普通区域" tone={C.data} hot={st >= 1} />

      <Lines pts={[[CX + 250, 272, 790, 272]]} color={C.line2} w={3} />
      <Lines pts={[[1090, 272, 1134, 272]]} color={C.line2} w={3} />
      <div style={{ position: "absolute", left: CX + 246, top: 240, width: 48, height: 22, borderRadius: 4, background: "#fff", border: `1px solid ${C.warn}66`, textAlign: "center", lineHeight: "22px", fontFamily: F.mono, fontSize: 10, fontWeight: 700, color: C.warn, zIndex: 2 }}>ABR</div>
      <div style={{ position: "absolute", left: 1078, top: 240, width: 48, height: 22, borderRadius: 4, background: "#fff", border: `1px solid ${C.warn}66`, textAlign: "center", lineHeight: "22px", fontFamily: F.mono, fontSize: 10, fontWeight: 700, color: C.warn, zIndex: 2 }}>ABR</div>

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX, top: 352, fontFamily: F.ui, fontSize: 12, color: C.ink2 }}>
          ABR 站在两个区域的边界上：一边收 1 类 2 类，一边发 3 类汇总。
        </div>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 392, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>LSA 类型 · 记前三种</div>
          <Tbl
            x={CX}
            y={416}
            w={700}
            cols={[0.14, 0.3, 0.56]}
            head={["类型", "谁产生", "传什么 / 范围"]}
            rows={[
              ["1 类", "每台路由器", "自己有哪些链路 · 只在区域内"],
              ["2 类", "DR", "这个广播网段上有谁 · 只在区域内"],
              ["3 类", "ABR", "别的区域有哪些网段 · 跨区域汇总"],
              ["5 类", "ASBR", "外部路由（比如从 BGP 学来的）"],
            ]}
            hot={st >= 6 ? 2 : -1}
            fs={12}
            rowH={38}
          />
        </>
      ) : null}

      {st >= 6 ? (
        <Note x={CX + 730} y={416} w={182} tone={C.ctrl} title="好处">
          数据库更小
          <br />
          泛洪关在区内
          <br />
          收敛更快
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={640} w={CW} tone={C.warn} title="一句话">
          区域把泛洪关在门内；跨区域只过汇总，不再传明细。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// BGP 四种报文
// --------------------------------------------------------------------------
const BGP = [
  { t: "Open", u: "建会话", d: "版本 / AS 号 / Hold Time", at: 2, tone: C.addr },
  { t: "Update", u: "通告与撤销路由", d: "前缀 + 路径属性", at: 3, tone: C.data },
  { t: "Keepalive", u: "保活", d: "默认 60 s 一次", at: 5, tone: C.ctrl },
  { t: "Notification", u: "差错通知", d: "发完即关会话", at: 6, tone: C.bad },
];

export const VBgpPkt: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="BGP 的四种报文" sub="OPEN · UPDATE · KEEPALIVE · NOTIFICATION" badge={<Chip x={1330} y={160} text="TCP 179" w={82} />} />

      {BGP.map((k, i) => (
        <div
          key={k.t}
          style={{
            position: "absolute",
            left: CX,
            top: 200 + i * 76,
            width: 620,
            height: 66,
            boxSizing: "border-box",
            borderRadius: 9,
            background: st >= k.at ? `${k.tone}0C` : "#fff",
            border: `1.5px solid ${st >= k.at ? `${k.tone}66` : C.line}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
            paddingLeft: 14,
          }}
        >
          <div style={{ width: 110, fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: k.tone }}>{k.t}</div>
          <div style={{ width: 130, fontFamily: F.ui, fontSize: 12.5, color: C.ink }}>{k.u}</div>
          <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{k.d}</div>
        </div>
      ))}

      {st >= 8 ? (
        <Note x={CX} y={520} w={620} tone={C.ctrl} title="和 OSPF 的根本区别">
          不泛洪。BGP 是两个发言人之间的一条 TCP 会话，点对点、可靠、按需。
        </Note>
      ) : null}

      {st >= 1 ? (
        <Card x={CX + 660} y={200} w={252} h={200} tone={C.ctrl} hot>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>一条会话长什么样</div>
          <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 11, color: C.ink2, lineHeight: 2 }}>
            AS1 发言人
            <br />↓ TCP 179
            <br />AS2 发言人
          </div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>Established 之后才交换路由</div>
        </Card>
      ) : null}

      {st >= 7 ? (
        <Note x={CX + 660} y={424} w={252} tone={C.warn} title="记法">
          开门、更新、保活、报错——四种报文，正事只有 Update 一件。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// BGP 六个状态
// --------------------------------------------------------------------------
const STATES = [
  { n: "Idle", d: "空闲，等启动事件" },
  { n: "Connect", d: "正在建 TCP" },
  { n: "Active", d: "连不上，重试中" },
  { n: "OpenSent", d: "Open 已发，等回应" },
  { n: "OpenConfirm", d: "等一个 Keepalive" },
  { n: "Established", d: "可以交换路由" },
];

export const VBgpState: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="BGP 的六个状态" sub="FSM" badge={<Chip x={1330} y={160} text="只有最后一步传路由" w={148} />} />

      {STATES.map((k, i) => {
        const on = st >= i + 1;
        const last = i === STATES.length - 1;
        return (
          <React.Fragment key={k.n}>
            <div
              style={{
                position: "absolute",
                left: CX + i * 148,
                top: 240,
                width: 136,
                height: 82,
                boxSizing: "border-box",
                borderRadius: 8,
                background: on ? (last ? C.okBg : `${C.data}0C`) : "#fff",
                border: `1.5px solid ${on ? (last ? C.ok : C.data) : C.line}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: on ? (last ? C.ok : C.data) : C.ink4 }}>{k.n}</div>
              <div style={{ fontFamily: F.ui, fontSize: 9.5, color: C.ink4, textAlign: "center", lineHeight: 1.3, padding: "0 6px" }}>{k.d}</div>
            </div>
            {i < STATES.length - 1 ? (
              <div style={{ position: "absolute", left: CX + i * 148 + 138, top: 272, fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>→</div>
            ) : null}
          </React.Fragment>
        );
      })}

      {st >= 4 ? (
        <Note x={CX} y={368} w={CW} tone={C.warn} title="Active 不是“活跃”">
          它是“连不上、正在重试”的意思。看到题目说 BGP 停在 Active，就是 TCP 建不起来。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={474} w={CW} tone={C.ok} title="前五个都在握手">
          只有 Established 才真正交换 Update；前面五个状态一个路由都不传。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 收口
// --------------------------------------------------------------------------
export const VOutro: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const cards = [
    { t: "RIP", a: "水平分割", b: "毒性逆转", c: "触发更新", tone: C.warn },
    { t: "OSPF", a: "五种分组", b: "区域 area 0", c: "LSA 1 / 2 / 3", tone: C.data },
    { t: "BGP", a: "四种报文", b: "六个状态", c: "TCP 179", tone: C.ctrl },
  ];
  return (
    <>
      <Head title="三块收口" sub="SUMMARY" badge={<Chip x={1330} y={160} text="9 个补漏考点" w={112} />} />

      {cards.map((k, i) => (
        <Card key={k.t} x={CX + i * 306} y={200} w={288} h={172} tone={k.tone} hot={st >= 1 + i}>
          <div style={{ fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: k.tone }}>{k.t}</div>
          {[k.a, k.b, k.c].map((t) => (
            <div key={t} style={{ marginTop: 9, fontFamily: F.ui, fontSize: 12, color: C.ink2 }}>
              · {t}
            </div>
          ))}
        </Card>
      ))}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 402, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>最容易出选择题的数字</div>
          <Tbl
            x={CX}
            y={426}
            w={CW}
            cols={[0.16, 0.24, 0.2, 0.2, 0.2]}
            head={["", "周期", "封装", "端口", "上限"]}
            rows={[
              ["RIP", "30 s 全表", "UDP", "520", "15 跳"],
              ["OSPF", "Hello 10 s", "IP 直接封装", "协议号 89", "—"],
              ["BGP", "Keepalive 60 s", "TCP", "179", "—"],
            ]}
            hot={st >= 6 ? 2 : -1}
            fs={12}
            rowH={38}
          />
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={588} w={CW} tone={C.data} title="三个封装">
          RIP 用 UDP 520，OSPF 直接用 IP 协议号 89，BGP 用 TCP 179。这三行几乎是送分题。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 686, padding: "10px 16px", borderRadius: 8, background: C.ink, color: "#fff", fontFamily: F.mono, fontSize: 12.5 }}>
          网络层合集到此收尾 · 下一章：数据链路层的纠错与滑动窗口
        </div>
      ) : null}
    </>
  );
};
