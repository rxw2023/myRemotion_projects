import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "./parts";

// ==========================================================================
// 视图 6~10：子网 / 聚合 / 首部 / 分片 / 时序
// ==========================================================================

const Divider: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", left: CX, top: y, width: CW, height: 1, background: C.line }} />
);

// --------------------------------------------------------------------------
// 子网划分：二叉树对折
// --------------------------------------------------------------------------
type Node = { id: string; x: number; y: number; label: string; n?: number };

const TREE_VLSM: Node[] = [
  { id: "r", x: 640, y: 202, label: "/24", n: 256 },
  { id: "a", x: 500, y: 288, label: "/25", n: 128 },
  { id: "b", x: 760, y: 288, label: "/25" },
  { id: "bl", x: 690, y: 374, label: "/26", n: 64 },
  { id: "br", x: 860, y: 374, label: "/26" },
  { id: "cl", x: 800, y: 460, label: "/27", n: 32 },
  { id: "dr", x: 950, y: 460, label: "/27", n: 32 },
];

const TREE_FLSM: Node[] = [
  { id: "r", x: 640, y: 202, label: "/24", n: 256 },
  { id: "a", x: 520, y: 288, label: "/25" },
  { id: "b", x: 760, y: 288, label: "/25" },
  { id: "c", x: 496, y: 374, label: "/26", n: 64 },
  { id: "d", x: 664, y: 374, label: "/26", n: 64 },
  { id: "e", x: 832, y: 374, label: "/26", n: 64 },
  { id: "f", x: 1000, y: 374, label: "/26", n: 64 },
];

const NW = 110;
const NH = 42;
const nodeCenter = (n: Node) => [n.x + NW / 2, n.y + NH / 2] as const;

const DEPTS = [
  { key: "A", need: 100, vlsm: { net: "192.168.1.0/25", size: 128, off: 0 }, flsm: { net: "192.168.1.0/26", size: 64 } },
  { key: "B", need: 50, vlsm: { net: "192.168.1.128/26", size: 64, off: 128 }, flsm: { net: "192.168.1.64/26", size: 64 } },
  { key: "C", need: 25, vlsm: { net: "192.168.1.192/27", size: 32, off: 192 }, flsm: { net: "192.168.1.128/26", size: 64 } },
  { key: "D", need: 14, vlsm: { net: "192.168.1.224/27", size: 32, off: 224 }, flsm: { net: "192.168.1.192/26", size: 64 } },
];

const CARD_X = [CX, CX + 204, CX + 408, CX + 612];
const CARD_Y = 566;

