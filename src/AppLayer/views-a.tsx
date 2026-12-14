import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note } from "../shared/ls/box";
import { Arrow, ResolveMap, ServerTiers } from "./parts";

// ==========================================================================
// 视图 1~5：总览 / C-S / 域名 / 解析 / 缓存
// ==========================================================================

const FOUR = [
  { t: "应用模型", d: "C/S 与 P2P", tone: C.data, at: 3 },
  { t: "域名", d: "DNS 把名字换成 IP", tone: C.ctrl, at: 4 },
  { t: "经典应用", d: "FTP / 邮件 / 万维网", tone: C.warn, at: 5 },
  { t: "万维网", d: "HTTP 考得最多", tone: C.ok, at: 6 },
];

export const VMap: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="终于轮到「用」了" sub="APPLICATION LAYER" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        这一层协议最多、最杂：每种应用都有自己的规矩
      </div>

      {FOUR.map((k, i) => (
        <Card key={k.t} x={CX + i * 232} y={222} w={216} h={168} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 14.5, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.7, color: C.ink3 }}>{k.d}</div>
        </Card>
      ))}

      {st >= 7 ? (
        <Note x={CX} y={424} w={CW} tone={C.data} title="这一集的地图">
          前四章是「怎么把数据送到」，这一章是「送到了以后拿来干什么」。所有协议都踩在 TCP 或 UDP 上，所以端口号会反复出现。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 540, display: "flex", gap: 12 }}>
          {[
            { t: "谁在说话", d: "C/S · P2P", tone: C.data },
            { t: "怎么找地址", d: "DNS · 递归迭代", tone: C.ctrl },
            { t: "传什么", d: "文件 · 邮件 · 网页", tone: C.warn },
            { t: "怎么保持状态", d: "Cookie", tone: C.ok },
          ].map((k) => (
            <div key={k.t} style={{ width: 216, height: 76, borderRadius: 9, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, boxSizing: "border-box", padding: "11px 13px" }}>
              <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{k.t}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10, color: k.tone }}>{k.d}</div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// C/S 与 P2P
// --------------------------------------------------------------------------
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; t: string; tone: string; hot?: boolean }> = ({ x, y, w = 118, h = 46, t, tone, hot }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      borderRadius: 7,
      background: hot ? tone : `${tone}14`,
      border: `1.5px solid ${hot ? tone : `${tone}88`}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.ui,
      fontSize: 11,
      fontWeight: 600,
      color: hot ? "#fff" : C.ink2,
    }}
  >
    {t}
  </div>
);

export const VCS: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="谁在说话：C/S 还是 P2P" sub="CLIENT-SERVER · PEER-TO-PEER" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>C/S：中心化，请求—响应</div>
          <Box x={CX} y={252} t="客户端 1" tone={C.data} hot={st >= 2} />
          <Box x={CX} y={320} t="客户端 2" tone={C.data} hot={st >= 2} />
          <Box x={CX} y={388} t="客户端 3" tone={C.data} hot={st >= 2} />
          <Box x={CX + 260} y={320} w={140} h={70} t="服务器" tone={C.ctrl} hot={st >= 3} />
          <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
            {[275, 343, 411].map((y, i) => (
              <Arrow key={i} x1={CX + 120} y1={y} x2={CX + 256} y2={355} tone={C.data} width={1.6} />
            ))}
          </svg>
          <div style={{ position: "absolute", left: CX, top: 444, fontFamily: F.mono, fontSize: 10, color: C.ink3 }}>主动发起 → 被动应答</div>
        </>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX + 470, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>P2P：对等，谁都是服务器</div>
          {[
            { x: CX + 480, y: 250, t: "节点 A" },
            { x: CX + 700, y: 250, t: "节点 B" },
            { x: CX + 480, y: 396, t: "节点 C" },
            { x: CX + 700, y: 396, t: "节点 D" },
          ].map((n) => (
            <Box
              key={n.t}
              x={n.x}
              y={n.y}
              w={110}
              h={44}
              t={n.t}
              tone={C.ok}
              hot={st >= 4}
            />
          ))}
          <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
            {[
              [535, 294, 755, 294],
              [535, 418, 755, 418],
              [590, 250, 590, 396],
              [700, 250, 700, 396],
              [535, 294, 755, 418],
              [755, 294, 535, 418],
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`${C.ok}66`} strokeWidth={1.4} strokeDasharray="4 4" />
            ))}
          </svg>
          <div style={{ position: "absolute", left: CX + 470, top: 452, fontFamily: F.mono, fontSize: 10, color: C.ink3 }}>直接互联，没有中心节点</div>
        </>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 528, display: "flex", gap: 12 }}>
          <Card x={CX} y={528} w={448} h={104} tone={C.data} hot={st >= 3}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>C/S 的取舍</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>集中管理、稳定；但服务器既是瓶颈也是单点，挂了就全挂</div>
          </Card>
          <Card x={CX + 464} y={528} w={448} h={104} tone={C.ok} hot={st >= 5}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>P2P 的取舍</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>越多人下越快、可扩展；但难管理、安全难控</div>
          </Card>
        </div>
      ) : null}

      {st >= 8 ? (
        <div style={{ position: "absolute", left: CX, top: 664, fontFamily: F.mono, fontSize: 12, color: C.warn }}>
          一句话：C/S 靠中心，P2P 靠人多
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 域名空间 + 四类服务器
// --------------------------------------------------------------------------
const DOMAIN_PARTS = [
  { t: "www", d: "子域名（主机名）" },
  { t: "example", d: "二级域名" },
  { t: "com", d: "顶级域名 TLD" },
];

export const VDns: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="域名是分层的" sub="DNS · DOMAIN NAME SPACE" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>从右往左，一级一级变具体</div>
          {DOMAIN_PARTS.map((p, i) => (
            <React.Fragment key={p.t}>
              <div
                style={{
                  position: "absolute",
                  left: CX + 20,
                  top: 232 + i * 62,
                  width: 150,
                  height: 50,
                  boxSizing: "border-box",
                  borderRadius: 7,
                  background: i === 0 ? `${C.data}12` : `${C.data}0A`,
                  border: `1.5px solid ${st >= 2 + i ? C.data : C.line}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: st >= 2 + i ? C.data : C.ink4,
                }}
              >
                {p.t}
              </div>
              <div style={{ position: "absolute", left: CX + 182, top: 248 + i * 62, fontFamily: F.mono, fontSize: 10, color: st >= 2 + i ? C.ink3 : C.ink4 }}>{p.d}</div>
            </React.Fragment>
          ))}
          <div style={{ position: "absolute", left: CX + 20, top: 418, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>www.example.com</div>
        </>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX + 420, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>四类域名服务器，从高到低</div>
          <ServerTiers x={CX + 420} y={232} w={372} hot={st >= 5 ? Math.min(4, st - 4) : 0} />
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={566} w={CW} tone={C.ctrl} title="记住这一句">
          你自己从不直接问根服务器——都是本地 DNS 替你跑完全程，再把结果交给你。本地 DNS 才是"站在你这边"的那台。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 递归 vs 迭代
// --------------------------------------------------------------------------
export const VResolve: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const mode = st >= 7 ? "recursive" : "iterative";
  return (
    <>
      <Head title="两种问法：递归与迭代" sub="RECURSIVE · ITERATIVE" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        区别只有一条：谁替谁跑腿
      </div>

      <ResolveMap x={CX + 12} y={244} mode={mode} step={st >= 1 ? Math.min(5, st) : 0} />

      {st >= 2 ? (
        <>
          <Card x={CX + 512} y={230} w={400} h={104} tone={C.ctrl} hot={st >= 2 && st < 7}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ctrl }}>递归：我只问一次</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>剩下的你替我搞定，我只等最终结果</div>
          </Card>
          <Card x={CX + 512} y={350} w={400} h={104} tone={C.warn} hot={st >= 3 && st < 7}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>迭代：你给我线索</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>告诉我下一站是谁，我自己接着问</div>
          </Card>
        </>
      ) : null}

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX + 512, top: 478, fontFamily: F.mono, fontSize: 10.5, lineHeight: 1.9, color: C.ink3, width: 400 }}>
          <div>实际组合：主机 → 本地 DNS 用<span style={{ color: C.data }}>递归</span></div>
          <div>本地 DNS → 根 / 顶级 / 权威 用<span style={{ color: C.warn }}>迭代</span></div>
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={620} w={CW} tone={C.bad} title="为什么不全用递归">
          递归把活都压在服务器上，根服务器会被累死。所以只在"客户端 ↔ 本地 DNS"这一段用递归，服务器之间一律迭代。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// DNS 缓存
