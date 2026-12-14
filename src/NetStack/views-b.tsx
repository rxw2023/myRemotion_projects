import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note, Tbl } from "../shared/ls/box";
import { DomainMap, Tower } from "./parts";

// ==========================================================================
// 视图 6~10：PDU / 两域 / 设备 / 协议 / 收口
// ==========================================================================

// --------------------------------------------------------------------------
// PDU 与封装
// --------------------------------------------------------------------------
const ENC = [
  { w: 190, head: "", body: "应用数据", tone: C.ok, label: "应用层" },
  { w: 236, head: "TCP 首部", body: "应用数据", tone: C.ctrl, label: "传输层 + TCP 头" },
  { w: 286, head: "IP 首部", body: "TCP 段", tone: C.data, label: "网络层 + IP 头" },
  { w: 330, head: "帧头", body: "IP 分组", tone: C.warn, label: "链路层 + 帧头帧尾" },
];

export const VPdu: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const hot = st >= 1 ? Math.min(7, st) : 0;
  return (
    <>
      <Head title="每层的数据都换个名字" sub="PDU · ENCAPSULATION" />

      <Tower x={CX} y={208} w={470} rowH={50} gap={8} hot={hot} done={hot} showPdu />

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX + 520, top: 200, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>封装：往下走一层，加一个首部</div>
          {ENC.map((e, i) => (
            <React.Fragment key={e.body}>
              <div
                style={{
                  position: "absolute",
                  left: CX + 520,
                  top: 232 + i * 74,
                  width: e.w,
                  height: 44,
                  boxSizing: "border-box",
                  border: `1.5px solid ${e.tone}`,
                  borderRadius: 5,
                  display: "flex",
                  opacity: st >= 5 + i ? 1 : 0.3,
                }}
              >
                {e.head ? (
                  <div style={{ width: i === 1 ? 46 : i === 2 ? 54 : 40, background: `${e.tone}26`, borderRight: `1.5px solid ${e.tone}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 8.5, color: e.tone }}>
                    {e.head}
                  </div>
                ) : null}
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 10, color: C.ink2 }}>{e.body}</div>
                {i === 3 ? <div style={{ width: 30, background: `${e.tone}26`, borderLeft: `1.5px solid ${e.tone}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 8, color: e.tone }}>FCS</div> : null}
              </div>
              <div style={{ position: "absolute", left: CX + 520 + e.w + 10, top: 242 + i * 74, fontFamily: F.mono, fontSize: 9, color: e.tone }}>{e.label}</div>
            </React.Fragment>
          ))}
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={546} w={470} tone={C.data} title="两个方向">
          发送方一层层加首部 = 封装；接收方一层层剥掉 = 解封装。首部是"给对端同一层的"，不是给用户的。
        </Note>
      ) : null}

      {st >= 8 ? (
        <Note x={CX + 520} y={552} w={392} tone={C.warn} title="英文名要记">
          transport 叫 segment、network 叫 packet、link 叫 frame、physical 叫 bit。选择题常常直接给英文。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 冲突域 / 广播域
// --------------------------------------------------------------------------
export const VDomains: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="一个广播，能传多远" sub="COLLISION · BROADCAST DOMAIN" />

      {st >= 2 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>冲突域：同时发就可能撞车的范围</div>
          <DomainMap x={CX + 24} y={244} mode="collision" tone={C.warn} />
        </>
      ) : null}

      {st >= 3 ? (
        <Note x={CX + 560} y={236} w={352} tone={C.warn} title="集线器不隔离">
          所有端口在同一个冲突域里：一人发，全体收；两人同时发，就撞。所以它必须靠 CSMA/CD 抢线。
        </Note>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 430, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>广播域：一个广播能传到的范围</div>
          <DomainMap x={CX + 24} y={474} mode="broadcast" tone={C.data} />
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX + 560} y={466} w={352} tone={C.data} title="交换机不拦广播">
          广播帧会从除来源以外的所有端口发出去。要拦住它，得靠路由器——路由器每个接口一个广播域。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={672} w={CW} tone={C.ok} title="两句话背下来">
          交换机隔离冲突域，路由器隔离广播域。再往下一层：集线器两个都不隔离，路由器两个都隔离。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 设备表
// --------------------------------------------------------------------------
const MARK = (ok: boolean) => (
  <span style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: ok ? C.ok : C.bad }}>{ok ? "✓" : "✗"}</span>
);

const DEVS = [
  { n: "中继器", l: "物理层", c: false, b: false },
  { n: "集线器", l: "物理层", c: false, b: false },
  { n: "网桥", l: "数据链路层", c: true, b: false },
  { n: "交换机", l: "数据链路层", c: true, b: false },
  { n: "路由器", l: "网络层", c: true, b: true },
];

