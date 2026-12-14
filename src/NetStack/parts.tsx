import React from "react";
import { C, F } from "../shared/ls/tokens";

// ==========================================================================
// 《计算机网络概述》本集零件
//
// 一条七层塔贯穿全集：分层、功能、PDU、设备、协议都挂在同一根轴上。
//   Tower      七层塔（可点亮的当前层、可加 PDU 列、可标子网归属）
//   ModelCols  OSI 7 / 五层 5 / TCP-IP 4 三列对照 + 合并连线
//   DomainMap  冲突域 / 广播域：同一个局域网，换一台设备就换一种边界
// ==========================================================================

export type Zone = "comm" | "mid" | "res";

export const LAYERS: { n: number; name: string; en: string; pdu: string; zone: Zone; key: string }[] = [
  { n: 1, name: "物理层", en: "Physical", pdu: "比特 bit", zone: "comm", key: "介质上透明传比特" },
  { n: 2, name: "数据链路层", en: "Data Link", pdu: "帧 frame", zone: "comm", key: "组帧 / 寻址 / 差错控制" },
  { n: 3, name: "网络层", en: "Network", pdu: "分组 packet", zone: "comm", key: "路由选择 / 分组转发" },
  { n: 4, name: "传输层", en: "Transport", pdu: "报文段 segment", zone: "mid", key: "端到端 / 承上启下" },
  { n: 5, name: "会话层", en: "Session", pdu: "数据 data", zone: "res", key: "会话 / 检查点" },
  { n: 6, name: "表示层", en: "Presentation", pdu: "数据 data", zone: "res", key: "编码 / 压缩 / 加密" },
  { n: 7, name: "应用层", en: "Application", pdu: "数据 data", zone: "res", key: "直接面向用户" },
];

export const zoneTone = (z: Zone) => (z === "comm" ? C.data : z === "mid" ? C.ctrl : C.ok);

/** 七层塔：应用层在最上，物理层在最下 */
export const Tower: React.FC<{
  x: number;
  y: number;
  w: number;
  rowH?: number;
  gap?: number;
  hot?: number;
  done?: number;
  showPdu?: boolean;
  showKey?: boolean;
  showZone?: boolean;
  dimAll?: boolean;
}> = ({ x, y, w, rowH = 46, gap = 6, hot = 0, done = 0, showPdu, showKey, showZone, dimAll }) => {
  const PDU_W = showPdu ? 130 : 0;
  const KEY_W = showKey ? 260 : 0;
  const nameW = showKey ? 140 : w - 34 - PDU_W;

  return (
    <>
      {[7, 6, 5, 4, 3, 2, 1].map((n, i) => {
        const L = LAYERS[n - 1];
        const tone = zoneTone(L.zone);
        const on = dimAll ? false : hot === n;
        const passed = done >= n;
        const yy = y + i * (rowH + gap);
        return (
          <React.Fragment key={n}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: yy,
                width: w,
                height: rowH,
                boxSizing: "border-box",
                background: on ? tone : passed ? `${tone}12` : "#fff",
                border: `1.5px solid ${on ? tone : passed ? `${tone}66` : C.line}`,
                borderRadius: 7,
                display: "flex",
                alignItems: "center",
                paddingLeft: 10,
                gap: 10,
                opacity: dimAll ? 0.35 : 1,
              }}
            >
              <div style={{ width: 20, fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: on ? "#fff" : tone }}>{n}</div>
              <div style={{ width: nameW, fontFamily: F.ui, fontSize: 13.5, fontWeight: 700, color: on ? "#fff" : C.ink }}>
                {L.name}
                <span style={{ marginLeft: 8, fontFamily: F.mono, fontSize: 9.5, fontWeight: 400, color: on ? "rgba(255,255,255,0.8)" : C.ink4 }}>{L.en}</span>
              </div>
              {showPdu ? (
                <div style={{ width: PDU_W, fontFamily: F.mono, fontSize: 11, color: on ? "#fff" : tone }}>{L.pdu}</div>
              ) : null}
              {showKey ? <div style={{ width: KEY_W, fontFamily: F.ui, fontSize: 11.5, color: on ? "rgba(255,255,255,0.9)" : C.ink3 }}>{L.key}</div> : null}
            </div>
            {showZone && n === 4 ? (
              <div style={{ position: "absolute", left: x + w + 12, top: yy + rowH / 2 - 8, fontFamily: F.mono, fontSize: 9.5, color: zoneTone("mid") }}>传输层承上启下</div>
            ) : null}
          </React.Fragment>
        );
      })}

      {showZone
        ? (
            <>
              {/* 资源子网：会话 / 表示 / 应用 三层 */}
              <div style={{ position: "absolute", left: x - 14, top: y, width: 3, height: 3 * (rowH + gap) - gap - 2, background: `${C.ok}77`, borderRadius: 2 }} />
              <div style={{ position: "absolute", left: x - 66, top: y + 2 * (rowH + gap) - 4, fontFamily: F.ui, fontSize: 10, fontWeight: 700, color: C.ok }}>资源子网</div>
              {/* 通信子网：物理 / 链路 / 网络 三层 */}
              <div style={{ position: "absolute", left: x - 14, top: y + 4 * (rowH + gap), width: 3, height: 3 * (rowH + gap) - gap - 2, background: `${C.data}77`, borderRadius: 2 }} />
              <div style={{ position: "absolute", left: x - 66, top: y + 5 * (rowH + gap) + 10, fontFamily: F.ui, fontSize: 10, fontWeight: 700, color: C.data }}>通信子网</div>
            </>
          )
        : null}
    </>
  );
};