// --------------------------------------------------------------------------
export const VDnsCache: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="DNS 缓存与 TTL" sub="CACHE · TTL" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>三层都会存一份</div>
          {[
            { t: "浏览器缓存", d: "最先查", tone: C.data },
            { t: "操作系统缓存", d: "hosts / DNS Client", tone: C.ctrl },
            { t: "本地 DNS 缓存", d: "整片区域都在它这儿", tone: C.warn },
          ].map((k, i) => (
            <div
              key={k.t}
              style={{
                position: "absolute",
                left: CX + i * 308,
                top: 234,
                width: 296,
                height: 92,
                boxSizing: "border-box",
                borderRadius: 9,
                background: st >= 2 + i ? `${k.tone}0E` : "#FBFCFE",
                border: `1.5px solid ${st >= 2 + i ? k.tone : C.line}`,
                padding: "13px 15px",
              }}
            >
              <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{k.t}</div>
              <div style={{ marginTop: 7, fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.d}</div>
            </div>
          ))}
        </>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 366, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>TTL 决定这条记录能活多久</div>
          <div style={{ position: "absolute", left: CX, top: 400, width: 640, height: 30, background: `${C.ok}18`, border: `1.5px solid ${C.ok}66`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: CX + 640, top: 400, width: 2, height: 30, background: C.bad }} />
          <div style={{ position: "absolute", left: CX, top: 440, fontFamily: F.mono, fontSize: 10.5, color: C.ok }}>TTL = 3600 s（1 小时）</div>
          <div style={{ position: "absolute", left: CX + 580, top: 440, fontFamily: F.mono, fontSize: 10.5, color: C.bad }}>到期 → 丢弃</div>
        </>
      ) : null}

      {st >= 5 ? (
        <div style={{ position: "absolute", left: CX + 700, top: 380, width: 212, fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.75, color: C.ink2 }}>
          有效期内再查同一个名字，直接从缓存给，不用出门
        </div>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={520} w={CW} tone={C.warn} title="这条常被问到">
          域名换了 IP，为什么有的地方立刻生效、有的要等？就是各自缓存的 TTL 还没到。TTL 越短，切换越快，但查询越多。
        </Note>
      ) : null}
    </>
  );
};
