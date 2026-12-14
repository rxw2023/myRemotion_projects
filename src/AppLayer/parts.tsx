import React from "react";
import { C, F } from "../shared/ls/tokens";

// ==========================================================================
// 《应用层》本集零件
//
// 四张骨架图：
//   ResolveMap  DNS 解析：主机 → 本地 DNS → 根 / 顶级 / 权威，两种走法
//   ServerTiers 四类域名服务器的职责
//   FtpConn    两条连接：控制连接常在、数据连接按需
//   MailFlow   SMTP 推过去、POP3 拉回来
//   HttpSeq    HTTP 的请求响应时序，短/长/流水线
// ==========================================================================

const ARROW_DEF = { w: 8, h: 6 };

/** 一条带箭头的线段（坐标是全帧坐标） */
export const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: string;
  dash?: boolean;
  width?: number;
  fade?: number;
}> = ({ x1, y1, x2, y2, tone = C.data, dash, width = 1.8, fade = 1 }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - Math.cos(ang) * ARROW_DEF.w;
  const by = y2 - Math.sin(ang) * ARROW_DEF.h;
  const nx = Math.cos(ang + Math.PI / 2) * 5;
  const ny = Math.sin(ang + Math.PI / 2) * 5;
  return (
    <g opacity={fade}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={tone} strokeWidth={width} strokeDasharray={dash ? "6 5" : undefined} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`} fill={tone} />
    </g>
  );
};

const Node: React.FC<{ x: number; y: number; w?: number; h?: number; title: string; sub?: string; tone: string; hot?: boolean }> = ({
  x,
  y,
  w = 118,
  h = 54,
  title,
  sub,
  tone,
  hot,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: "border-box",
      borderRadius: 8,
      background: hot ? tone : `${tone}14`,
      border: `1.5px solid ${hot ? tone : `${tone}88`}`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
    }}
  >
    <div style={{ fontFamily: F.ui, fontSize: 11.5, fontWeight: 700, color: hot ? "#fff" : C.ink }}>{title}</div>
    {sub ? <div style={{ fontFamily: F.mono, fontSize: 8.5, color: hot ? "rgba(255,255,255,0.85)" : C.ink4 }}>{sub}</div> : null}
  </div>
);

// --------------------------------------------------------------------------
// DNS 解析：两种走法
// --------------------------------------------------------------------------
export const ResolveMap: React.FC<{ x: number; y: number; mode: "iterative" | "recursive"; step?: number }> = ({ x, y, mode, step = 0 }) => {
  const N = { w: 140, h: 46 };
  const srvY = y;
  const localY = y + 122;
  const hostY = y + 244;

  const srv = [
    { x: x + 20, t: "根域名服务器", s: "Root" },
    { x: x + 190, t: "顶级域服务器", s: ".com" },
    { x: x + 360, t: "权威服务器", s: "example.com" },
  ];
  const local = { x: x + 90, y: localY };
  const host = { x: x + 90, y: hostY };
  const localCx = local.x + N.w / 2;

  return (
    <>
      {srv.map((n, i) => (
        <Node key={n.t} x={n.x} y={srvY} w={N.w} h={N.h} title={n.t} sub={n.s} tone={i === 2 ? C.ok : C.warn} hot={step >= 3 + i} />
      ))}
      <Node {...local} w={N.w} h={N.h} title="本地 DNS" sub="ISP / 学校" tone={C.ctrl} hot={step >= 2} />
      <Node {...host} w={N.w} h={N.h} title="主机" sub="浏览器" tone={C.data} hot={step >= 1} />

      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
        {/* 主机 → 本地 DNS：无论哪种方式，这一段都是递归 */}
        <Arrow x1={localCx} y1={hostY - 2} x2={localCx} y2={localY + N.h + 4} tone={C.data} width={2} />
        <text x={localCx + 10} y={hostY + 24} fontFamily={F.mono} fontSize={9.5} fill={C.data}>
          递归：问一次
        </text>

        {mode === "iterative" ? (
          <>
            {srv.map((n, i) => (
              <React.Fragment key={`a${i}`}>
                <Arrow x1={localCx - 34 + i * 34} y1={localY - 2} x2={n.x + N.w / 2} y2={srvY + N.h + 4} tone={C.warn} dash={i > 0} />
                <text x={n.x + N.w / 2 - 6} y={srvY + N.h + 22} fontFamily={F.mono} fontSize={9.5} fill={C.warn} textAnchor="middle">
                  {"①②③"[i]}
                </text>
              </React.Fragment>
            ))}
            <text x={x + 20} y={hostY + 62} fontFamily={F.mono} fontSize={9.5} fill={C.warn}>
              逐个问：根说「去 .com」，.com 说「去问权威」，最后拿到 IP
            </text>
          </>
        ) : (
          <>
            <Arrow x1={localCx} y1={localY - 2} x2={srv[0].x + N.w / 2} y2={srvY + N.h + 4} tone={C.ctrl} width={2} />
            <Arrow x1={srv[0].x + N.w + 4} y1={srvY + N.h / 2} x2={srv[1].x - 4} y2={srvY + N.h / 2} tone={C.ctrl} />
            <Arrow x1={srv[1].x + N.w + 4} y1={srvY + N.h / 2} x2={srv[2].x - 4} y2={srvY + N.h / 2} tone={C.ctrl} />
            <text x={x + 20} y={srvY - 14} fontFamily={F.mono} fontSize={9.5} fill={C.ctrl}>
              本地 DNS 只问根一次，根 → 顶级 → 权威 依次代查
            </text>
            <text x={x + 20} y={hostY + 62} fontFamily={F.mono} fontSize={9.5} fill={C.bad}>
              根服务器负担太大 —— 实际几乎不用
            </text>
          </>
        )}
      </svg>
    </>
  );
};

// --------------------------------------------------------------------------
// 四类域名服务器
// --------------------------------------------------------------------------
export const ServerTiers: React.FC<{ x: number; y: number; w: number; hot?: number }> = ({ x, y, w, hot = 0 }) => {
  const rows = [
    { t: "根域名服务器", d: "不直接回答，只指路：去问哪个顶级域", tone: C.warn },
    { t: "顶级域名服务器", d: "管 .com / .org，告诉你权威服务器在哪", tone: C.warn },
    { t: "权威域名服务器", d: "真正存着记录，只有它能给准确答案", tone: C.ok },
    { t: "本地域名服务器", d: "离你最近，替主机跑全程；ISP 或学校各有一台", tone: C.ctrl },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const on = hot === i + 1;
        return (
          <div
            key={r.t}
            style={{
              position: "absolute",
              left: x,
              top: y + i * 74,
              width: w,
              height: 62,
              boxSizing: "border-box",
              borderRadius: 8,
              background: on ? r.tone : i === 3 ? `${r.tone}12` : "#FBFCFE",
              border: `1.5px solid ${on ? r.tone : i === 3 ? `${r.tone}77` : C.line}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              paddingLeft: 14,
              gap: 4,
            }}
          >
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: on ? "#fff" : C.ink }}>
              {i === 3 ? "④ " : `${"①②③"[i]} `}
              {r.t}
            </div>
            <div style={{ fontFamily: F.ui, fontSize: 10.5, color: on ? "rgba(255,255,255,0.88)" : C.ink3 }}>{r.d}</div>
          </div>
        );
      })}
    </>
  );
};