/** 三张模型并排 + 合并连线 */
export const ModelCols: React.FC<{ x: number; y: number; hot?: number; showLinks?: boolean }> = ({ x, y, hot = 0, showLinks }) => {
  const W = 232;
  const GAP = 6;
  const GAPX = 78;
  const bottom = y + 320;

  const osi = [7, 6, 5, 4, 3, 2, 1];
  const five = ["应用层", "传输层", "网络层", "数据链路层", "物理层"];
  const tcp = ["应用层", "传输层", "网际层", "网络接口层"];

  const osiH = 34;
  const fiveH = 46;
  const tcpH = 58;

  const colX = [x, x + W + GAPX, x + (W + GAPX) * 2];

  const fiveTop = bottom - five.length * (fiveH + GAP) + GAP;
  const tcpTop = bottom - tcp.length * (tcpH + GAP) + GAP;

  return (
    <>
      {[{ t: "OSI 七层", at: 1, cx: colX[0] }, { t: "五层（书上的折中）", at: 1, cx: colX[1] }, { t: "TCP/IP 四层", at: 2, cx: colX[2] }].map((h) => (
        <div key={h.t} style={{ position: "absolute", left: h.cx, top: y - 30, width: W, textAlign: "center", fontFamily: F.ui, fontSize: 11.5, fontWeight: 800, letterSpacing: 0.6, color: hot >= h.at ? C.ink : C.ink4 }}>
          {h.t}
        </div>
      ))}

      {osi.map((n, i) => {
        const L = LAYERS[n - 1];
        const tone = zoneTone(L.zone);
        const yy = bottom - (osi.length - i) * (osiH + GAP);
        const on = hot >= 1;
        return (
          <div
            key={`o${n}`}
            style={{ position: "absolute", left: colX[0], top: yy, width: W, height: osiH, boxSizing: "border-box", borderRadius: 5, background: on ? `${tone}14` : "#fff", border: `1.5px solid ${on ? `${tone}88` : C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.ui, fontSize: 11.5, color: on ? C.ink2 : C.ink4 }}
          >
            {L.name}
          </div>
        );
      })}

      {five.map((t, i) => {
        const yy = fiveTop + i * (fiveH + GAP);
        const tone = i === 0 ? C.ok : i === 1 ? C.ctrl : i <= 2 ? C.data : C.data;
        return (
          <div
            key={`f${t}`}
            style={{ position: "absolute", left: colX[1], top: yy, width: W, height: fiveH, boxSizing: "border-box", borderRadius: 5, background: hot >= 1 ? `${tone}14` : "#fff", border: `1.5px solid ${hot >= 1 ? `${tone}88` : C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.ui, fontSize: 12, fontWeight: 600, color: hot >= 1 ? C.ink2 : C.ink4 }}
          >
            {t}
          </div>
        );
      })}

      {tcp.map((t, i) => {
        const yy = tcpTop + i * (tcpH + GAP);
        const tone = i === 0 || i === 1 ? C.ok : C.data;
        const on = hot >= 2;
        return (
          <div
            key={`t${t}`}
            style={{ position: "absolute", left: colX[2], top: yy, width: W, height: tcpH, boxSizing: "border-box", borderRadius: 5, background: on ? `${tone}14` : "#fff", border: `1.5px solid ${on ? `${tone}88` : C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: on ? C.ink : C.ink4 }}
          >
            {t}
          </div>
        );
      })}

      {showLinks ? (
        <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
          {/* OSI → 五层：五层是七层的直接折叠，逐层一一对应 */}
          {[0, 1, 2, 3, 4].map((o) => (
            <line
              key={`of${o}`}
              x1={colX[0] + W}
              y1={bottom - (7 - o) * (osiH + GAP) + osiH / 2}
              x2={colX[1]}
              y2={fiveTop + o * (fiveH + GAP) + fiveH / 2}
              stroke={C.line2}
              strokeWidth={1.4}
              strokeDasharray="4 4"
            />
          ))}
          {/* 会话 + 表示 也并进五层的应用层 */}
          {[1, 2].map((o) => (
            <line
              key={`om${o}`}
              x1={colX[0] + W}
              y1={bottom - (7 - o) * (osiH + GAP) + osiH / 2}
              x2={colX[1]}
              y2={fiveTop + fiveH / 2}
              stroke={C.ok}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          ))}
          {/* 五层 → TCP/IP：上面三层一一对应，下面两层并成网络接口层 */}
          {[0, 1, 2].map((i) => (
            <line
              key={`ft${i}`}
              x1={colX[1] + W}
              y1={fiveTop + i * (fiveH + GAP) + fiveH / 2}
              x2={colX[2]}
              y2={tcpTop + i * (tcpH + GAP) + tcpH / 2}
              stroke={C.data}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          ))}
          {[3, 4].map((i) => (
            <line
              key={`fb${i}`}
              x1={colX[1] + W}
              y1={fiveTop + i * (fiveH + GAP) + fiveH / 2}
              x2={colX[2]}
              y2={tcpTop + 3 * (tcpH + GAP) + tcpH / 2}
              stroke={C.data}
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          ))}
        </svg>
      ) : null}
    </>
  );
};

/** 冲突域 / 广播域：同一批主机，换一台中心设备就换一种边界 */
export const DomainMap: React.FC<{ x: number; y: number; mode: "collision" | "broadcast"; tone?: string }> = ({ x, y, mode, tone = C.data }) => {
  const hosts = [0, 1, 2];
  const hx = x;
  const hubX = x + 190;
  const rtX = x + 330;

  return (
    <>
      {/* 冲突域 / 第一广播域 的虚线框 */}
      <div
        style={{
          position: "absolute",
          left: hx - 14,
          top: y - 10,
          width: mode === "collision" ? 190 + 76 + 24 : 316,
          height: 3 * 46 + 24,
          border: `1.5px dashed ${tone}aa`,
          borderRadius: 8,
          boxSizing: "border-box",
        }}
      />

      {hosts.map((i) => (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: hx,
              top: y + i * 46,
              width: 96,
              height: 36,
              boxSizing: "border-box",
              background: "#fff",
              border: `1.5px solid ${C.line2}`,
              borderRadius: 5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 10.5,
              color: C.ink2,
            }}
          >
            PC{i + 1}
          </div>
          <div style={{ position: "absolute", left: hx + 96, top: y + i * 46 + 17, width: hubX - (hx + 96), height: 1.5, background: C.line2 }} />
        </React.Fragment>
      ))}

      <div
        style={{
          position: "absolute",
          left: hubX,
          top: y + 30,
          width: 76,
          height: 52,
          boxSizing: "border-box",
          background: mode === "collision" ? `${C.warn}18` : `${C.data}18`,
          border: `1.5px solid ${mode === "collision" ? C.warn : C.data}`,
          borderRadius: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: F.ui,
          fontSize: 11,
          fontWeight: 700,
          color: mode === "collision" ? C.warn : C.data,
        }}
      >
        {mode === "collision" ? "集线器" : "交换机"}
      </div>

      {mode === "broadcast" ? (
        <>
          <div style={{ position: "absolute", left: hubX + 76, top: y + 55, width: rtX - (hubX + 76), height: 1.5, background: C.line2 }} />
          <div
            style={{
              position: "absolute",
              left: rtX,
              top: y + 34,
              width: 76,
              height: 46,
              boxSizing: "border-box",
              background: `${C.ctrl}18`,
              border: `1.5px solid ${C.ctrl}`,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.ui,
              fontSize: 11,
              fontWeight: 700,
              color: C.ctrl,
            }}
          >
            路由器
          </div>
          <div style={{ position: "absolute", left: rtX - 6, top: y - 10, width: 100, height: 3 * 46 + 24, border: `1.5px dashed ${C.ctrl}aa`, borderRadius: 8, boxSizing: "border-box" }} />
        </>
      ) : null}
    </>
  );
};