export const VDevices: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const hotRow = st >= 2 ? Math.min(4, st - 1) : -1;
  return (
    <>
      <Head title="五个设备，两个域" sub="DEVICES" />

      {st >= 1 ? (
        <Tbl
          x={CX}
          y={214}
          w={CW}
          cols={[0.24, 0.26, 0.25, 0.25]}
          head={["设备", "属于哪一层", "隔离冲突域", "隔离广播域"]}
          rows={DEVS.map((d) => [d.n, d.l, MARK(d.c), MARK(d.b)])}
          hot={hotRow}
          fs={13}
          rowH={52}
          tone={C.data}
        />
      ) : null}

      {st >= 5 ? (
        <div style={{ position: "absolute", left: CX, top: 540, display: "flex", gap: 12 }}>
          <Card x={CX} y={540} w={432} h={104} tone={C.data} hot>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>网桥和交换机是一回事</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>交换机 = 多端口的网桥。看清 MAC 地址，按表转发；端口多了，就叫交换机。</div>
          </Card>
          <Card x={CX + 448} y={540} w={464} h={104} tone={C.warn} hot={st >= 6}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>判据只有一条</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>看不懂帧 → 两个域都拦不住；看得懂 MAC 但看不懂 IP → 只隔冲突域；看得懂 IP → 才能隔广播域。</div>
          </Card>
        </div>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={664} w={CW} tone={C.ok} title="一句总结">
          设备的层次，就是它"能看懂到哪一层"。看不懂的那一层之下，它一律当电信号转发。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 协议
// --------------------------------------------------------------------------
const APP_PROTOS: [string, string, string, string][] = [
  ["HTTP / HTTPS", "80 / 443", "TCP", "网页浏览，HTTPS 是加密版"],
  ["FTP", "20 / 21", "TCP", "文件传输，20 数据、21 控制"],
  ["SMTP", "25", "TCP", "发邮件"],
  ["POP3", "110 / 995", "TCP", "收邮件，995 是加密版"],
  ["DNS", "53", "UDP / TCP", "域名解析"],
  ["DHCP", "67 / 68", "UDP", "自动分配 IP"],
];

export const VProtos: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="协议：三个要素，四层清单" sub="PROTOCOLS" />

      {[
        { t: "语法", d: "信息的格式与结构", tone: C.data, at: 1 },
        { t: "语义", d: "控制信息的含义", tone: C.ctrl, at: 1 },
        { t: "时序", d: "事件发生的先后", tone: C.warn, at: 1 },
      ].map((k, i) => (
        <Card key={k.t} x={CX + i * 308} y={200} w={296} h={86} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.d}</div>
        </Card>
      ))}

      {st >= 2 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 310, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>应用层：记六个端口</div>
          <Tbl
            x={CX}
            y={336}
            w={600}
            cols={[0.27, 0.2, 0.25, 0.28]}
            head={["协议", "端口", "下层", "干什么"]}
            rows={APP_PROTOS.map((r) => [r[0], r[1], r[2], r[3]])}
            hot={st >= 3 ? Math.min(5, st - 3) : -1}
            fs={11.5}
            rowH={40}
            tone={C.ok}
          />
        </>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX + 620, top: 310 }}>
          <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>下面三层，各记几个名字</div>
          {[
            { l: "传输层", list: "TCP 面向连接、可靠 · UDP 无连接、快", tone: C.ctrl },
            { l: "网络层", list: "IP 不可靠无连接 · ICMP 报错诊断", tone: C.data },
            { l: "网络层（路由）", list: "RIP / OSPF 管内 · BGP 管外 · NAT 转换", tone: C.data },
            { l: "链路层", list: "ARP 解 MAC · PPP 点对点 · HDLC 面向比特", tone: C.addr },
          ].map((k, i) => (
            <div key={k.l} style={{ marginTop: i === 0 ? 16 : 12, width: 292, borderLeft: `3px solid ${k.tone}`, background: `${k.tone}0A`, borderRadius: "0 6px 6px 0", padding: "8px 10px" }}>
              <div style={{ fontFamily: F.mono, fontSize: 9.5, color: k.tone }}>{k.l}</div>
              <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 11, color: C.ink2, lineHeight: 1.55 }}>{k.list}</div>
            </div>
          ))}
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={648} w={600} tone={C.warn} title="考试口径">
          应用层协议只考"端口 + 下层是 TCP 还是 UDP"这两件事，别去背报文格式。DNS 记住：平时 UDP，区域传输才用 TCP。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 收口
// --------------------------------------------------------------------------
export const VSum: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="四句话收口" sub="SUMMARY" />

      {[
        { n: "1", t: "分层", d: "七层 / 四层 / 五层，合并关系别记反", tone: C.data, at: 1 },
        { n: "2", t: "数据", d: "每层有 PDU，往下加首部叫封装", tone: C.ctrl, at: 2 },
        { n: "3", t: "设备", d: "看得懂什么，决定它拦得住什么", tone: C.warn, at: 3 },
        { n: "4", t: "协议", d: "语法、语义、时序，各层各有各的一套", tone: C.ok, at: 4 },
      ].map((k, i) => (
        <Card key={k.n} x={CX} y={206 + i * 102} w={720} h={88} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: st >= k.at ? k.tone : "#E6ECF5", color: st >= k.at ? "#fff" : C.ink4, fontFamily: F.mono, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>{k.n}</div>
            <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink, width: 56 }}>{k.t}</div>
            <div style={{ fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>{k.d}</div>
          </div>
        </Card>
      ))}

      {st >= 5 ? (
        <Note x={CX + 760} y={206} w={152} tone={C.data} title="地图">
          这一章是全书的地图，后面每章都是把它拆开。
        </Note>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 640, display: "flex", gap: 10 }}>
          {[
            { t: "物理层 ✓", tone: C.ok },
            { t: "链路层 ✓", tone: C.ok },
            { t: "网络层 ✓", tone: C.ok },
            { t: "传输层 →", tone: C.warn },
            { t: "应用层 →", tone: C.warn },
          ].map((k) => (
            <div key={k.t} style={{ height: 36, padding: "0 14px", borderRadius: 7, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 11, color: C.ink2 }}>
              {k.t}
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};