// --------------------------------------------------------------------------
// FTP 两条连接
// --------------------------------------------------------------------------
export const FtpConn: React.FC<{ x: number; y: number; mode?: "active" | "passive"; step?: number }> = ({ x, y, mode = "active", step = 0 }) => {
  const cli = { x: x, y: y + 70 };
  const srv = { x: x + 380, y: y + 70 };
  const cw = 130;
  const ch = 70;
  return (
    <>
      <Node {...cli} w={cw} h={ch} title="客户端" sub="FTP Client" tone={C.data} hot={step >= 1} />
      <Node {...srv} w={cw} h={ch} title="服务器" sub="FTP Server" tone={C.ctrl} hot={step >= 1} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
        {/* 控制连接：常在，双向 */}
        <text x={cli.x + cw} y={cli.y - 14} fontFamily={F.mono} fontSize={9.5} fill={C.data}>
          控制连接 · 端口 21 · 一直开着
        </text>
        <Arrow x1={cli.x + cw + 2} y1={cli.y + 10} x2={srv.x - 4} y2={cli.y + 10} tone={C.data} width={2.4} />
        <Arrow x1={srv.x - 4} y1={cli.y + 24} x2={cli.x + cw + 2} y2={cli.y + 24} tone={C.data} width={1.6} dash />
        <text x={cli.x + cw} y={cli.y + 40} fontFamily={F.mono} fontSize={8.5} fill={C.ink4}>
          命令下行 · 状态码上行
        </text>

        {/* 数据连接：按需 */}
        {step >= 3 ? (
          <>
            <text x={cli.x + cw} y={cli.y + ch + 24} fontFamily={F.mono} fontSize={9.5} fill={C.ok}>
              数据连接 · 端口协商 · {mode === "active" ? "服务器主动连客户端" : "客户端主动连服务器"}
            </text>
            {mode === "active" ? (
              <Arrow x1={srv.x - 4} y1={cli.y + ch + 50} x2={cli.x + cw + 2} y2={cli.y + ch + 50} tone={C.ok} width={2.4} />
            ) : (
              <Arrow x1={cli.x + cw + 2} y1={cli.y + ch + 50} x2={srv.x - 4} y2={cli.y + ch + 50} tone={C.ok} width={2.4} />
            )}
          </>
        ) : null}
      </svg>
    </>
  );
};

