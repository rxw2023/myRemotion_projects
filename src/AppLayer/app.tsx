import React from "react";
import { APP, C, COL, CONTENT, F } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { AppView, KPS, NS } from "./state";
import { VCS, VDns, VDnsCache, VMap, VResolve } from "./views-a";
import { VCookie, VConn, VFtp, VFormat, VHttp, VMail } from "./views-b";

// ==========================================================================
// AppLab · 《应用层》
//
// 第六台软件：BusLab → PacketLab → FrameLab → SignalLab → LayerLab → AppLab
// 十一个 tab：总览 / C-S / DNS / 解析 / 缓存 / FTP / 邮件 / 格式 / HTTP / 连接 / Cookie
// ==========================================================================

const TABS = ["总览", "C-S", "DNS", "解析", "缓存", "FTP", "邮件", "格式", "HTTP", "连接", "Cookie"];

const TITLES: Record<AppView, { title: string; sub: string }> = {
  map: { title: "终于轮到「用」了", sub: "APPLICATION LAYER" },
  cs: { title: "谁在说话：C/S 还是 P2P", sub: "CLIENT-SERVER · PEER-TO-PEER" },
  dns: { title: "域名是分层的", sub: "DNS · DOMAIN NAME SPACE" },
  resolve: { title: "两种问法：递归与迭代", sub: "RECURSIVE · ITERATIVE" },
  dnscache: { title: "DNS 缓存与 TTL", sub: "CACHE · TTL" },
  ftp: { title: "FTP：两条 TCP 连接", sub: "FTP · CONTROL & DATA" },
  mail: { title: "一封邮件要走四段", sub: "EMAIL · SMTP · POP3" },
  format: { title: "信封、首部、主体", sub: "FORMAT · MIME" },
  http: { title: "HTTP：无状态的请求响应", sub: "WWW · HTTP" },
  conn: { title: "长短连接与流水线", sub: "KEEP-ALIVE · PIPELINING" },
  cookie: { title: "Cookie：给无状态打的补丁", sub: "COOKIE · SUMMARY" },
};

const VIEWS: Record<AppView, React.FC<{ s: NS }>> = {
  map: VMap,
  cs: VCS,
  dns: VDns,
  resolve: VResolve,
  dnscache: VDnsCache,
  ftp: VFtp,
  mail: VMail,
  format: VFormat,
  http: VHttp,
  conn: VConn,
  cookie: VCookie,
};

const PanelTop = APP.top + APP.bar;

