import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 1~6：总览 / 海明码 / 海明距离 / 停等 / 窗口 / 三者对比
// ==========================================================================

const FOUR = [
  { t: "传错了怎么办", a: "纠错编码", tone: C.data },
  { t: "丢了怎么办", a: "ARQ 与滑动窗口", tone: C.ctrl },
  { t: "抢线怎么办", a: "介质访问控制", tone: C.warn },
  { t: "真实链路长什么样", a: "以太网 / VLAN / 交换机", tone: C.ok },
];

export const VMap: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="剩下的四类问题" sub="LINK LAYER · PART 2" badge={<Chip x={1300} y={160} text="第 2 集" w={70} />} />

      {FOUR.map((k, i) => (
        <Card key={k.t} x={CX + (i % 2) * 460} y={206 + Math.floor(i / 2) * 130} w={442} h={112} tone={k.tone} hot={st >= 2 + i} dim={st < 2 + i}>
          <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12.5, color: k.tone }}>→ {k.a}</div>
        </Card>
      ))}

      {st >= 6 ? (
        <Note x={CX} y={496} w={CW} tone={C.data} title="一条主线">
          一帧怎么安全地走完一跳：先保证内容对（纠错），再保证不丢（ARQ），再保证抢得到线（MAC）。
        </Note>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={596} w={CW} tone={C.warn} title="这一集的分量">
          34 个考点，串讲。上一集已经讲了组帧和 CRC，这一集从海明码接上。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 海明码 (7,4)
// --------------------------------------------------------------------------
const HPOS = [7, 6, 5, 4, 3, 2, 1];
const HNAME = ["d4", "d3", "d2", "p3", "d1", "p2", "p1"];
const HVALS = ["1", "1", "0", "0", "1", "1", "0"];
const HISPARITY = [false, false, false, true, false, true, true];

export const VHamming: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="海明码：能纠一位" sub="HAMMING (7,4)" badge={<Chip x={1300} y={160} text="2^r ≥ k+r+1" w={132} />} />

      <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>位置下标从 1 开始，校验位放在 2 的幂上</div>

      {HPOS.map((p, i) => {
        const x = CX + i * 124;
        const isP = HISPARITY[i];
        return (
          <React.Fragment key={p}>
            <div style={{ position: "absolute", left: x, top: 224, width: 108, textAlign: "center", fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>第 {p} 位</div>
            <div
              style={{
                position: "absolute",
                left: x,
                top: 246,
                width: 108,
                height: 64,
                borderRadius: 6,
                background: isP ? C.warnBg : C.dataBg,
                border: `1.5px solid ${isP ? `${C.warn}66` : `${C.data}55`}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 16,
                fontWeight: 700,
                color: isP ? C.warn : C.data,
              }}
            >
              {HNAME[i]}
            </div>
            <div style={{ position: "absolute", left: x, top: 320, width: 108, textAlign: "center", fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: C.ink }}>{HVALS[i]}</div>
            <div style={{ position: "absolute", left: x, top: 346, width: 108, textAlign: "center", fontFamily: F.mono, fontSize: 9, color: C.ink4 }}>
              {[111, 110, 101, 100, 11, 10, 1][i]}
            </div>
          </React.Fragment>
        );
      })}

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 384, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>
          数据 1011 · 校验位 p1 p2 p3 落在 1 / 2 / 4 位
        </div>
      ) : null}

      {st >= 7 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 420, fontFamily: F.mono, fontSize: 12, color: C.warn }}>p1 = d1⊕d2⊕d4 = 1⊕0⊕1 = 0（管 1·3·5·7 位）</div>
          <div style={{ position: "absolute", left: CX, top: 448, fontFamily: F.mono, fontSize: 12, color: C.warn }}>p2 = d1⊕d3⊕d4 = 1⊕1⊕1 = 1（管 2·3·6·7 位）</div>
          <div style={{ position: "absolute", left: CX, top: 476, fontFamily: F.mono, fontSize: 12, color: C.warn }}>p3 = d2⊕d3⊕d4 = 0⊕1⊕1 = 0（管 4·5·6·7 位）</div>
        </>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={516} w={640} tone={C.data} title="发送的码字">
          0110011（七位）——数据按位置插回去，校验位补在 1 / 2 / 4 位。
        </Note>
      ) : null}

      {st >= 5 ? (
        <Card x={CX + 660} y={420} w={252} h={150} tone={C.ctrl} hot>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>校验位要几位</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: C.ctrl }}>2^r ≥ k + r + 1</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11, color: C.ink3, lineHeight: 1.7 }}>
            k=4 → r=3
            <br />
            k=8 → r=4
            <br />
            k=16 → r=5
          </div>
        </Card>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 海明距离
// --------------------------------------------------------------------------
export const VDist: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const A = "101101";
  const B = "100111";
  const diff = [2, 4];
  return (
    <>
      <Head title="海明距离" sub="HAMMING DISTANCE" badge={<Chip x={1320} y={160} text="不同的位数" w={92} />} />

      {[A, B].map((w, r) => (
        <div key={w} style={{ position: "absolute", left: CX, top: 220 + r * 70, display: "flex", gap: 6 }}>
          <div style={{ width: 34, fontFamily: F.mono, fontSize: 12, color: C.ink4, lineHeight: "52px" }}>{r === 0 ? "A" : "B"}</div>
          {w.split("").map((b, i) => {
            const bad = r === 1 && diff.indexOf(i) !== -1;
            return (
              <div
                key={i}
                style={{
                  width: 44,
                  height: 52,
                  borderRadius: 5,
                  background: bad ? "#FDECEC" : "#FAFBFD",
                  border: `1px solid ${bad ? C.bad : C.line}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 15,
                  fontWeight: bad ? 700 : 500,
                  color: bad ? C.bad : C.ink3,
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      ))}

      {st >= 1 ? (
        <div style={{ position: "absolute", left: CX + 46, top: 356, fontFamily: F.mono, fontSize: 12, color: C.bad }}>
          第 3 位和第 5 位不同 → 海明距离 = 2
        </div>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 410, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>最小距离 d 决定能力</div>
          <div style={{ display: "flex", gap: 14, position: "absolute", left: CX, top: 436 }}>
            <Card x={CX} y={436} w={300} h={104} tone={C.data} hot={st >= 6}>
              <div style={{ fontFamily: F.mono, fontSize: 12, color: C.data }}>检错</div>
              <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.ink }}>d − 1 位</div>
            </Card>
            <Card x={CX + 316} y={436} w={300} h={104} tone={C.ctrl} hot={st >= 7}>
              <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ctrl }}>纠错</div>
              <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.ink }}>⌊(d − 1) / 2⌋ 位</div>
            </Card>
          </div>
        </>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={576} w={620} tone={C.warn} title="举个例子">
          d = 3：能检 2 位错，或能纠 1 位错——两种用法，取其一。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 停等协议
// --------------------------------------------------------------------------
export const VStop: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const rows = [
    { y: 220, label: "发送方", segs: [{ w: 120, t: "发 0", tone: C.data }, { w: 260, t: "等 ACK", tone: "#E6ECF5", fg: C.ink4 }, { w: 120, t: "发 1", tone: C.data }] },
    { y: 330, label: "接收方", segs: [{ w: 180, t: "处理", tone: "#F2F5FA", fg: C.ink4 }, { w: 80, t: "回 ACK", tone: C.ok }, { w: 260, t: "处理", tone: "#F2F5FA", fg: C.ink4 }] },
  ];
  return (
    <>
      <Head title="停等：一帧一确认" sub="STOP AND WAIT" badge={<Chip x={1300} y={160} text="窗口 = 1" w={92} />} />

      {rows.map((r) => (
        <React.Fragment key={r.label}>
          <div style={{ position: "absolute", left: CX, top: r.y + 20, width: 64, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{r.label}</div>
          <div style={{ position: "absolute", left: CX + 70, top: r.y, display: "flex", gap: 3 }}>
            {r.segs.map((g, i) => (
              <div
                key={i}
                style={{
                  width: g.w,
                  height: 62,
                  borderRadius: 5,
                  background: g.tone,
                  color: g.fg ?? "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 11,
                  opacity: st >= i ? 1 : 0.3,
                }}
              >
                {g.t}
              </div>
            ))}
          </div>
        </React.Fragment>
      ))}

      <Lines pts={[[CX + 190, 284, CX + 190, 328]]} color={C.line2} w={1.5} dash />
      <Lines pts={[[CX + 250, 330, CX + 250, 286]]} color={C.ok} w={1.5} dash />

      {st >= 4 ? (
        <Note x={CX} y={430} w={620} tone={C.ctrl} title="ACK 的编号">
          ACK n 表示「n 之前的帧都收到了，下一帧我期望 n」。所以收到 ACK 1，说明 0 号帧到了。
        </Note>
      ) : null}

      {st >= 6 ? (
        <Tbl
          x={CX}
          y={520}
          w={620}
          cols={[0.3, 0.7]}
          head={["情况", "接收方怎么做"]}
          rows={[
            ["帧正确到达", "回 ACK，序号加一"],
            ["帧出错 / 丢了", "不回 ACK，让对方超时重传"],
            ["ACK 丢了", "发送方超时，重发同一帧"],
            ["收到重复帧", "丢弃，再回一次 ACK"],
          ]}
          hot={st >= 6 ? 1 : -1}
          fs={12}
          rowH={38}
        />
      ) : null}

      {st >= 8 ? (
        <Note x={CX + 650} y={520} w={262} tone={C.warn} title="它的代价">
          同一时刻只有一个帧在飞，带宽大半空着。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// GBN / SR 窗口
// --------------------------------------------------------------------------
const WIN = ["0", "1", "2", "3", "4", "5", "6", "7"];

const WinBar: React.FC<{ y: number; title: string; sub: string; tone: string; acked: number; sent: number; total: number; lost?: number }> = ({
  y,
  title,
  sub,
  tone,
  acked,
  sent,
  total,
  lost,
}) => (
  <>
    <div style={{ position: "absolute", left: CX, top: y, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{title}</div>
    <div style={{ position: "absolute", left: CX + 120, top: y + 1, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{sub}</div>
    <div style={{ position: "absolute", left: CX, top: y + 24, display: "flex", gap: 4 }}>
      {WIN.map((n, i) => {
        const isAck = i < acked;
        const isSent = i >= acked && i < sent;
        const isWin = i >= acked && i < acked + total;
        const isLost = lost !== undefined && i === lost;
        return (
          <div
            key={n}
            style={{
              width: 54,
              height: 44,
              borderRadius: 5,
              background: isLost ? "#FDECEC" : isAck ? C.okBg : isSent ? `${tone}1C` : isWin ? "#F4F7FB" : "#FAFBFD",
              border: `1.5px solid ${isLost ? C.bad : isAck ? `${C.ok}66` : isSent ? tone : C.line}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 12,
              fontWeight: 700,
              color: isLost ? C.bad : isAck ? C.ok : isSent ? tone : C.ink4,
            }}
          >
            {n}
            <span style={{ fontSize: 8, fontWeight: 400 }}>{isLost ? "丢" : isAck ? "确认" : isSent ? "已发" : isWin ? "可发" : ""}</span>
          </div>
        );
      })}
    </div>
  </>
);

export const VWindow: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="GBN 与 SR" sub="GO-BACK-N · SELECTIVE REPEAT" badge={<Chip x={1290} y={160} text="窗口决定一切" w={112} />} />

      <WinBar y={200} title="GBN" sub="接收窗口 = 1，只能按序收" tone={C.data} acked={2} sent={5} total={4} lost={2} />
      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 282, fontFamily: F.mono, fontSize: 11, color: C.bad }}>
          2 号丢了 → 3、4 到了也被丢 → 超时从 2 号开始全重传
        </div>
      ) : null}

      <WinBar y={320} title="SR" sub="接收窗口 = 发送窗口，可缓存乱序" tone={C.ctrl} acked={2} sent={5} total={4} />
      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 402, fontFamily: F.mono, fontSize: 11, color: C.ctrl }}>
          2 号丢了 → 3、4 先缓存 → 只重传 2 号 → 补齐后一起交付
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={446} w={CW} tone={C.data} title="一句话">
          GBN 回退：错一帧，后面的全部重来；SR 挑着补：只补缺的那一帧，代价是要缓存、要逐帧确认。
        </Note>
      ) : null}

      {st >= 4 ? (
        <Tbl
          x={CX}
          y={538}
          w={700}
          cols={[0.22, 0.26, 0.26, 0.26]}
          head={["", "发送窗口", "接收窗口", "出错时"]}
          rows={[
            ["GBN", "≤ 2ⁿ − 1", "1", "全部重传"],
            ["SR", "≤ 2ⁿ⁻¹", "= 发送窗口", "只重传那一帧"],
          ]}
          hot={st >= 8 ? 1 : 0}
          fs={12.5}
          rowH={38}
        />
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 三者对比 + 窗口 + 利用率
// --------------------------------------------------------------------------
export const VCompare: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="三张表：对比、窗口、利用率" sub="SUMMARY" />

      <Tbl
        x={CX}
        y={196}
        w={CW}
        cols={[0.2, 0.26, 0.27, 0.27]}
        head={["", "停等", "GBN", "SR"]}
        rows={[
          ["发送窗口", "1", "≤ 2ⁿ − 1", "≤ 2ⁿ⁻¹"],
          ["接收窗口", "1", "1", "= 发送窗口"],
          ["重传单位", "一帧", "整个窗口", "只补丢的那帧"],
          ["接收方", "按序收，不用缓存", "按序收", "缓存乱序帧"],
        ]}
        hot={st >= 2 ? 1 : -1}
        fs={12.5}
        rowH={40}
      />

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 400, fontFamily: F.mono, fontSize: 11, color: C.warn, lineHeight: 1.9 }}>
          为什么 GBN 减一？接收窗口只有 1，序号不能绕回来和旧帧混。{st >= 5 ? "　SR 减半，是为了两张窗口不重叠。" : ""}
        </div>
      ) : null}

      {st >= 7 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 466, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>信道利用率</div>
          <Card x={CX} y={492} w={430} h={112} tone={C.data} hot={st >= 7}>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: C.data }}>停等</div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 14, color: C.ink }}>U = T发 / (T发 + RTT)</div>
            <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>一帧一确认，空等的时间比发送还长</div>
          </Card>
          <Card x={CX + 450} y={492} w={462} h={112} tone={C.ctrl} hot={st >= 8}>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ctrl }}>连续 ARQ</div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 14, color: C.ink }}>U = W·T发 / (T发 + RTT)</div>
            <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>窗口够大，分母被摊薄，趋近于满</div>
          </Card>
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={632} w={CW} tone={C.ok} title="一句记">
          停等是窗口 1 的特例；连续 ARQ 靠窗口把链路的空闲时间填满。
        </Note>
      ) : null}
    </>
  );
};