// --------------------------------------------------------------------------
// 邮件流转
// --------------------------------------------------------------------------
export const MailFlow: React.FC<{ x: number; y: number; step?: number }> = ({ x, y, step = 0 }) => {
  const nw = 132;
  const gap = 112;
  const nodes = [
    { t: "发件人 UA", s: "Outlook", tone: C.data },
    { t: "发送方服务器", s: "SMTP", tone: C.ctrl },
    { t: "接收方服务器", s: "SMTP", tone: C.ctrl },
    { t: "收件人 UA", s: "Foxmail", tone: C.ok },
  ];
  return (
    <>
      {nodes.map((n, i) => (
        <Node key={n.t} x={x + i * (nw + gap)} y={y} w={nw} h={58} title={n.t} sub={n.s} tone={n.tone} hot={step >= 1} />
      ))}
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
        {[0, 1, 2].map((i) => (
          <Arrow
            key={i}
            x1={x + i * (nw + gap) + nw}
            y1={y + 29}
            x2={x + (i + 1) * (nw + gap) - 4}
            y2={y + 29}
            tone={i < 2 ? C.ctrl : C.ok}
            width={2.2}
          />
        ))}
        <text x={x + nw + 16} y={y - 12} fontFamily={F.mono} fontSize={9.5} fill={C.ctrl}>
          SMTP · 推
        </text>
        <text x={x + (nw + gap) * 2 + nw + 16} y={y - 12} fontFamily={F.mono} fontSize={9.5} fill={C.ok}>
          POP3 · 拉
        </text>
        {step >= 2 ? (
          <text x={x} y={y + 86} fontFamily={F.mono} fontSize={9.5} fill={C.ink4}>
            前三段都是服务器主动推；最后一段是用户去拉，所以 POP3 是 pull
          </text>
        ) : null}
      </svg>
    </>
  );
};

