import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 10~11：NAT / 设备与 SDN
// ==========================================================================

const HOSTS = [
  { ip: "192.168.1.5:54321", y: 206 },
  { ip: "192.168.1.6:54322", y: 266 },
  { ip: "192.168.1.7:54323", y: 326 },
];

export const VNat: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="NAT：出门换一张脸" sub="NETWORK ADDRESS TRANSLATION" badge={<Chip x={1300} y={160} text="私有 → 公有" w={102} />} />

      {HOSTS.map((h) => (
        <div
          key={h.ip}
          style={{
            position: "absolute",
            left: CX,
            top: h.y,
            width: 246,
            height: 48,
            borderRadius: 7,
            background: st >= 2 ? C.addrBg : "#F8FAFC",
            border: `1.5px solid ${st >= 2 ? `${C.addr}66` : C.line}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 12,
            fontFamily: F.mono,
            fontSize: 11,
            color: st >= 2 ? C.addr : C.ink4,
          }}
        >
          {h.ip}
        </div>
      ))}

      <Box x={800} y={206} w={196} h={168} name="NAT 路由器" sub="私 192.168.1.1 / 公 203.0.1.1" tone={C.warn} hot={st >= 3} />
      <Lines pts={[[CX + 246, 230, 800, 262], [CX + 246, 290, 800, 290], [CX + 246, 350, 800, 318]]} color={C.line2} w={2.5} />
      <Lines pts={[[996, 290, 1120, 290]]} color={C.line2} w={3} />

      <Box x={1120} y={240} w={200} h={100} name="公网服务器" sub="8.8.8.8:80" tone={C.data} hot={st >= 4} />

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 398, display: "flex", gap: 10 }}>
          <div style={{ padding: "7px 12px", borderRadius: 6, background: C.warnBg, border: `1px solid ${C.warn}44`, fontFamily: F.mono, fontSize: 11.5, color: C.warn }}>
            SNAT 出站：改源 IP + 源端口
          </div>
          <div style={{ position: "absolute", left: 420, padding: "7px 12px", borderRadius: 6, background: C.dataBg, border: `1px solid ${C.data}44`, fontFamily: F.mono, fontSize: 11.5, color: C.data }}>
            DNAT 入站：改目的 IP + 目的端口
          </div>
        </div>
      ) : null}

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 448, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>NAT 表</div>
          <Tbl
            x={CX}
            y={472}
            w={CW}
            cols={[0.28, 0.14, 0.24, 0.16, 0.18]}
            head={["私网 IP", "端口", "公网 IP", "端口", "协议"]}
            rows={[
              ["192.168.1.5", "54321", "203.0.1.1", "12345", "TCP"],
              ["192.168.1.6", "54322", "203.0.1.1", "12346", "TCP"],
              ["192.168.1.7", "54323", "203.0.1.1", "12347", "UDP"],
            ]}
            hot={st >= 4 ? 0 : -1}
            fs={12}
            rowH={36}
          />
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={608} w={CW} tone={C.ctrl} title="一条表项就是一个会话">
          超时或被占满就删掉。所以一个公网 IP，可以撑起一整个局域网——代价是外网主动连不进来。
        </Note>
      ) : null}

      {st >= 2 ? (
        <Note x={CX} y={706} w={CW} tone={C.addr} title="私有地址三段">
          10.0.0.0/8  ·  172.16.0.0/12  ·  192.168.0.0/16。这三段在公网上不出现。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 设备与 SDN
// --------------------------------------------------------------------------
export const VDev: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="路由器与 SDN" sub="DEVICE · CONTROL PLANE" />

      <Box x={CX} y={200} w={150} h={96} name="输入端口" sub="查表 · 排队" tone={C.data} hot={st >= 1} />
      <Box x={CX + 210} y={200} w={190} h={96} name="交换结构" sub="把包搬到出口" tone={C.data} hot={st >= 1} />
      <Box x={CX + 460} y={200} w={150} h={96} name="输出端口" sub="缓存 · 发送" tone={C.data} hot={st >= 1} />
      <Box x={CX} y={318} w={610} h={78} name="路由引擎" sub="跑路由协议，算出路由表；再把表下发到端口" tone={C.addr} hot={st >= 2} />
      <Lines pts={[[CX + 150, 248, CX + 210, 248]]} color={C.line2} w={3} />
      <Lines pts={[[CX + 400, 248, CX + 460, 248]]} color={C.line2} w={3} />
      <Lines pts={[[CX + 60, 318, CX + 60, 296]]} color={C.addr} w={2} dash />
      <Lines pts={[[CX + 560, 296, CX + 560, 318]]} color={C.addr} w={2} dash />

      {st >= 4 ? (
        <Note x={CX + 650} y={200} w={262} tone={C.warn} title="两条腿">
          转发是硬件通路，路由选择是软件计算。数据面和控制面，本来就是分开跑的。
        </Note>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 424, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>SDN 把控制面抽出来</div>
          {[
            { y: 448, t: "网络应用", d: "想怎么走，用程序说", tone: C.ctrl, w: 420 },
            { y: 508, t: "SDN 控制器", d: "集中的大脑，算出全网流表", tone: C.data, w: 420 },
            { y: 568, t: "通用硬件", d: "只负责按流表转发", tone: C.ink3, w: 420 },
          ].map((k) => (
            <div
              key={k.t}
              style={{
                position: "absolute",
                left: CX,
                top: k.y,
                width: k.w,
                height: 46,
                borderRadius: 7,
                background: `${k.tone}0E`,
                border: `1.5px solid ${k.tone}66`,
                display: "flex",
                alignItems: "center",
                paddingLeft: 14,
                gap: 12,
              }}
            >
              <span style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</span>
              <span style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{k.d}</span>
            </div>
          ))}
          <div style={{ position: "absolute", left: CX + 430, top: 448, width: 62, fontFamily: F.mono, fontSize: 10, color: C.ctrl }}>北向</div>
          <div style={{ position: "absolute", left: CX + 430, top: 564, width: 62, fontFamily: F.mono, fontSize: 10, color: C.data }}>南向</div>
          <div style={{ position: "absolute", left: CX + 430, top: 508, width: 74, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>OpenFlow</div>
        </>
      ) : null}

      {st >= 6 ? (
        <Card x={CX + 530} y={448} w={382} h={166} tone={C.ctrl} hot>
          <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>流表四项</div>
          {[
            ["匹配字段", "源 / 目的 / 端口 / VLAN"],
            ["优先级", "多条命中取最高"],
            ["计数器", "统计包数，做监控"],
            ["动作", "转发 / 丢弃 / 改写 / 上报"],
          ].map((r) => (
            <div key={r[0]} style={{ marginTop: 8, display: "flex", gap: 10 }}>
              <span style={{ width: 66, fontFamily: F.mono, fontSize: 10.5, color: C.ctrl }}>{r[0]}</span>
              <span style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink3 }}>{r[1]}</span>
            </div>
          ))}
        </Card>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 640, display: "flex", gap: 10 }}>
          <Chip x={CX} y={640} text="IPv6 · 128 位 / 40B 首部" w={196} hot={st >= 7} tone={C.addr} />
          <Chip x={CX + 206} y={640} text="组播 · D 类 + IGMP" w={168} hot={st >= 7} tone={C.ctrl} />
          <Chip x={CX + 384} y={640} text="移动 IP · 家乡代理" w={186} hot={st >= 8} tone={C.warn} />
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={692} w={CW} tone={C.addr} title="这三条只考概念">
          IPv6 扩地址、简化首部；组播用 D 类地址，靠 IGMP 管理成员；移动 IP 给离开家乡的主机一个临时地址，由家乡代理转交。
        </Note>
      ) : null}
    </>
  );
};