const KPList: React.FC<{ upto: number }> = ({ upto }) => {
  let y = 48;
  return (
    <div style={{ position: "absolute", left: COL.list.x, top: PanelTop, width: COL.list.w, height: CONTENT.h - APP.bar, background: "#FCFDFF", borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 12, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>考点清单</div>
      <div style={{ position: "absolute", left: 18, top: 27, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>本章 19 · 五页合成</div>
      {KPS.map((k, i) => {
        const items: React.ReactNode[] = [];
        if (k.group) {
          items.push(<div key={`${k.code}-g`} style={{ position: "absolute", left: 18, top: y - 2, width: COL.list.w - 36, height: 1, background: C.line }} />);
          y += 9;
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
              height: 24,
              borderRadius: 4,
              background: now ? `${C.addr}14` : "transparent",
              display: "flex",
              alignItems: "center",
              gap: 6,
              paddingLeft: 6,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 26, fontFamily: F.mono, fontSize: 8.5, fontWeight: 700, color: done || now ? C.addr : C.ink4 }}>{k.code}</div>
            <div style={{ fontFamily: F.ui, fontSize: 10.5, color: done ? C.ink2 : now ? C.ink : C.ink3, fontWeight: now ? 700 : 500, whiteSpace: "nowrap" }}>{k.label}</div>
            {done ? <div style={{ marginLeft: "auto", marginRight: 4, fontFamily: F.mono, fontSize: 8.5, color: C.addr }}>✓</div> : null}
          </div>,
        );
        y += 25;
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

const PROPS: Record<AppView, { k: string; v: string; tone?: string }[]> = {
  map: [
    { k: "四块", v: "模型 / 域名 / 应用 / WWW" },
    { k: "模型", v: "C/S · P2P" },
    { k: "底层", v: "都踩在 TCP/UDP 上", tone: C.data },
  ],
  cs: [
    { k: "C/S", v: "中心化，请求-响应", tone: C.data },
    { k: "P2P", v: "对等，去中心", tone: C.ok },
    { k: "C/S 例子", v: "浏览器 · 邮件" },
    { k: "P2P 例子", v: "BT · Skype · 区块链" },
  ],
  dns: [
    { k: "域名", v: "右到左逐级具体" },
    { k: "根", v: "只指路" },
    { k: "顶级", v: ".com / .org" },
    { k: "权威", v: "存记录" },
    { k: "本地", v: "替你跑腿", tone: C.ctrl },
  ],
  resolve: [
    { k: "递归", v: "问一次，你替我办", tone: C.ctrl },
    { k: "迭代", v: "给线索，我自己问", tone: C.warn },
    { k: "组合", v: "主机→本地递归" },
    { k: "组合", v: "本地→各级迭代" },
  ],
  dnscache: [
    { k: "三层", v: "浏览器 / OS / 本地 DNS" },
    { k: "TTL", v: "秒，记录存活时间", tone: C.ok },
    { k: "过期", v: "丢弃，重新解析" },
    { k: "影响", v: "换 IP 的生效延迟" },
  ],
  ftp: [
    { k: "控制连接", v: "21，一直开着", tone: C.data },
    { k: "数据连接", v: "按需建立", tone: C.ok },
    { k: "主动", v: "服务器连客户端" },
    { k: "被动", v: "客户端连服务器" },
    { k: "模式", v: "ASCII / 二进制" },
  ],
  mail: [
    { k: "组成", v: "UA · 服务器 · 协议" },
    { k: "SMTP", v: "25，推", tone: C.ctrl },
    { k: "POP3", v: "110，拉", tone: C.ok },
    { k: "IMAP", v: "在服务器上管邮件" },
  ],
  format: [
    { k: "信封", v: "系统填" },
    { k: "首部", v: "To / From / Subject" },
    { k: "主体", v: "用户写" },
    { k: "MIME", v: "非 ASCII · 多媒体 · 多部分", tone: C.warn },
  ],
  http: [
    { k: "特点", v: "无状态", tone: C.bad },
    { k: "方法", v: "GET/POST/PUT/DELETE/HEAD" },
    { k: "状态码", v: "200 / 404 / 500" },
    { k: "首部", v: "Content-Type 等" },
  ],
  conn: [
    { k: "1.0", v: "默认短连接" },
    { k: "1.1", v: "默认长连接", tone: C.data },
    { k: "流水线", v: "不等响应连着发" },
    { k: "坑", v: "队头阻塞", tone: C.warn },
  ],
  cookie: [
    { k: "下发", v: "Set-Cookie" },
    { k: "回带", v: "Cookie 首部" },
    { k: "存哪", v: "Cookie 在浏览器" },
    { k: "Session", v: "在服务器", tone: C.ctrl },
  ],
};

const FOOTNOTES: Record<AppView, string> = {
  map: "应用层协议最多最杂，但每一个都踩在 TCP 或 UDP 的端口上",
  cs: "C/S 靠中心，P2P 靠人多",
  dns: "根只指路、顶级报地址、权威存记录、本地替你跑",
  resolve: "客户端到本地用递归，本地往上用迭代",
  dnscache: "TTL 决定这条记录能活多久，也决定换 IP 多久生效",
  ftp: "控制连接一直在，数据连接按需开；二进制内容别用 ASCII 传",
  mail: "发信靠推（SMTP），收信靠拉（POP3）",
  format: "信封系统填，首部关键字冒号值，MIME 让邮件能装中文和附件",
  http: "无状态是本性，Cookie 是补丁",
  conn: "长短连接看 TCP 复不复用，流水线看请求要不要等",
  cookie: "Cookie 存浏览器、Session 存服务器，两个配合才有登录态",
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
    <div style={{ position: "absolute", left: 20, top: 340, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>五层进度</div>
    <div style={{ position: "absolute", left: 20, top: 362, display: "flex", gap: 6, flexWrap: "wrap", width: 340 }}>
      <Tag tone="ok">物理 ✓</Tag>
      <Tag tone="ok">链路 ✓</Tag>
      <Tag tone="ok">网络 ✓</Tag>
      <Tag tone="warn">传输 →</Tag>
      <Tag tone="warn">应用 →</Tag>
    </div>
  </div>
);

export const AppLayerApp: React.FC<{ s: NS }> = ({ s }) => {
  const View = VIEWS[s.view];
  const idx = (Object.keys(VIEWS) as AppView[]).indexOf(s.view);
  return (
    <Frame
      title="AppLab — 应用协议分析仪"
      subtitle="· 应用层 · 模型 / DNS / 邮件 / 万维网"
      tabs={TABS}
      activeTab={idx}
      status={<span>{s.status ?? ""}</span>}
      right={
        <div style={{ display: "flex", gap: 6 }}>
          <Tag tone="mute">19 考点</Tag>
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
