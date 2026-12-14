import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Bits, Card, Chip, CX, CW, Head, Note } from "./parts";

// ==========================================================================
// 视图 1~5：栈 / 地址 / 特殊 / 分类 / 掩码
// ==========================================================================

const Divider: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", left: CX, top: y, width: CW, height: 1, background: C.line }} />
);

// --------------------------------------------------------------------------
// 栈：第三层在哪，它干五件事
// --------------------------------------------------------------------------
const LAYERS = [
  { n: "应用层", sub: "HTTP · DNS", hot: false },
  { n: "传输层", sub: "TCP · UDP", hot: false },
  { n: "网络层", sub: "IP · ICMP · ARP", hot: true },
  { n: "数据链路层", sub: "Ethernet · MAC", hot: false },
  { n: "物理层", sub: "bit · 信号", hot: false },
];

const FUNCS = [
  { n: "路由选择", d: "决定走哪条路" },
  { n: "分组转发", d: "入口搬到出口" },
  { n: "寻址", d: "IP 唯一标识主机" },
  { n: "分段与重组", d: "大的切小，到了拼回" },
  { n: "差错处理", d: "ICMP 报告问题" },
];

export const VStack: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const shown = Math.max(0, Math.min(5, st - 1));
  return (
    <>
      <Head title="网络层的五个功能" sub="LAYER 3 · FUNCTIONS" />
      {LAYERS.map((l, i) => {
        const on = l.hot && st >= 2;
        return (
          <div
            key={l.n}
            style={{
              position: "absolute",
              left: CX,
              top: 206 + i * 114,
              width: 300,
              height: 102,
              boxSizing: "border-box",
              borderRadius: 9,
              background: on ? `${C.addr}12` : "#fff",
              border: `1.5px solid ${on ? C.addr : C.line2}`,
              boxShadow: on ? `0 8px 22px ${C.addr}22` : "0 1px 2px rgba(24,39,61,0.05)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              paddingLeft: 18,
            }}
          >
            <div style={{ fontFamily: F.ui, fontSize: 16, fontWeight: on ? 800 : 600, color: on ? C.ink : C.ink2 }}>{l.n}</div>
            <div style={{ fontFamily: F.mono, fontSize: 10.5, color: on ? C.addr : C.ink4, marginTop: 3, letterSpacing: 0.3 }}>{l.sub}</div>
          </div>
        );
      })}

      {FUNCS.map((fn, i) => {
        const on = i < shown;
        const now = i === shown - 1;
        return (
          <div
            key={fn.n}
            style={{
              position: "absolute",
              left: 836,
              top: 206 + i * 114,
              width: 572,
              height: 102,
              boxSizing: "border-box",
              borderRadius: 9,
              background: now ? `${C.data}0E` : "#fff",
              border: `1.5px solid ${now ? C.data : C.line}`,
              opacity: on ? 1 : 0.18,
              display: "flex",
              alignItems: "center",
              paddingLeft: 18,
              gap: 16,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 22, fontWeight: 700, color: on ? C.data : C.ink4, opacity: 0.55 }}>0{i + 1}</div>
            <div>
              <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{fn.n}</div>
              <div style={{ fontFamily: F.ui, fontSize: 12.5, color: C.ink3, marginTop: 3 }}>{fn.d}</div>
            </div>
          </div>
        );
      })}

      {st >= 7 ? (
        <Note x={CX} y={792} w={640} tone={C.addr} title="骨架">
          路由和转发是两根柱子，寻址是它们的前提，分段与差错是它们的补丁。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 地址：32 位 → 八位一组 → 点分十进制 → 劈成两段
// --------------------------------------------------------------------------
const ADDR_BITS = "11000000" + "10101000" + "00000100" + "00000010"; // 192.168.4.2

export const VAddr: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const split = st >= 5;
  return (
    <>
      <Head title="32 位地址" sub="IPv4 · DOTTED DECIMAL" badge={<Chip x={1360} y={160} text="32 bit" w={72} />} />
      <Bits x={CX} y={214} bits={ADDR_BITS} h={50} hot={st >= 1 ? [0, 32] : null} />
      {st >= 2 ? (
        <>
          <Bytes4 y={272} values={["192", "168", "4", "2"]} />
          <div style={{ position: "absolute", left: CX, top: 320, width: CW, textAlign: "center", fontFamily: F.mono, fontSize: 11, color: C.ink4, letterSpacing: 1.2 }}>
            每组 8 位 → 转十进制 → 点号隔开
          </div>
        </>
      ) : null}

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 352, width: CW, textAlign: "center", fontFamily: F.mono, fontSize: 44, fontWeight: 700, color: C.ink, letterSpacing: 1 }}>
          192.168.4.2
        </div>
      ) : null}

      {split ? (
        <>
          <Divider y={424} />
          <div style={{ position: "absolute", left: CX, top: 440, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>
            劈成两段
          </div>
          <div style={{ position: "absolute", left: CX, top: 470, width: CW, height: 76, display: "flex", borderRadius: 7, overflow: "hidden", border: `1.5px solid ${C.line2}` }}>
            <div
              style={{
                width: "75%",
                background: st >= 6 ? C.dataBg : "#F6F8FB",
                borderRight: `1.5px solid ${C.line2}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
              }}
            >
              <div style={{ fontFamily: F.ui, fontSize: 16, fontWeight: 800, color: st >= 6 ? C.data : C.ink4 }}>网络号 · 24 位</div>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>192.168.4</div>
            </div>
            <div
              style={{
                width: "25%",
                background: st >= 7 ? C.addrBg : "#F6F8FB",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
              }}
            >
              <div style={{ fontFamily: F.ui, fontSize: 16, fontWeight: 800, color: st >= 7 ? C.addr : C.ink4 }}>主机号 · 8 位</div>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>2</div>
            </div>
          </div>
          <Note x={CX} y={584} w={CW} tone={C.data} title="先定网络，再定主机">
            路由器只关心目的地址里的网络号；到了那一跳，才用主机号找到具体机器。
          </Note>
        </>
      ) : null}
    </>
  );
};

/** 四个字节的十进制，居中在各自八位上 */
const Bytes4: React.FC<{ y: number; values: string[] }> = ({ y, values }) => {
  const cw = (CW - 36) / 32;
  return (
    <>
      {values.map((v, g) => (
        <div
          key={g}
          style={{
            position: "absolute",
            left: CX + g * 8 * cw + g * 12,
            width: 8 * cw,
            top: y,
            textAlign: "center",
            fontFamily: F.mono,
            fontSize: 30,
            fontWeight: 700,
            color: C.ink,
          }}
        >
          {v}
        </div>
      ))}
    </>
  );
};

// --------------------------------------------------------------------------
// 特殊地址
// --------------------------------------------------------------------------
const SPECIAL = [
  { t: "主机号全 0", s: "192.168.4.0", b: "指网络本身，不能分配给主机", tone: C.data, at: 1 },
  { t: "主机号全 1", s: "192.168.4.255", b: "本网广播地址，发给网内所有主机", tone: C.warn, at: 2 },
  { t: "0.0.0.0", s: "0.0.0.0", b: "本机；DHCP 未拿到地址时，源地址填它", tone: C.ctrl, at: 5 },
  { t: "本地广播", s: "255.255.255.255", b: "只在本地链路上传，路由器不转发", tone: C.bad, at: 6 },
];

export const VSpecial: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="特殊地址" sub="RESERVED VALUES" />
      {SPECIAL.map((c, i) => (
        <Card
          key={c.t}
          x={i % 2 === 0 ? CX : 960}
          y={i < 2 ? 210 : 386}
          w={440}
          h={156}
          tone={c.tone}
          hot={st >= c.at && st < c.at + 3}
          dim={st < c.at}
        >
          <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 800, color: C.ink }}>{c.t}</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 22, fontWeight: 700, color: c.tone, letterSpacing: 0.6 }}>{c.s}</div>
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12.5, lineHeight: 1.5, color: C.ink2 }}>{c.b}</div>
        </Card>
      ))}

      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 596, width: 440, height: 100, borderRadius: 10, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ fontFamily: F.mono, fontSize: 30, fontWeight: 700, color: "#fff" }}>256 − 2</div>
          <div style={{ fontFamily: F.ui, fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.4, width: 180 }}>
            一个 /24 只有 254 个
            <br />
            能真正分配的地址
          </div>
        </div>
      ) : null}

      {st >= 3 ? (
        <Note x={960} y={596} w={440} tone={C.warn} title="考试口径">
          问「可用主机数」，先减掉网络地址和广播地址，再谈 2ⁿ − 2。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 分类寻址
// --------------------------------------------------------------------------
const CLASSES = [
  { c: "A", bits: "0", range: "1.0.0.0 – 126.255.255.255", net: 8, use: "大型网络", mask: "255.0.0.0" },
  { c: "B", bits: "10", range: "128.0.0.0 – 191.255.255.255", net: 16, use: "中型网络", mask: "255.255.0.0" },
  { c: "C", bits: "110", range: "192.0.0.0 – 223.255.255.255", net: 24, use: "小型网络", mask: "255.255.255.0" },
  { c: "D", bits: "1110", range: "224.0.0.0 – 239.255.255.255", net: 0, use: "组播", mask: "—" },
  { c: "E", bits: "1111", range: "240.0.0.0 – 255.255.255.255", net: 0, use: "保留", mask: "—" },
];

export const VClass: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const flaw = st >= 6;
  return (
    <>
      <Head title="分类寻址" sub="CLASSFUL A~E" badge={<Chip x={1348} y={160} text="看头几位" w={100} />} />
      {CLASSES.map((k, i) => {
        const bad = flaw && (i === 1 || i === 2);
        return (
          <div
            key={k.c}
            style={{
              position: "absolute",
              left: CX,
              top: 202 + i * 114,
              width: CW,
              height: 102,
              boxSizing: "border-box",
              borderRadius: 9,
              background: bad ? `${C.warn}0E` : "#fff",
              border: `1.5px solid ${bad ? C.warn : C.line}`,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div style={{ width: 96, textAlign: "center" }}>
              <div style={{ fontFamily: F.mono, fontSize: 30, fontWeight: 700, color: bad ? C.warn : C.ink, lineHeight: 1 }}>{k.c}</div>
              <div style={{ fontFamily: F.ui, fontSize: 10.5, color: C.ink4, marginTop: 3 }}>类</div>
            </div>
            <div style={{ width: 84, fontFamily: F.mono, fontSize: 15, color: C.data, letterSpacing: 1 }}>{k.bits}</div>
            <div style={{ width: 380, paddingRight: 18 }}>
              {k.net > 0 ? (
                <div style={{ display: "flex", height: 26, borderRadius: 4, overflow: "hidden", border: `1px solid ${C.line2}` }}>
                  <div style={{ width: `${(k.net / 32) * 100}%`, background: C.dataBg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 10, color: C.data }}>
                    {k.net} 位
                  </div>
                  <div style={{ flex: 1, background: C.addrBg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 10, color: C.addr }}>
                    {32 - k.net} 位
                  </div>
                </div>
              ) : (
                <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>不划网络号 / 主机号</div>
              )}
              <div style={{ marginTop: 7, fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>
                网络号 {k.net ? k.net : "—"} · 主机号 {k.net ? 32 - k.net : "—"} · {k.use}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F.mono, fontSize: 13, color: C.ink2 }}>{k.range}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>
                默认掩码 {k.mask}
                {bad ? (
                  <span style={{ marginLeft: 10, color: C.warn, fontWeight: 700 }}>{i === 1 ? "65534 个主机位，用不完" : "只有 254 台，不够"}</span>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
      {flaw ? (
        <Note x={CX} y={782} w={740} tone={C.warn} title="粒度太粗">
          一条 B 类给 6 万多个地址，一个组织几千台机器；一条 C 类只有 254 个，又不肯给 B。地址就这么一块块被切废了。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// CIDR 与子网掩码
// --------------------------------------------------------------------------
const CIDR_ADDR = "11000000" + "10101000" + "00000001" + "00001101"; // 192.168.1.13
const CIDR_MASK = "11111111111111111111111100000000"; // /24
const CIDR_NET = "11000000" + "10101000" + "00000001" + "00000000"; // 192.168.1.0

export const VCidr: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const showMask = st >= 3;
  const showAnd = st >= 4;
  return (
    <>
      <Head title="CIDR 与子网掩码" sub="PREFIX · MASK" badge={<Chip x={1300} y={160} text="192.168.1.13/24" w={148} />} />

      <div style={{ position: "absolute", left: CX, top: 226, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ink3 }}>地址</div>
      <Bits x={CX + 76} y={214} bits={CIDR_ADDR} w={CW - 76} h={44} hot={[0, 24]} tone={C.data} />
      {st >= 1 ? (
        <div style={{ position: "absolute", left: CX + 76, top: 262, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>
          前 24 位网络 · 后 8 位主机
        </div>
      ) : null}

      {showMask ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 314, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ink3 }}>掩码</div>
          <Bits x={CX + 76} y={302} bits={CIDR_MASK} w={CW - 76} h={44} hot={[0, 24]} tone={C.ctrl} fs={12} />
        </>
      ) : null}

      {showAnd ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 404, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ink3, lineHeight: 1.3 }}>
            与运算
            <br />
            结果
          </div>
          <Bits x={CX + 76} y={390} bits={CIDR_NET} w={CW - 76} h={44} hot={[0, 24]} tone={C.ok} />
          <div style={{ position: "absolute", left: CX + 76, top: 440, fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: C.ok }}>= 192.168.1.0  （网络地址）</div>
        </>
      ) : null}

      {st >= 6 ? (
        <>
          <Divider y={472} />
          {[
            { p: "/25", m: "255.255.255.128", n: "128" },
            { p: "/26", m: "255.255.255.192", n: "64" },
            { p: "/27", m: "255.255.255.224", n: "32" },
          ].map((v, i) => (
            <Card key={v.p} x={CX + i * 312} y={492} w={288} h={104} tone={C.ctrl} hot>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <div style={{ fontFamily: F.mono, fontSize: 24, fontWeight: 700, color: C.ctrl }}>{v.p}</div>
                <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ink2 }}>{v.m}</div>
              </div>
              <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>
                这块有 <b style={{ color: C.ink }}>{v.n}</b> 个地址
              </div>
            </Card>
          ))}
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={620} w={CW} tone={C.data} title="每多一位前缀，块就少一半">
          256 → 128 → 64 → 32 → 16 … 记住这条链，比背表快。
        </Note>
      ) : null}
    </>
  );
};
