import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note, Step } from "../shared/ls/box";
import { PhaseBar, SpaceTime, SplitMsg } from "./parts";

// ==========================================================================
// 视图 1~3：总览 / 电路交换 / 报文与分组 / 时空图
// ==========================================================================

const THREE = [
  { t: "电路交换", like: "像打电话", d: "先拨号建立专用通路，然后连续传", tone: C.warn, at: 3 },
  { t: "报文交换", like: "像发电报", d: "整条报文一站一站存储转发", tone: C.ctrl, at: 4 },
  { t: "分组交换", like: "像寄包裹", d: "切成小包，每个包自己走", tone: C.data, at: 5 },
];

export const VMap: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="数据怎么从一端走到另一端" sub="SWITCHING · 三种方式" badge={<span />} />

      {THREE.map((k, i) => (
        <Card key={k.t} x={CX + i * 306} y={212} w={294} h={168} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 4, fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.like}</div>
          <div style={{ marginTop: 12, fontFamily: F.ui, fontSize: 12, lineHeight: 1.65, color: C.ink3 }}>{k.d}</div>
        </Card>
      ))}

      {st >= 6 ? (
        <Note x={CX} y={412} w={CW} tone={C.data} title="今天的两张网">
          互联网是分组交换，老电话网（PSTN）是电路交换。报文交换已经很少见了，但它俩的思路在路由器和交换机里都还在。
        </Note>
      ) : null}

      {st >= 7 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 512, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>差别最后都落在时间上</div>
          {[
            { n: "1", t: "先建路", d: "建立阶段花时间，之后跑得最快", tone: C.warn },
            { n: "2", t: "边存边走", d: "整条收完才能发下一跳", tone: C.ctrl },
            { n: "3", t: "边发边重叠", d: "小分组可以流水线往前推", tone: C.data },
          ].map((k, i) => (
            <div
              key={k.n}
              style={{
                position: "absolute",
                left: CX,
                top: 540 + i * 62,
                width: 700,
                height: 52,
                borderRadius: 8,
                border: `1.5px solid ${C.line}`,
                background: "#FBFCFE",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 14,
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: 10, background: `${k.tone}22`, color: k.tone, fontFamily: F.mono, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>{k.n}</div>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink, width: 88 }}>{k.t}</div>
              <div style={{ fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{k.d}</div>
            </div>
          ))}
        </>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 电路交换
// --------------------------------------------------------------------------
export const VCircuit: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="电路交换：先建路，再说话" sub="CIRCUIT SWITCHING" badge={<span />} />

      <PhaseBar x={CX} y={208} w={CW} hot={st >= 3 ? Math.min(2, st - 1) : -1} />

      {st >= 3 ? (
        <div style={{ position: "absolute", left: CX, top: 276, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
          连接建立 → 数据传输 → 连接释放；建立期间沿途每一段都要把资源占住
        </div>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 316, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>它的时空图：一条直线贯到底</div>
          <SpaceTime x={CX + 30} y={356} w={480} h={200} kind="circuit" tone={C.warn} />
        </>
      ) : null}

      {st >= 5 ? (
        <>
          <Card x={CX + 560} y={340} w={352} h={96} tone={C.ok} hot>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>好处</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>
              稳定、时延低、不会拥塞——因为整条路上只有你
            </div>
          </Card>
          <Card x={CX + 560} y={452} w={352} h={96} tone={C.bad} hot={st >= 6}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.bad }}>坏处</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>
              资源独占（不说话也占着）、建立时延高
            </div>
          </Card>
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={586} w={CW} tone={C.warn} title="适合谁">
          实时语音（打电话）——宁可浪费带宽，也不能有抖动和排队。突发性的数据传几兆就挂断，建立和释放的成本摊不薄。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 报文与分组
// --------------------------------------------------------------------------
export const VPacket: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="一个整块，还是切成小块" sub="MESSAGE · PACKET" badge={<span />} />

      <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>报文交换：整条报文作为一个单位</div>
      <SplitMsg x={CX} y={248} w={620} tone={C.ctrl} />

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX, top: 306, fontFamily: F.mono, fontSize: 11, color: C.ink3, lineHeight: 1.8 }}>
          存下来（占一大块缓存）→ 查目的地址 → 再整条发出去
        </div>
      ) : null}

      <div style={{ position: "absolute", left: CX, top: 396, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>分组交换：切成小块，每块加首部</div>
      {st >= 6 ? <SplitMsg x={CX} y={448} w={620} split tone={C.data} /> : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 512, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>
          收完一块就能立刻转发 —— 不用等整条报文
        </div>
      ) : null}

      {st >= 4 ? (
        <Card x={CX + 660} y={240} w={252} h={130} tone={C.ok} hot={st >= 4}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>报文的好处</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, lineHeight: 1.75, color: C.ink2 }}>
            不用预约
            <br />
            线路共享
            <br />
            路径可动态选
          </div>
        </Card>
      ) : null}

      {st >= 5 ? (
        <Card x={CX + 660} y={386} w={252} h={130} tone={C.warn} hot={st >= 5}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>报文的坏处</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, lineHeight: 1.75, color: C.ink2 }}>
            整条入缓存
            <br />
            每站都等收完
            <br />
            时延最大
          </div>
        </Card>
      ) : null}

      {st >= 8 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 552, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>每个节点都要走这四步</div>
          {[
            { n: 1, t: "收下整块", d: "先收完，进缓冲区", tone: C.ctrl },
            { n: 2, t: "查目的地址", d: "看下一跳是谁", tone: C.warn },
            { n: 3, t: "排队等链路", d: "输出端口可能忙", tone: C.ink4 },
            { n: 4, t: "再发出去", d: "分组更小，发得更快", tone: C.data },
          ].map((k, i) => (
            <Step key={k.n} x={CX + i * 228} y={580} w={220} h={64} no={k.n} title={k.t} desc={k.d} hot={st >= 8} tone={k.tone} />
          ))}
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={668} w={CW} tone={C.data} title="一句话分清">
          报文是完整的、不可再分的消息；分组是切开的片段，每片带首部，可以独立选路、独立到达，最后按序号拼回原样。
        </Note>
      ) : null}

      {st >= 9 ? (
        <div style={{ position: "absolute", left: CX, top: 754, display: "flex", gap: 10 }}>
          {[
            { t: "丢了要重传", tone: C.bad },
            { t: "到了要排序", tone: C.warn },
            { t: "这些交给上层", tone: C.ctrl },
          ].map((k) => (
            <div key={k.t} style={{ height: 34, padding: "0 14px", borderRadius: 7, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, display: "flex", alignItems: "center", fontFamily: F.ui, fontSize: 11.5, color: C.ink2 }}>
              {k.t}
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 时空图：三种方式并排比
// --------------------------------------------------------------------------
const ROWS = [
  { kind: "circuit" as const, name: "电路交换", note: "建立 0.18 + 发送 0.05 + 传播 0.24", total: "0.47", tone: C.warn, at: 2 },
  { kind: "message" as const, name: "报文交换", note: "3 跳 × (发 0.20 + 传播 0.08)", total: "0.84", tone: C.ctrl, at: 3 },
  { kind: "packet" as const, name: "分组交换", note: "4 个分组流水线，最后的组还在路上", total: "0.50", tone: C.data, at: 4 },
];

export const VSpaceTime: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="一张图看三种方式的快慢" sub="TIME–SPACE DIAGRAM" badge={<span />} />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        横轴距离、纵轴时间；同一把尺子，谁的总时间短谁就快
      </div>

      {ROWS.map((r, i) => {
        const y = 216 + i * 176;
        const on = st >= r.at;
        return (
          <React.Fragment key={r.kind}>
            <div style={{ position: "absolute", left: CX, top: y + 6, width: 126 }}>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: on ? C.ink : C.ink4 }}>{r.name}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: on ? r.tone : C.ink4 }}>T = {r.total}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 9, color: C.ink4, lineHeight: 1.6, width: 118 }}>{r.note}</div>
            </div>
            <SpaceTime x={CX + 148} y={y} w={740} h={130} kind={r.kind} tone={r.tone} dim={!on} showAxes={i === 0} labels={i === 2} />
          </React.Fragment>
        );
      })}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 752, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>图例</div>
          <div style={{ position: "absolute", left: CX + 60, top: 746, display: "flex", gap: 26, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 3, height: 22, background: C.data }} />
              <span style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink3 }}>竖直段 = 传输（往链路上推比特）</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 26, height: 2.5, background: C.addr, transform: "rotate(-18deg)" }} />
              <span style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink3 }}>斜线段 = 传播（信号在路上跑）</span>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
};