export const VSubnet: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const flsm = s.mode === "flsm";
  const nodes = flsm ? TREE_FLSM : TREE_VLSM;
  const showTree = st >= 5 || flsm;
  const cardY = flsm ? 480 : CARD_Y;
  const edges: [number, number, number, number][] = [];

  const link = (a: Node, b: Node) => {
    const [ax, ay] = nodeCenter(a);
    const [bx, by] = nodeCenter(b);
    edges.push([ax, ay + NH / 2, bx, by - NH / 2]);
  };
  const toCard = (n: Node, ci: number) => {
    const [ax, ay] = nodeCenter(n);
    edges.push([ax, ay + NH / 2, CARD_X[ci] + 96, cardY]);
  };

  const by = (id: string) => nodes.find((n) => n.id === id) as Node;

  if (showTree) {
    if (flsm) {
      link(by("r"), by("a"));
      link(by("r"), by("b"));
      link(by("a"), by("c"));
      link(by("a"), by("d"));
      link(by("b"), by("e"));
      link(by("b"), by("f"));
      toCard(by("c"), 0);
      toCard(by("d"), 1);
      toCard(by("e"), 2);
      toCard(by("f"), 3);
    } else {
      link(by("r"), by("a"));
      link(by("r"), by("b"));
      link(by("b"), by("bl"));
      link(by("b"), by("br"));
      link(by("br"), by("cl"));
      link(by("br"), by("dr"));
      toCard(by("a"), 0);
      toCard(by("bl"), 1);
      toCard(by("cl"), 2);
      toCard(by("dr"), 3);
    }
  }

  const visibleNodes = (n: Node) => {
    if (!showTree) return false;
    if (!flsm) {
      if (n.id === "bl" || n.id === "br") return st >= 6;
      if (n.id === "cl" || n.id === "dr") return st >= 7;
    }
    return true;
  };

  return (
    <>
      <Head
        title={flsm ? "定长划分 FLSM" : "变长划分 VLSM"}
        sub={flsm ? "FIXED LENGTH" : "VARIABLE LENGTH"}
        badge={<Chip x={1300} y={160} text={flsm ? "全 /26" : "192.168.1.0/24"} w={148} hot={flsm} tone={C.warn} />}
      />

      {showTree ? (
        <>
          <Lines pts={edges} color={C.line2} w={2} />
          {nodes.filter(visibleNodes).map((n) => (
            <div
              key={n.id}
              style={{
                position: "absolute",
                left: n.x,
                top: n.y,
                width: NW,
                height: NH,
                borderRadius: 7,
                background: n.n === 256 ? C.ink : "#fff",
                border: `1.5px solid ${n.n === 256 ? C.ink : C.line2}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: n.n === 256 ? "#fff" : C.ink }}>{n.label}</span>
              {n.n ? (
                <span style={{ fontFamily: F.mono, fontSize: 10, color: n.n === 256 ? "rgba(255,255,255,0.65)" : C.ink4 }}>{n.n}</span>
              ) : null}
            </div>
          ))}
        </>
      ) : null}

      {st >= 6 || flsm
        ? DEPTS.map((d, i) => {
            const f = flsm ? d.flsm : d.vlsm;
            const over = flsm && d.key === "A";
            const dim = !flsm && ((i >= 2 && st < 7) || (i >= 1 && st < 6));
            return (
              <Card
                key={d.key}
                x={CARD_X[i]}
                y={cardY}
                w={192}
                h={flsm ? 118 : 104}
                tone={over ? C.bad : C.ctrl}
                hot={!dim}
                dim={dim}
              >
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 800, color: C.ink }}>{d.key} 部门</div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>需 {d.need}</div>
                </div>
                <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 11.5, color: over ? C.bad : C.ctrl }}>{f.net}</div>
                <div style={{ marginTop: 5, fontFamily: F.mono, fontSize: 10.5, color: C.ink3 }}>
                  {f.size} 个 · 可用 {f.size - 2}
                </div>
                {over ? <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 10.5, color: C.bad, fontWeight: 700 }}>装不下</div> : null}
              </Card>
            );
          })
        : null}

      {!flsm && st >= 8 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 690, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>
            四块拼回去 = 256
          </div>
          <div style={{ position: "absolute", left: CX, top: 712, width: CW, height: 34, display: "flex", borderRadius: 5, overflow: "hidden", border: `1px solid ${C.line2}` }}>
            {[128, 64, 32, 32].map((n, i) => (
              <div
                key={i}
                style={{
                  width: `${(n / 256) * 100}%`,
                  background: i % 2 === 0 ? C.ctrlBg : "#F4F1FF",
                  borderRight: i < 3 ? `1px solid ${C.line2}` : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 11,
                  color: C.ctrl,
                }}
              >
                {n}
              </div>
            ))}
          </div>
        </>
      ) : null}

      {flsm ? (
        <Note x={CX} y={640} w={CW} tone={C.bad} title="FLSM 的两头堵">
          四块一样大：A 要 100 个只给 64 个，装不下；全升到 /25，B/C/D 各浪费 60 多个。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 子网聚合
// --------------------------------------------------------------------------
export const VAgg: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const leaves = [
    { x: CX, net: "192.168.0.0/23", n: "512 个", tone: C.data },
    { x: CX + 300, net: "192.168.2.0/24", n: "256 个", tone: C.addr },
    { x: CX + 600, net: "192.168.3.0/24", n: "256 个", tone: C.addr },
  ];
  const live = st >= 1;
  const merged = st >= 2;
  return (
    <>
      <Head title="子网聚合" sub="SUPERNETTING" badge={<Chip x={1300} y={160} text="叶子 → 父节点" w={148} />} />

      {merged ? (
        <>
          <Lines
            pts={[
              [CX + 140, 560, 700, 360],
              [CX + 440, 560, 896, 360],
              [CX + 740, 560, 1092, 360],
            ]}
            color={`${C.ok}66`}
            w={2.5}
          />
          <Card x={660} y={252} w={472} h={108} tone={C.ok} hot>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <div style={{ fontFamily: F.mono, fontSize: 26, fontWeight: 700, color: C.ok }}>192.168.0.0/22</div>
              <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ink3 }}>1024 个</div>
            </div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 12, color: C.ink2 }}>前 22 位一致：11000000.10101000.000000</div>
          </Card>
        </>
      ) : null}

      {leaves.map((l) => (
        <Card key={l.net} x={l.x} y={560} w={282} h={96} tone={l.tone} hot={live} dim={!live}>
          <div style={{ fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: l.tone }}>{l.net}</div>
          <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>{l.n}</div>
        </Card>
      ))}

      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 700, display: "flex", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 7, background: C.okBg, border: `1px solid ${C.ok}44` }}>
            <span style={{ color: C.ok, fontFamily: F.mono, fontWeight: 700 }}>✓</span>
            <span style={{ fontFamily: F.ui, fontSize: 13, color: C.ink2 }}>地址对齐：低位全是 0</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 14px",
              borderRadius: 7,
              background: st >= 4 ? C.okBg : "#F6F8FB",
              border: `1px solid ${st >= 4 ? `${C.ok}44` : C.line}`,
              opacity: st >= 4 ? 1 : 0.45,
            }}
          >
            <span style={{ color: C.ok, fontFamily: F.mono, fontWeight: 700 }}>✓</span>
            <span style={{ fontFamily: F.ui, fontSize: 13, color: C.ink2 }}>掩码只能变短，不能变长</span>
          </div>
        </div>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={770} w={700} tone={C.data} title="路由表">
          三条变一条：/23 + /24 + /24 → /22。聚合是划分子网的逆运算，也是路由表能撑住全网的原因。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// IPv4 首部
// --------------------------------------------------------------------------
type F = { label: string; bits: number; value: string; span?: boolean };

const ROWS: F[][] = [
  [
    { label: "版本", bits: 4, value: "4" },
    { label: "首部长度", bits: 4, value: "5" },
    { label: "服务类型", bits: 8, value: "0x00" },
    { label: "总长度", bits: 16, value: "4000" },
  ],
  [
    { label: "标识", bits: 16, value: "0x1234" },
    { label: "标志", bits: 3, value: "0·DF·MF" },
    { label: "片偏移", bits: 13, value: "0" },
  ],
  [
    { label: "生存时间 TTL", bits: 8, value: "64" },
    { label: "协议", bits: 8, value: "6 = TCP" },
    { label: "首部校验和", bits: 16, value: "0x9C3A" },
  ],
  [{ label: "源 IP 地址", bits: 32, value: "192.168.1.13" }],
  [{ label: "目的 IP 地址", bits: 32, value: "10.1.1.5" }],
];

const HOT: Record<number, number[]> = {
  1: [0, 1, 2, 3],
  2: [1],
  3: [3],
  4: [4, 5, 6],
  5: [4, 5, 6],
  6: [7, 8, 9],
  7: [8],
  8: [10, 11],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  10: [5],
};

export const VHeader: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const hot = HOT[st] ?? [];
  let idx = 0;
  const bitW = CW / 32;
  return (
    <>
      <Head title="IPv4 首部" sub="20 BYTES · 5 ROWS" badge={<Chip x={1340} y={160} text="20 B" w={64} hot />} />
      {ROWS.map((row, ri) => {
        let x = CX;
        return row.map((f) => {
          const i = idx;
          idx += 1;
          const w = f.bits * bitW;
          const on = hot.indexOf(i) !== -1;
          const node = (
            <div
              key={`${ri}-${f.label}`}
              style={{
                position: "absolute",
                left: x,
                top: 206 + ri * 86,
                width: w - 2,
                height: 76,
                boxSizing: "border-box",
                borderRadius: 5,
                background: on ? `${C.data}12` : "#fff",
                border: `1.5px solid ${on ? C.data : C.line2}`,
              }}
            >
              <div style={{ position: "absolute", left: 9, top: 8, fontFamily: F.ui, fontSize: 11, fontWeight: 700, color: on ? C.data : C.ink3 }}>{f.label}</div>
              <div style={{ position: "absolute", right: 8, top: 8, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{f.bits}b</div>
              <div style={{ position: "absolute", left: 9, bottom: 9, fontFamily: F.mono, fontSize: f.bits >= 16 ? 15 : 12.5, fontWeight: 700, color: on ? C.ink : C.ink2 }}>
                {f.value}
              </div>
            </div>
          );
          x += w;
          return node;
        });
      })}

      {st >= 10 ? (
        <>
          <Divider y={648} />
          <div style={{ position: "absolute", left: CX, top: 668, display: "flex", gap: 12 }}>
            <div style={{ padding: "10px 14px", borderRadius: 7, background: C.warnBg, border: `1px solid ${C.warn}44`, width: 430, boxSizing: "border-box" }}>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.warn, fontWeight: 700 }}>DF = 1</div>
              <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>不许分片。过不去就丢弃，回一个 ICMP 不可达。</div>
            </div>
            <div style={{ padding: "10px 14px", borderRadius: 7, background: C.addrBg, border: `1px solid ${C.addr}44`, width: 430, boxSizing: "border-box" }}>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.addr, fontWeight: 700 }}>MF = 1</div>
              <div style={{ marginTop: 4, fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>后面还有分片。最后一片 MF = 0。</div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 分片
// --------------------------------------------------------------------------
const FRAGS = [
  { no: "1", len: 1480, off: 0, mf: "1" },
  { no: "2", len: 1480, off: 185, mf: "1" },
  { no: "3", len: 1020, off: 370, mf: "0" },
];

export const VFrag: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const scale = 0.42;
  return (
    <>
      <Head title="分片" sub="MTU · OFFSET" badge={<Chip x={1330} y={160} text="MTU 1500" w={78} hot />} />

      <div style={{ position: "absolute", left: CX, top: 200, width: CW, height: 46, borderRadius: 6, background: C.ink, display: "flex", alignItems: "center", paddingLeft: 14, boxSizing: "border-box" }}>
        <span style={{ fontFamily: F.mono, fontSize: 12, color: "rgba(255,255,255,0.72)" }}>原始数据报</span>
        <span style={{ marginLeft: "auto", marginRight: 14, fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: "#fff" }}>4000 B ＝ 20 + 3980</span>
      </div>

      {FRAGS.map((f, i) => {
        const on = st >= 2;
        const dw = f.len * scale;
        return (
          <div key={f.no} style={{ opacity: on ? 1 : 0.22 }}>
            <div style={{ position: "absolute", left: CX, top: 272 + i * 74, width: 44, height: 44, borderRadius: "5px 0 0 5px", background: C.data, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 11, color: "#fff" }}>
              20
            </div>
            <div
              style={{
                position: "absolute",
                left: CX + 44,
                top: 272 + i * 74,
                width: dw,
                height: 44,
                borderRadius: "0 5px 5px 0",
                background: C.dataBg,
                border: `1px solid ${C.data}44`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 12,
                color: C.data,
              }}
            >
              数据 {f.len} B
            </div>
            <div style={{ position: "absolute", left: CX + 760, top: 272 + i * 74 + 12, fontFamily: F.mono, fontSize: 12, color: C.ink3 }}>
              偏移 <b style={{ color: st >= 6 + (i > 1 ? 1 : 0) ? C.ctrl : C.ink3 }}>{f.off}</b> · MF <b style={{ color: st >= 8 ? (f.mf === "1" ? C.ok : C.warn) : C.ink3 }}>{f.mf}</b>
            </div>
          </div>
        );
      })}

      {st >= 4 ? (
        <Tbl
          x={CX}
          y={508}
          w={CW}
          cols={[0.1, 0.2, 0.18, 0.14, 0.38]}
          head={["片", "数据长度", "片偏移", "MF", "说明"]}
          rows={[
            ["1", "1480", "0", "1", "0 ÷ 8 = 0"],
            ["2", "1480", "185", "1", "1480 ÷ 8 = 185"],
            ["3", "1020", "370", "0", "2960 ÷ 8 = 370，最后一片"],
          ]}
          hot={st >= 6 ? (st >= 7 ? 2 : 1) : 0}
          fs={12.5}
          rowH={38}
        />
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={700} w={CW} tone={C.warn} title="两条硬约束">
          每片「首部 20 + 数据」≤ MTU；数据长度必须是 8 的倍数，否则偏移字段写不进去。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 时序：校验和与 TTL
// --------------------------------------------------------------------------
export const VTtl: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const cards = [
    { t: "只校验首部", b: "数据部分不参与，所以端到端的数据错误它管不了。", tone: C.data, at: 0 },
    { t: "发送方填一次", b: "算出 checksum，写进首部第 11、12 字节。", tone: C.ctrl, at: 1 },
    { t: "每台路由器重算", b: "因为 TTL 减了 1，首部变了，校验和必须跟着变。", tone: C.warn, at: 2 },
  ];
  return (
    <>
      <Head title="逐跳" sub="CHECKSUM · TTL" />
      {cards.map((c, i) => (
        <Card key={c.t} x={CX + i * 312} y={206} w={286} h={116} tone={c.tone} hot={st >= c.at} dim={st < c.at}>
          <div style={{ fontFamily: F.ui, fontSize: 14, fontWeight: 800, color: C.ink }}>{c.t}</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 12, lineHeight: 1.5, color: C.ink2 }}>{c.b}</div>
        </Card>
      ))}

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 356, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: C.ink4 }}>
            TTL 每过一跳减 1
          </div>
          {[6, 5, 4, 3, 2, 1, 0].map((v, i) => {
            const dead = v === 0;
            const on = st >= 3;
            return (
              <React.Fragment key={v}>
                <div
                  style={{
                    position: "absolute",
                    left: CX + i * 130,
                    top: 382,
                    width: 106,
                    height: 74,
                    borderRadius: 8,
                    background: dead ? C.bad : on ? `${C.data}0E` : "#F6F8FB",
                    border: `1.5px solid ${dead ? C.bad : on ? C.data : C.line}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                  }}
                >
                  <div style={{ fontFamily: F.mono, fontSize: 9.5, color: dead ? "rgba(255,255,255,0.75)" : C.ink4 }}>{i === 0 ? "发送" : `路由 ${i}`}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 19, fontWeight: 700, color: dead ? "#fff" : C.ink }}>TTL {v}</div>
                </div>
                {i < 6 ? (
                  <div style={{ position: "absolute", left: CX + i * 130 + 108, top: 412, fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>→</div>
                ) : null}
              </React.Fragment>
            );
          })}
          <div style={{ position: "absolute", left: CX + 6 * 130, top: 468, width: 106, textAlign: "center", fontFamily: F.ui, fontSize: 11, color: C.bad, fontWeight: 700 }}>
            丢弃 + ICMP 超时
          </div>
        </>
      ) : null}

      {st >= 5 ? (
        <Note x={CX} y={524} w={CW} tone={C.data} title="TTL 的初值">
          常见四个：32、64、128、255。它防的不是错误，是环路——包在环里转，跳数会一直加到 0。
        </Note>
      ) : null}

      {st >= 4 ? (
        <Note x={CX} y={624} w={CW} tone={C.ctrl} title="所以它不是端到端的">
          传输层校验和才端到端；IP 首部校验和是逐跳的——每一跳算一次，只保证这一跳没传坏。
        </Note>
      ) : null}
    </>
  );
};
