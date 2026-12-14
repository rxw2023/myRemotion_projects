import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Step, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 1~5：全景 / ARP / DHCP / ICMP / 工具
// ==========================================================================

// --------------------------------------------------------------------------
// 全景：一条路径，两次寻址
// --------------------------------------------------------------------------
const NODES = [
  { x: CX, w: 138, n: "PC1", s: "192.168.1.2", mac: "AA-01" },
  { x: 660, w: 96, n: "交换机", s: "二层", mac: "—" },
  { x: 782, w: 118, n: "R1", s: "192.168.1.1", mac: "BB-01" },
  { x: 926, w: 118, n: "R2", s: "10.0.0.2", mac: "CC-01" },
  { x: 1076, w: 150, n: "服务器", s: "10.1.1.5", mac: "DD-01" },
];

const ROADMAP = [
  { n: "地址解析", d: "ARP" },
  { n: "自动配置", d: "DHCP" },
  { n: "差错报告", d: "ICMP" },
  { n: "选路", d: "RIP / OSPF / BGP" },
  { n: "边界", d: "NAT" },
  { n: "架构", d: "SDN" },
];

export const VMap: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="一条路径，两次寻址" sub="END TO END" badge={<Chip x={1310} y={160} text="6 页串讲" w={82} />} />
      {NODES.map((n, i) => (
        <React.Fragment key={n.n}>
          <Box x={n.x} y={244} w={n.w} h={104} name={n.n} sub={n.s} hot={st >= 2 && (i === 0 || i === 4)} />
          {i < NODES.length - 1 ? <Lines pts={[[n.x + n.w, 296, NODES[i + 1].x, 296]]} color={C.line2} w={3} /> : null}
        </React.Fragment>
      ))}
      {NODES.map((n) => (
        <div key={`m${n.n}`} style={{ position: "absolute", left: n.x, top: 358, width: n.w, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
          {n.mac}
        </div>
      ))}

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX, top: 392, display: "flex", gap: 10 }}>
          <div style={{ padding: "7px 12px", borderRadius: 6, background: C.dataBg, border: `1px solid ${C.data}44`, fontFamily: F.mono, fontSize: 12, color: C.data }}>
            IP 不变：192.168.1.2 → 10.1.1.5
          </div>
          <div style={{ padding: "7px 12px", borderRadius: 6, background: C.warnBg, border: `1px solid ${C.warn}44`, fontFamily: F.mono, fontSize: 12, color: C.warn }}>
            MAC 每跳换一次
          </div>
        </div>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 448, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>这一集要收的六件事</div>
          {ROADMAP.map((k, i) => (
            <Card key={k.n} x={CX + (i % 3) * 306} y={470 + Math.floor(i / 3) * 92} w={288} h={80} tone={C.addr} hot>
              <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{k.n}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 11, color: C.addr }}>{k.d}</div>
            </Card>
          ))}
        </>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={664} w={700} tone={C.data} title="一句话">
          IP 定位终点，MAC 定位下一跳。这一章剩下的所有机制，都是围着这句话转的。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// ARP
// --------------------------------------------------------------------------
const ARP_STEPS = [
  { t: "广播请求", d: "目的 MAC = FF-FF-FF-FF-FF-FF" },
  { t: "全网都能收到", d: "只有 IP 对得上的那台应答" },
  { t: "单播响应", d: "把自己的 MAC 告诉请求方" },
  { t: "写进缓存", d: "下次直接查表，不再广播" },
];

