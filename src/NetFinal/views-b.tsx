import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Step, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 6~9：路由表 / 转发 / RIP / OSPF+BGP
// ==========================================================================

// --------------------------------------------------------------------------
// 路由表与最长前缀匹配
// --------------------------------------------------------------------------
const ROUTES = [
  { net: "192.168.1.0/24", mask: "255.255.255.0", nh: "直连", if: "IF1", len: 24 },
  { net: "192.168.0.0/16", mask: "255.255.0.0", nh: "10.0.0.2", if: "IF2", len: 16 },
  { net: "0.0.0.0/0", mask: "0.0.0.0", nh: "10.0.0.1", if: "IF3", len: 0 },
];

export const VRtable: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="路由表与最长前缀匹配" sub="LONGEST PREFIX" badge={<Chip x={1300} y={160} text="目的 192.168.1.100" w={148} />} />

      <Tbl
        x={CX}
        y={200}
        w={CW}
        cols={[0.26, 0.24, 0.24, 0.14, 0.12]}
        head={["目的网络", "子网掩码", "下一跳", "接口", "度量"]}
        rows={ROUTES.map((r) => [r.net, r.mask, r.nh, r.if, "0"])}
        hot={st >= 4 ? 0 : -1}
        fs={13}
        rowH={40}
      />

      <div style={{ position: "absolute", left: CX, top: 390, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        拿 192.168.1.100 逐行比前缀，三条都命中 →
      </div>

      {ROUTES.map((r, i) => (
        <div key={r.net} style={{ position: "absolute", left: CX, top: 418 + i * 62, width: 700, opacity: st >= 3 ? 1 : 0.35 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 168, fontFamily: F.mono, fontSize: 12, color: C.ink2 }}>{r.net}</div>
            <div style={{ position: "relative", width: 400, height: 18, borderRadius: 4, background: "#F2F5FA", border: `1px solid ${C.line}` }}>
              <div
                style={{
                  width: `${(r.len / 32) * 100}%`,
                  height: "100%",
                  background: i === 0 ? C.data : `${C.ink4}55`,
                  borderRadius: 3,
                }}
              />
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 11.5, color: i === 0 ? C.data : C.ink4, fontWeight: i === 0 ? 700 : 500 }}>
              {r.len} 位{i === 0 && st >= 4 ? " ← 选它" : ""}
            </div>
          </div>
        </div>
      ))}

      {st >= 6 ? (
        <Note x={CX} y={614} w={CW} tone={C.warn} title="为什么要最长">
          前缀越长，覆盖范围越小，路由越具体。三条都命中时，只有最具体的那条是对的。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={706} w={CW} tone={C.data} title="默认路由">
          0.0.0.0/0 什么都匹配，但前缀最短，所以只有别的都不命中时才用它——它是兜底，不是一条真路由。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 分组转发
// --------------------------------------------------------------------------
export const VForward: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const steps = [
    { t: "取目的 IP", d: "从首部读出目的地址" },
    { t: "查表 · 最长前缀", d: "命中就定下出接口和下一跳" },
    { t: "没命中走默认路由", d: "再没有就丢弃，回 ICMP 不可达" },
    { t: "TTL 减一", d: "减到 0 就丢，回 ICMP 超时" },
    { t: "必要时分片 / NAT，重算校验和", d: "从出接口发出去" },
  ];
  return (
    <>
      <Head title="分组转发五步" sub="FORWARDING" />

      {steps.map((k, i) => (
        <Step key={k.t} x={CX} y={200 + i * 64} w={540} no={i + 1} title={k.t} desc={k.d} hot={st >= 1 + i} h={56} />
      ))}

      <Card x={CX + 570} y={200} w={342} h={236} tone={C.warn} hot={st >= 5}>
        <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>转发时改哪些字段</div>
        {[
          ["TTL", "减 1"],
          ["首部校验和", "必须重算"],
          ["源 / 目的 IP", "仅 NAT 时改"],
          ["总长 · 标志 · 片偏移", "仅分片时改"],
        ].map((r) => (
          <div key={r[0]} style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>{r[0]}</span>
            <span style={{ fontFamily: F.mono, fontSize: 11, color: C.warn }}>{r[1]}</span>
          </div>
        ))}
      </Card>

      <Card x={CX + 570} y={456} w={342} h={172} tone={C.data} hot={st >= 2}>
        <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>路由表怎么来</div>
        <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, lineHeight: 1.6, color: C.ink2 }}>
          <b>静态</b>：手工配，稳定但不自愈。
          <br />
          <b>动态</b>：协议学习，能自动适应拓扑变化，代价是要算、要交换。
        </div>
      </Card>

      {st >= 7 ? (
        <Note x={CX} y={672} w={CW} tone={C.ctrl} title="路由协议的两个作用">
          一是自动学习、拓扑变了能自己改；二是在多条路里挑一条最优的，靠的是跳数、带宽、延迟这些度量。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// RIP
// --------------------------------------------------------------------------
export const VRip: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="RIP：只数跳数" sub="DISTANCE VECTOR" badge={<Chip x={1320} y={160} text="最大 15 跳" w={88} />} />

      {[
        { x: CX, n: "AS 1", d: "内部 IGP：RIP / OSPF" },
        { x: 800, n: "AS 2", d: "内部 IGP" },
        { x: 1104, n: "AS 3", d: "内部 IGP" },
      ].map((a, i) => (
        <React.Fragment key={a.n}>
          <Box x={a.x} y={200} w={280} h={86} name={a.n} sub={a.d} hot={st >= 1} tone={C.ctrl} />
          {i < 2 ? <Lines pts={[[a.x + 280, 243, a.x + 320, 243]]} color={C.ctrl} w={3} dash /> : null}
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: 1074, top: 178, fontFamily: F.mono, fontSize: 10.5, color: C.ctrl }}>BGP</div>
      <div style={{ position: "absolute", left: 806, top: 178, fontFamily: F.mono, fontSize: 10.5, color: C.ctrl }}>BGP</div>
      <div style={{ position: "absolute", left: CX, top: 296, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        AS 内部用 IGP，AS 之间用 EGP（今天只有 BGP）
      </div>

      {["初始化：只有直连", "每 30s 广播全表", "邻居向量加一，比小就换", "收敛"].map((t, i) => (
        <Card key={t} x={CX + i * 232} y={340} w={214} h={92} tone={C.data} hot={st >= 2 + i} dim={st < 2 + i}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.data, fontWeight: 700 }}>0{i + 1}</div>
          <div style={{ marginTop: 6, fontFamily: F.ui, fontSize: 12, color: C.ink, lineHeight: 1.4 }}>{t}</div>
        </Card>
      ))}

      <div style={{ position: "absolute", left: CX, top: 462, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>
        坏消息传得慢：X 断了，跳数一跳一跳往上加
      </div>
      {[3, 4, 5, 6, 7, 8, 12, 15, 16].map((n, i) => (
        <div
          key={n}
          style={{
            position: "absolute",
            left: CX + i * 76,
            top: 486,
            width: 64,
            height: 40,
            borderRadius: 6,
            background: n >= 16 ? "#FDECEC" : C.warnBg,
            border: `1px solid ${n >= 16 ? C.bad : C.warn}55`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F.mono,
            fontSize: 13,
            fontWeight: 700,
            color: n >= 16 ? C.bad : C.warn,
            opacity: st >= 6 ? 1 : 0.35,
          }}
        >
          {n}
        </div>
      ))}
      <div style={{ position: "absolute", left: CX + 9 * 76 - 24, top: 500, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>不可达</div>

      {st >= 7 ? (
        <Note x={CX} y={560} w={CW} tone={C.bad} title="根因">
          它只看“邻居说能到”，不看这条路径是不是绕回了自己。所以坏消息要一圈一圈传，好消息却一步到位。
        </Note>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={664} w={CW} tone={C.ctrl} title="RIP 三个数字">
          跳数最大 15，16 表示不可达；每 30 秒广播一次全表；用 UDP 封装，端口 520。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// OSPF + BGP + 对比
// --------------------------------------------------------------------------
export const VOspf: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="OSPF 与 BGP" sub="LINK STATE · PATH VECTOR" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: C.data }}>OSPF · 链路状态</div>
      {["每台路由器泛洪自己的链路状态 LSA", "所有人攒出同一张全网拓扑（LSDB）", "各自跑 Dijkstra，算最短路径树", "有全局视图，收敛快"].map((t, i) => (
        <Step key={t} x={CX} y={222 + i * 58} w={420} no={i + 1} title={t} hot={st >= 1 + i} h={50} />
      ))}

      <div style={{ position: "absolute", left: 960, top: 196, fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: C.ctrl }}>BGP · 路径向量</div>
      {["AS 之间交换“到某网段的整条 AS 路径”", "每个 AS 派一个 BGP 发言人，用 TCP 建会话", "不看跳数，看策略：能不能过、值不值"].map((t, i) => (
        <Card key={t} x={960} y={222 + i * 74} w={448} h={66} tone={C.ctrl} hot={st >= 5 + i} dim={st < 5 + i}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, color: C.ink2, lineHeight: 1.5 }}>{t}</div>
        </Card>
      ))}

      {st >= 8 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 480, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三者对比 · 记这几行就够</div>
          <Tbl
            x={CX}
            y={504}
            w={CW}
            cols={[0.2, 0.26, 0.27, 0.27]}
            head={["", "RIP", "OSPF", "BGP"]}
            rows={[
              ["封装", "UDP", "直接进 IP", "TCP"],
              ["传什么", "距离向量", "链路状态", "路径属性"],
              ["算法", "Bellman-Ford", "Dijkstra", "策略驱动"],
              ["范围", "小型网", "企业网", "AS 之间"],
            ]}
            fs={12.5}
            rowH={38}
          />
        </>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={700} w={CW} tone={C.data} title="一句话">
          RIP 传距离，OSPF 传链路，BGP 传路径。三个词，别记混。
        </Note>
      ) : null}
    </>
  );
};
