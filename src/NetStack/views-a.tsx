import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note } from "../shared/ls/box";
import { ModelCols, Tower } from "./parts";

// ==========================================================================
// 视图 1~5：总览 / 七层 / 功能 / 端点 / 三张模型
// ==========================================================================

const THREE = [
  { t: "分层", d: "一层只管一件事，上下靠接口", tone: C.data, at: 2 },
  { t: "设备", d: "看得懂什么，就属于哪一层", tone: C.warn, at: 4 },
  { t: "协议", d: "同一层内部的约定", tone: C.ctrl, at: 5 },
];

export const VMap: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="把整个网络的骨架搭起来" sub="OVERVIEW · 分层 / 设备 / 协议" />

      {THREE.map((k, i) => (
        <Card key={k.t} x={CX + i * 306} y={212} w={294} h={164} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 16, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 12, fontFamily: F.ui, fontSize: 12, lineHeight: 1.7, color: C.ink3 }}>{k.d}</div>
        </Card>
      ))}

      {st >= 6 ? (
        <Note x={CX} y={410} w={CW} tone={C.data} title="这一章是地图">
          后面每一章，都是把这张图上的某一层拆开细讲。所以先要能一眼说清：一共几层、每层干什么、这层有什么设备、跑什么协议。
        </Note>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 520, display: "flex", gap: 12 }}>
          {[
            { t: "七层塔", d: "物链网输会示用", tone: C.data },
            { t: "封装带", d: "每层加一个首部", tone: C.ctrl },
            { t: "两张域图", d: "冲突域 / 广播域", tone: C.warn },
            { t: "端口表", d: "六个应用层协议", tone: C.ok },
          ].map((k) => (
            <div key={k.t} style={{ width: 218, height: 84, borderRadius: 9, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, boxSizing: "border-box", padding: "12px 14px" }}>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</div>
              <div style={{ marginTop: 7, fontFamily: F.mono, fontSize: 10, color: k.tone }}>{k.d}</div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 七层塔
// --------------------------------------------------------------------------
export const VSeven: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const hot = st >= 1 ? 7 : 0;
  return (
    <>
      <Head title="OSI 七层：物链网输会示用" sub="ISO / OSI · 7 LAYERS" />

      <Tower x={CX + 96} y={210} w={520} rowH={50} gap={8} hot={hot} done={hot} showZone />

      {st >= 2 ? (
        <Card x={CX + 690} y={210} w={222} h={132} tone={C.ctrl} hot={st >= 2}>
          <div style={{ fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ink }}>口诀</div>
          <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: C.ctrl, letterSpacing: 2 }}>物 链 网 输</div>
          <div style={{ marginTop: 4, fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: C.ctrl, letterSpacing: 2 }}>会 示 用</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 10.5, color: C.ink4 }}>自下而上，别背反</div>
        </Card>
      ) : null}

      {st >= 5 ? (
        <Note x={CX + 690} y={360} w={222} tone={C.data} title="两个子网">
          <div style={{ fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.8 }}>
            <span style={{ color: C.data }}>通信子网</span>：下三层，负责送
            <br />
            <span style={{ color: C.ok }}>资源子网</span>：上三层，负责处理
            <br />
            <span style={{ color: C.ctrl }}>传输层</span>：中间承上启下
          </div>
        </Note>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 640, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>
          物理层传比特 → 链路层传帧 → 网络层传分组 → 传输层传报文段
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 七层功能
// --------------------------------------------------------------------------
export const VFuncs: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const hot = st >= 1 ? Math.min(7, st) : 0;
  return (
    <>
      <Head title="每层一句话" sub="FUNCTIONS" />

      <Tower x={CX} y={208} w={700} rowH={52} gap={8} hot={hot} done={hot} showKey />

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX + 720, top: 208, width: 192 }}>
          <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>记忆锚点</div>
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { k: "比特", v: "透明传输", tone: C.data },
              { k: "帧", v: "可靠链路", tone: C.data },
              { k: "分组", v: "路由选择", tone: C.data },
              { k: "进程", v: "端到端", tone: C.ctrl },
              { k: "会话", v: "检查点", tone: C.ok },
              { k: "编码", v: "压缩加密", tone: C.ok },
              { k: "用户", v: "协议最多", tone: C.ok },
            ].map((x) => (
              <div key={x.k} style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: F.mono, fontSize: 10.5, color: x.tone, width: 34 }}>{x.k}</span>
                <span style={{ fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{x.v}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 点到点 vs 端到端
// --------------------------------------------------------------------------
export const VE2E: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const box = (x: number, y: number, w: number, label: string, sub: string, tone: string) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: 66,
        boxSizing: "border-box",
        background: "#fff",
        border: `1.5px solid ${tone}88`,
        borderRadius: 8,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
      }}
    >
      <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{label}</div>
      <div style={{ fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{sub}</div>
    </div>
  );

  return (
    <>
      <Head title="点到点，还是端到端" sub="POINT-TO-POINT · END-TO-END" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 200, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>点到点：相邻两个节点之间</div>
          {box(CX, 236, 150, "节点 A", "设备", C.data)}
          {box(CX + 250, 236, 150, "节点 B", "设备", C.data)}
          <div style={{ position: "absolute", left: CX + 150, top: 268, width: 100, height: 1.5, background: C.data }} />
          <div style={{ position: "absolute", left: CX + 150, top: 276, width: 100, textAlign: "center", fontFamily: F.mono, fontSize: 9, color: C.ink4 }}>一段链路</div>
        </>
      ) : null}

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 330, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ctrl }}>端到端：两台主机里的两个进程</div>
          {box(CX, 366, 150, "进程 P1", "主机 A", C.ctrl)}
          {box(CX + 250, 366, 150, "进程 P2", "主机 B", C.ctrl)}
          <div style={{ position: "absolute", left: CX + 150, top: 398, width: 100, height: 1.5, background: C.ctrl, borderTop: "1.5px dashed transparent" }} />
          <div style={{ position: "absolute", left: CX + 150, top: 406, width: 100, textAlign: "center", fontFamily: F.mono, fontSize: 9, color: C.ink4 }}>中间隔了很多跳</div>
        </>
      ) : null}

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX + 470, top: 236 }}>
          <Card x={CX + 470} y={236} w={442} h={98} tone={C.data} hot={st >= 4}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>数据链路层 = 点到点</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>只管相邻两台设备之间这一段，一跳一跳地交</div>
          </Card>
        </div>
      ) : null}

      {st >= 5 ? (
        <Card x={CX + 470} y={346} w={442} h={98} tone={C.ctrl} hot={st >= 5}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ctrl }}>传输层 = 端到端</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>中间经过多少跳、怎么走，它都不管，只管两个进程对上话</div>
        </Card>
      ) : null}

      {st >= 6 ? (
        <Note x={CX} y={510} w={CW} tone={C.warn} title="判断题常考这一句">
          只有传输层及以上才能叫"端到端"；链路层及以下是"点到点"。把这两句话互换，题就错了。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 三张模型
// --------------------------------------------------------------------------
export const VModels: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="七层、五层、四层" sub="OSI · 5 LAYERS · TCP/IP" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        三张图其实是同一件事，差别只在最上一层和最下一层的合并方式
      </div>

      <ModelCols x={CX + 24} y={290} hot={st >= 1 ? Math.min(2, st) : 0} showLinks={st >= 3} />

      {st >= 4 ? (
        <Note x={CX} y={648} w={CW} tone={C.ctrl} title="为什么合并">
          TCP/IP 的网络接口层把物理层和链路层合成一层（都归网卡和驱动管）；应用层把会话、表示、应用合成一层（都归应用程序管）。
          所以 TCP/IP 的网际层，对应 OSI 的网络层。
        </Note>
      ) : null}

      {st >= 6 ? (
        <div style={{ position: "absolute", left: CX, top: 760, display: "flex", gap: 12 }}>
          {[
            { t: "七层", d: "考试用", tone: C.data },
            { t: "五层", d: "学习用", tone: C.ctrl },
            { t: "四层", d: "工程用", tone: C.ok },
          ].map((k) => (
            <div key={k.t} style={{ height: 34, padding: "0 16px", borderRadius: 7, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: k.tone }}>{k.t}</span>
              <span style={{ fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{k.d}</span>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};