export const VArp: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="ARP：IP 换成 MAC" sub="ADDRESS RESOLUTION" badge={<Chip x={1290} y={160} text="同一网段内" w={102} />} />

      <Box x={CX} y={206} w={140} h={88} name="PC1" sub="192.168.1.2" hot={st >= 1} />
      <Box x={690} y={206} w={96} h={88} name="交换机" sub="二层" />
      <Box x={830} y={206} w={140} h={88} name="PC2" sub="192.168.1.3" />
      <Box x={1010} y={206} w={140} h={88} name="PC3" sub="192.168.1.4" hot={st >= 2} />
      <Lines pts={[[CX + 140, 250, 690, 250]]} color={C.line2} w={3} />
      <Lines pts={[[786, 250, 830, 250]]} color={C.line2} w={3} />
      <Lines pts={[[970, 250, 1010, 250]]} color={C.line2} w={3} />

      {st >= 1 ? (
        <div style={{ position: "absolute", left: 700, top: 306, fontFamily: F.mono, fontSize: 11, color: C.warn }}>广播：谁是 192.168.1.4？</div>
      ) : null}
      {st >= 2 ? (
        <div style={{ position: "absolute", left: 1010, top: 168, fontFamily: F.mono, fontSize: 11, color: C.ok }}>单播：我的 MAC 是 DD-01</div>
      ) : null}

      {ARP_STEPS.map((k, i) => (
        <Step key={k.t} x={CX} y={330 + i * 62} w={700} no={i + 1} title={k.t} desc={k.d} hot={st >= 1 + i} />
      ))}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX + 724, top: 330, fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.4 }}>ARP 缓存</div>
          <Tbl
            x={CX + 724}
            y={352}
            w={184}
            cols={[0.62, 0.38]}
            head={["IP", "MAC"]}
            rows={[
              ["192.168.1.4", "DD-01"],
              ["192.168.1.5", "CC-02"],
            ]}
            hot={0}
            fs={10.5}
            rowH={30}
          />
          <div style={{ position: "absolute", left: CX + 724, top: 450, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>动态 · 会老化</div>
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={604} w={720} tone={C.warn} title="跨网段怎么办">
          目的不在本网段，就问网关的 MAC。所以包先发给路由器，再由路由器用自己的 MAC 继续下一跳。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// DHCP
// --------------------------------------------------------------------------
const DORA = [
  { k: "D", n: "Discover", d: "客户端广播找服务器", a: "0.0.0.0 → 255.255.255.255", tone: C.data },
  { k: "O", n: "Offer", d: "服务器给一个可用地址", a: "附掩码 / 网关 / 租期", tone: C.ctrl },
  { k: "R", n: "Request", d: "客户端广播说我要这个", a: "让所有服务器都知道选择", tone: C.addr },
  { k: "A", n: "Ack", d: "服务器确认，租约生效", a: "到期要续租", tone: C.ok },
];

export const VDhcp: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="DHCP：地址从哪来" sub="DORA" badge={<Chip x={1316} y={160} text="UDP 67 / 68" w={92} />} />

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX, top: 200, display: "flex", gap: 8 }}>
          {DORA.map((d) => (
            <div key={d.k} style={{ fontFamily: F.mono, fontSize: 26, fontWeight: 700, color: d.tone }}>
              {d.k}
            </div>
          ))}
          <div style={{ marginLeft: 14, alignSelf: "center", fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>四个字母连起来就是全过程</div>
        </div>
      ) : null}

      {DORA.map((d, i) => (
        <Card key={d.k} x={CX + i * 232} y={250} w={214} h={168} tone={d.tone} hot={st >= 3 + i} dim={st < 2 + i}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <div style={{ fontFamily: F.mono, fontSize: 22, fontWeight: 700, color: d.tone }}>{d.k}</div>
            <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{d.n}</div>
          </div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, lineHeight: 1.5, color: C.ink2 }}>{d.d}</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 10, color: C.ink4, lineHeight: 1.4 }}>{d.a}</div>
        </Card>
      ))}

      {st >= 3 ? (
        <Note x={CX} y={452} w={CW} tone={C.data} title="为什么 Discover 的源地址是 0.0.0.0">
          因为它还没有地址。目的地址写全 1，是本地广播，同一网段内所有设备都能收到。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={556} w={CW} tone={C.ctrl} title="Request 为什么还要广播">
          它是在告诉所有发过 Offer 的服务器：我选了这家，你们其余的可以收回了。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// ICMP
// --------------------------------------------------------------------------
export const VIcmp: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="ICMP：出错了报一声" sub="ERROR REPORT" badge={<Chip x={1300} y={160} text="封装在 IP 里" w={102} />} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>差错报文 · 五类</div>
      <Tbl
        x={CX}
        y={220}
        w={520}
        cols={[0.34, 0.66]}
        head={["类型", "什么时候发"]}
        rows={[
          ["终点不可达", "网络 / 主机 / 协议 / 端口不可达"],
          ["源点抑制", "拥塞了，请放慢"],
          ["重定向", "有更好的下一跳"],
          ["超时", "TTL 归零 / 分片重组超时"],
          ["参数错误", "首部字段有错"],
        ]}
        hot={st >= 2 ? Math.min(4, st - 2) : -1}
        fs={12}
        rowH={42}
      />

      <div style={{ position: "absolute", left: 1060, top: 196, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>查询报文 · 三类</div>
      <Tbl
        x={1060}
        y={220}
        w={348}
        cols={[1]}
        head={["用途"]}
        rows={[["回送请求 / 应答"], ["时间戳请求 / 应答"], ["地址掩码请求 / 应答"]]}
        hot={st >= 5 ? 0 : -1}
        fs={12}
        rowH={42}
      />

      {st >= 3 ? (
        <Note x={CX} y={478} w={520} tone={C.warn} title="不可达再细分">
          网络不可达、主机不可达、协议不可达、端口不可达、需要分片但设了 DF。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={586} w={CW} tone={C.bad} title="这几种不该发">
          对 ICMP 差错报文本身不再报错；只对第一个分片报错；目的地址是广播或多播时不报错。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// ping / traceroute
// --------------------------------------------------------------------------
export const VTools: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="两个工具" sub="PING · TRACEROUTE" />

      <Card x={CX} y={206} w={440} h={300} tone={C.data} hot={st >= 1}>
        <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: C.data }}>ping</div>
        <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 12, lineHeight: 1.5, color: C.ink2 }}>
          发一个回送请求，等一个回送应答，算一次往返时间。
        </div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, opacity: st >= 1 + i * 0.2 ? 1 : 0.3 }}>
            <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4, width: 54 }}>seq={i}</div>
            <div style={{ height: 6, width: 120 + i * 26, background: C.dataBg, borderRadius: 3, border: `1px solid ${C.data}44` }} />
            <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.data }}>{(3 + i * 1.7).toFixed(1)} ms</div>
          </div>
        ))}
      </Card>

      <Card x={CX + 466} y={206} w={446} h={300} tone={C.ctrl} hot={st >= 4}>
        <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: C.ctrl }}>traceroute</div>
        <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 12, lineHeight: 1.5, color: C.ink2 }}>
          TTL 从 1 开始加一，每一跳的路由器都会被逼着回一个超时。
        </div>
        {["TTL=1 → R1 超时", "TTL=2 → R2 超时", "TTL=3 → R3 超时", "TTL=n → 目标 端口不可达"].map((t, i) => (
          <div key={t} style={{ marginTop: 9, fontFamily: F.mono, fontSize: 11, color: st >= 4 + i ? C.ink : C.ink4, opacity: st >= 4 + i ? 1 : 0.35 }}>
            {t}
          </div>
        ))}
      </Card>

      {st >= 3 ? (
        <Note x={CX} y={528} w={440} tone={C.data} title="ping 能看出什么">
          通不通、往返时延、丢包率。它检测的是可达性，不是带宽。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX + 466} y={528} w={446} tone={C.ctrl} title="为什么是端口不可达">
          traceroute 用 UDP 打一个高位端口，目标主机没程序听，只好回端口不可达——这就说明走到了。
        </Note>
      ) : null}
    </>
  );
};