// --------------------------------------------------------------------------
// HTTP 时序：短 / 长 / 流水线
// --------------------------------------------------------------------------
export const HttpSeq: React.FC<{ x: number; y: number; h: number; mode: "short" | "long" | "pipeline"; tone?: string }> = ({ x, y, h, mode, tone = C.data }) => {
  const cxL = x;
  const cxR = x + 300;
  const lanes = mode === "short" ? [0.2, 0.5, 0.8] : [0.22, 0.5, 0.78];
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
      <line x1={cxL} y1={y} x2={cxL} y2={y + h} stroke={C.ink4} strokeWidth={1.4} strokeDasharray="6 5" />
      <line x1={cxR} y1={y} x2={cxR} y2={y + h} stroke={C.ink4} strokeWidth={1.4} strokeDasharray="6 5" />
      <text x={cxL} y={y - 8} fontFamily={F.mono} fontSize={9.5} fill={C.ink4} textAnchor="middle">
        客户端
      </text>
      <text x={cxR} y={y - 8} fontFamily={F.mono} fontSize={9.5} fill={C.ink4} textAnchor="middle">
        服务器
      </text>

      {mode === "short" ? (
        <>
          {lanes.map((t, i) => (
            <g key={i}>
              <Arrow x1={cxL} y1={y + h * (t - 0.06)} x2={cxR} y2={y + h * (t - 0.02)} tone={tone} />
              <Arrow x1={cxR} y1={y + h * (t + 0.02)} x2={cxL} y2={y + h * (t + 0.06)} tone={C.ok} />
              {i < lanes.length - 1 ? <text x={cxL + 8} y={y + h * (t + 0.1)} fontFamily={F.mono} fontSize={8.5} fill={C.bad}>断开，重新建 TCP</text> : null}
            </g>
          ))}
        </>
      ) : null}

      {mode === "long" ? (
        <>
          <rect x={cxL - 6} y={y + 4} width={cxR - cxL + 12} height={h - 8} fill="none" stroke={tone} strokeWidth={1} strokeDasharray="3 6" opacity={0.7} />
          {lanes.map((t, i) => (
            <g key={i}>
              <Arrow x1={cxL} y1={y + h * (t - 0.05)} x2={cxR} y2={y + h * (t - 0.01)} tone={tone} />
              <Arrow x1={cxR} y1={y + h * (t + 0.01)} x2={cxL} y2={y + h * (t + 0.05)} tone={C.ok} />
            </g>
          ))}
          <text x={cxR + 10} y={y + h / 2} fontFamily={F.mono} fontSize={9} fill={tone}>
            一条 TCP 跑到黑
          </text>
        </>
      ) : null}

      {mode === "pipeline" ? (
        <>
          {[0.18, 0.32, 0.46, 0.6].map((t, i) => (
            <Arrow key={i} x1={cxL} y1={y + h * t} x2={cxR} y2={y + h * (t + 0.04)} tone={tone} />
          ))}
          {[0.66, 0.74, 0.82, 0.9].map((t, i) => (
            <Arrow key={`r${i}`} x1={cxR} y1={y + h * t} x2={cxL} y2={y + h * (t + 0.03)} tone={C.ok} />
          ))}
          <text x={cxL + 10} y={y + h * 0.14} fontFamily={F.mono} fontSize={9} fill={tone}>
            不等响应，连着发 4 个请求
          </text>
        </>
      ) : null}
    </svg>
  );
};

/** 公式 / 结论块 */
export const Formula: React.FC<{ x: number; y: number; w?: number; text: string; sub?: string; tone?: string; hot?: boolean; size?: number }> = ({
  x,
  y,
  w,
  text,
  sub,
  tone = C.data,
  hot,
  size = 16,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      boxSizing: "border-box",
      padding: "13px 15px",
      borderRadius: 9,
      background: hot ? `${tone}0E` : "#FBFCFE",
      border: `1.5px solid ${hot ? tone : C.line}`,
    }}
  >
    <div style={{ fontFamily: F.mono, fontSize: size, fontWeight: 700, color: hot ? C.ink : C.ink2, letterSpacing: 0.2 }}>{text}</div>
    {sub ? <div style={{ marginTop: 6, fontFamily: F.ui, fontSize: 11, color: C.ink4, lineHeight: 1.5 }}>{sub}</div> : null}
  </div>
);
