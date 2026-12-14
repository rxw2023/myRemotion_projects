import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Card, CX, CW, Head, Note } from "../shared/ls/box";
import { FtpConn, HttpSeq, MailFlow } from "./parts";

// ==========================================================================
// 视图 6~11：FTP / 邮件 / 格式 / HTTP / 连接 / Cookie
// ==========================================================================

export const VFtp: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const passive = st >= 6;
  return (
    <>
      <Head title="FTP：两条 TCP 连接" sub="FTP · CONTROL & DATA" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        一条一直在传命令，一条按需传数据
      </div>

      <FtpConn x={CX + 40} y={236} mode={passive ? "passive" : "active"} step={st} />

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX + 600, top: 244, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>主动 / 被动，看谁先连</div>
          <Card x={CX + 600} y={276} w={312} h={82} tone={C.ok} hot={!passive}>
            <div style={{ fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ok }}>主动模式 Active</div>
            <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10.5, color: C.ink2 }}>客户端开端口，服务器连过来</div>
          </Card>
          <Card x={CX + 600} y={372} w={312} h={82} tone={C.ctrl} hot={passive}>
            <div style={{ fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ctrl }}>被动模式 Passive</div>
            <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10.5, color: C.ink2 }}>服务器开端口，客户端连过去</div>
          </Card>
        </>
      ) : null}

      {st >= 7 ? (
        <div style={{ position: "absolute", left: CX, top: 494, display: "flex", gap: 12 }}>
          <Card x={CX} y={494} w={440} h={96} tone={C.data} hot>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>ASCII 模式</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>传文本，自动转换换行符（CRLF ↔ LF）</div>
          </Card>
          <Card x={CX + 456} y={494} w={440} h={96} tone={C.warn} hot={st >= 8}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>二进制模式</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>图片、压缩包、可执行文件，逐字节搬</div>
          </Card>
        </div>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={618} w={CW} tone={C.bad} title="常考的坑">
          用 ASCII 传一个压缩包，换行符会被"修正"，文件就损坏了。凡是二进制内容，必须用二进制模式——这也是 FTP 下载工具里那个"自动/ASCII/二进制"选项的意义。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 邮件三件套
// --------------------------------------------------------------------------
export const VMail: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="一封邮件要走四段" sub="EMAIL · SMTP · POP3" />

      <MailFlow x={CX + 10} y={250} step={st >= 1 ? Math.min(3, st) : 0} />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 380, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三个组成部分</div>
          {[
            { t: "用户代理 UA", d: "写、看、存邮件", tone: C.data, at: 2 },
            { t: "邮件服务器", d: "收下、存着、转发", tone: C.ctrl, at: 3 },
            { t: "邮件协议", d: "SMTP 发 · POP3 收", tone: C.ok, at: 4 },
          ].map((k, i) => (
            <Card key={k.t} x={CX + i * 308} y={408} w={296} h={86} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</div>
              <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, color: k.tone }}>{k.d}</div>
            </Card>
          ))}
        </>
      ) : null}

      {st >= 5 ? (
        <div style={{ position: "absolute", left: CX, top: 524, display: "flex", gap: 12 }}>
          <Card x={CX} y={524} w={448} h={110} tone={C.ctrl} hot>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ctrl }}>SMTP · 推</div>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>端口 25 / 587</div>
            </div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>服务器主动把信推到下一站，直到对方收下</div>
          </Card>
          <Card x={CX + 464} y={524} w={448} h={110} tone={C.ok} hot={st >= 6}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ok }}>POP3 · 拉</div>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>端口 110 / 995</div>
            </div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>用户想看才去服务器把信拉下来，拉完通常从服务器删掉</div>
          </Card>
        </div>
      ) : null}

      {st >= 8 ? (
        <div style={{ position: "absolute", left: CX, top: 664, fontFamily: F.mono, fontSize: 12, color: C.warn }}>
          记住四个字：发推、收拉
        </div>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 邮件格式与 MIME
// --------------------------------------------------------------------------
export const VFormat: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="信封、首部、主体" sub="FORMAT · MIME" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>邮件 = 信封 + 内容（首部 + 主体）</div>
          <div style={{ position: "absolute", left: CX, top: 232, width: 470, border: `1.5px dashed ${C.line2}`, borderRadius: 8, boxSizing: "border-box", padding: "14px 16px" }}>
            <div style={{ fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>信封（系统自动填）</div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11, lineHeight: 1.8, color: C.ink2 }}>
              <div>From: sender@example.com</div>
              <div>To: abc@example.com</div>
              <div>Subject: 周会安排</div>
            </div>
            <div style={{ margin: "10px 0", borderTop: `1px dashed ${C.line2}` }} />
            <div style={{ fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>空行分隔首部与主体</div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11, color: C.ink2 }}>正文内容……</div>
          </div>
        </>
      ) : null}

      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX + 500, top: 232, width: 412 }}>
          <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>首部行：关键字: 值</div>
          {[
            { k: "To", d: "必有，收件人地址", tone: C.data },
            { k: "From", d: "必有，发件人地址", tone: C.data },
            { k: "Subject", d: "可选，主题", tone: C.ctrl },
          ].map((r, i) => (
            <div key={r.k} style={{ marginTop: i === 0 ? 12 : 8, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 74, fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: r.tone }}>{r.k}</div>
              <div style={{ fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{r.d}</div>
            </div>
          ))}
        </div>
      ) : null}

      {st >= 4 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 470, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>MIME：让邮件不只是纯文本</div>
          {[
            { t: "非 ASCII 字符", d: "UTF-8 编码，中文能发了", at: 5 },
            { t: "多媒体内容", d: "图片、音频、视频都能当附件", at: 6 },
            { t: "多部分 multipart", d: "正文和附件装在同一封信里", at: 7 },
          ].map((k, i) => (
            <Card key={k.t} x={CX + i * 308} y={506} w={296} h={94} tone={C.warn} hot={st >= k.at} dim={st < k.at}>
              <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{k.t}</div>
              <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11, color: C.ink3, lineHeight: 1.55 }}>{k.d}</div>
            </Card>
          ))}
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={626} w={CW} tone={C.ok} title="一句话">
          没有 MIME，就只能发英文纯文本。加了 MIME，邮件才变成今天这个能发图、能发附件、能写中文的样子。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// HTTP 基础
// --------------------------------------------------------------------------
const METHODS = [
  ["GET", "取资源", C.data],
  ["POST", "提交数据", C.ctrl],
  ["PUT", "更新资源", C.ctrl],
  ["DELETE", "删除资源", C.bad],
  ["HEAD", "只要首部", C.addr],
] as const;

export const VHttp: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="HTTP：无状态的请求响应" sub="WWW · HTTP" />

      {st >= 1 ? (
        <div style={{ position: "absolute", left: CX, top: 196, display: "flex", gap: 10 }}>
          {[
            { t: "URL", d: "定位资源", tone: C.data },
            { t: "HTTP", d: "传输", tone: C.ctrl },
            { t: "HTML", d: "描述页面", tone: C.ok },
          ].map((k) => (
            <div key={k.t} style={{ width: 200, height: 62, borderRadius: 8, border: `1.5px solid ${k.tone}55`, background: `${k.tone}0C`, boxSizing: "border-box", padding: "10px 12px" }}>
              <div style={{ fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: k.tone }}>{k.t}</div>
              <div style={{ marginTop: 5, fontFamily: F.ui, fontSize: 10.5, color: C.ink3 }}>{k.d}</div>
            </div>
          ))}
          <div style={{ marginLeft: 12, display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>万维网三件套</div>
        </div>
      ) : null}

      {st >= 3 ? (
        <Card x={CX} y={278} w={502} h={92} tone={C.bad} hot>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.bad }}>无状态：服务器不记得你</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>每个请求都是独立的，两次请求之间没有任何关联记忆</div>
        </Card>
      ) : null}

      {st >= 4 ? (
        <Card x={CX + 518} y={278} w={394} h={92} tone={C.ok} hot={st >= 5}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>补救：Cookie / Session</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.6 }}>在应用层自己"造"出记忆</div>
        </Card>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 402, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>五个方法</div>
          {METHODS.map((m, i) => (
            <div
              key={m[0]}
              style={{
                position: "absolute",
                left: CX,
                top: 430 + i * 46,
                width: 300,
                height: 38,
                boxSizing: "border-box",
                borderRadius: 6,
                border: `1.5px solid ${st >= 5 + i ? `${m[2]}77` : C.line}`,
                background: st >= 5 + i ? `${m[2]}0C` : "#fff",
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 12,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: st >= 5 + i ? m[2] : C.ink4, width: 58 }}>{m[0]}</span>
              <span style={{ fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{m[1]}</span>
            </div>
          ))}
        </>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX + 340, top: 402, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三个状态码</div>
          {[
            { c: "200", d: "OK 成功", tone: C.ok },
            { c: "404", d: "Not Found 找不到", tone: C.warn },
            { c: "500", d: "Internal Server Error", tone: C.bad },
          ].map((r, i) => (
            <div
              key={r.c}
              style={{
                position: "absolute",
                left: CX + 340,
                top: 430 + i * 46,
                width: 280,
                height: 38,
                boxSizing: "border-box",
                borderRadius: 6,
                border: `1.5px solid ${r.tone}77`,
                background: `${r.tone}0C`,
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 12,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: r.tone }}>{r.c}</span>
              <span style={{ fontFamily: F.ui, fontSize: 10.5, color: C.ink3 }}>{r.d}</span>
            </div>
          ))}
        </>
      ) : null}

      {st >= 7 ? (
        <Card x={CX + 660} y={430} w={252} h={114} tone={C.addr} hot>
          <div style={{ fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.addr }}>首部 vs 消息体</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10, lineHeight: 1.8, color: C.ink2 }}>
            首部：Content-Type
            <br />
            User-Agent …（元数据）
            <br />
            消息体：真正要传的数据
          </div>
        </Card>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 长短连接与流水线
// --------------------------------------------------------------------------
export const VConn: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="长短连接与流水线" sub="KEEP-ALIVE · PIPELINING" />

      <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        两个维度：TCP 连接复不复用、请求要不要等响应
      </div>

      {[
        { t: "短连接", d: "一次请求一个 TCP", mode: "short" as const, tone: C.warn, at: 1 },
        { t: "长连接", d: "一条 TCP 跑到底", mode: "long" as const, tone: C.data, at: 3 },
        { t: "流水线", d: "不等响应连着发", mode: "pipeline" as const, tone: C.ok, at: 6 },
      ].map((k, i) => {
        const x = CX + i * 300;
        return (
          <React.Fragment key={k.t}>
            <div style={{ position: "absolute", left: x, top: 226, width: 280 }}>
              <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: st >= k.at ? C.ink : C.ink4 }}>{k.t}</div>
              <div style={{ marginTop: 3, fontFamily: F.mono, fontSize: 9.5, color: k.tone }}>{k.d}</div>
            </div>
            <HttpSeq x={x} y={292} h={150} mode={k.mode} tone={k.tone} />
          </React.Fragment>
        );
      })}

      {st >= 4 ? (
        <>
          <Card x={CX} y={470} w={448} h={100} tone={C.warn} hot={st >= 1 && st < 6}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.warn }}>HTTP/1.0</div>
            <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, lineHeight: 1.8, color: C.ink2 }}>
              默认短连接：要长就得写
              <br />
              Connection: keep-alive
            </div>
          </Card>
          <Card x={CX + 464} y={470} w={448} h={100} tone={C.data} hot={st >= 3}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>HTTP/1.1 及之后</div>
            <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10.5, lineHeight: 1.8, color: C.ink2 }}>
              默认长连接：要关就写
              <br />
              Connection: close
            </div>
          </Card>
        </>
      ) : null}

      {st >= 7 ? (
        <Note x={CX} y={592} w={CW} tone={C.warn} title="队头阻塞">
          1.1 的流水线必须按顺序回响应，第一个卡住，后面全得等——这就是队头阻塞，所以实际应用不多。2.0 允许多路复用，才真正解决。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// Cookie 与收口
// --------------------------------------------------------------------------
export const VCookie: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="Cookie：给无状态打的补丁" sub="COOKIE · SUMMARY" />

      {st >= 1 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 196, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.data }}>第一次：服务器把值塞给你</div>
          <div style={{ position: "absolute", left: CX, top: 226, width: 470, border: `1.5px solid ${C.line2}`, borderRadius: 8, boxSizing: "border-box", padding: "12px 14px", background: "#FBFCFE" }}>
            <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ok }}>HTTP/1.1 200 OK</div>
            <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10.5, color: C.data }}>Set-Cookie: sessionId=abc123; Path=/; HttpOnly</div>
          </div>
        </>
      ) : null}

      {st >= 2 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 318, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ctrl }}>之后每次：浏览器自动带上</div>
          <div style={{ position: "absolute", left: CX, top: 348, width: 470, border: `1.5px solid ${C.line2}`, borderRadius: 8, boxSizing: "border-box", padding: "12px 14px", background: "#FBFCFE" }}>
            <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ok }}>GET /dashboard HTTP/1.1</div>
            <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10.5, color: C.ctrl }}>Cookie: sessionId=abc123</div>
          </div>
        </>
      ) : null}

      {st >= 3 ? (
        <Card x={CX + 500} y={226} w={412} h={138} tone={C.ok} hot={st >= 3}>
          <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ok }}>于是服务器就认得你了</div>
          <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, color: C.ink2, lineHeight: 1.7 }}>
            下次请求带着同一个 sessionId，服务器一查表就知道是谁。Cookie 存在浏览器，Session 存在服务器，两个配合才有"登录状态"。
          </div>
        </Card>
      ) : null}

      {st >= 5 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 470, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>应用层收口：两个模型、四个协议</div>
          {[
            { t: "模型", d: "C/S 与 P2P", tone: C.data },
            { t: "DNS", d: "四类服务器 · 递归迭代 · 缓存 TTL", tone: C.ctrl },
            { t: "FTP", d: "控制连接常在 · 数据连接按需", tone: C.addr },
            { t: "邮件", d: "SMTP 推 · POP3 拉 · MIME 扩展", tone: C.ok },
            { t: "HTTP", d: "无状态 · 方法状态码 · 长短连接 · Cookie", tone: C.warn },
          ].map((k, i) => (
            <div
              key={k.t}
              style={{
                position: "absolute",
                left: CX,
                top: 498 + i * 54,
                width: 700,
                height: 44,
                boxSizing: "border-box",
                borderRadius: 7,
                border: `1.5px solid ${st >= 6 + i ? k.tone : C.line}`,
                background: st >= 6 + i ? `${k.tone}0C` : "#fff",
                display: "flex",
                alignItems: "center",
                gap: 14,
                paddingLeft: 14,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: k.tone, width: 56 }}>{k.t}</span>
              <span style={{ fontFamily: F.ui, fontSize: 11.5, color: C.ink2 }}>{k.d}</span>
            </div>
          ))}
        </>
      ) : null}

      {st >= 8 ? (
        <Card x={CX + 760} y={498} w={152} h={228} tone={C.ok} hot>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>五层</div>
          <div style={{ marginTop: 12, fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink, lineHeight: 1.7 }}>
            全部
            <br />
            讲完
          </div>
          <div style={{ marginTop: 14, fontFamily: F.mono, fontSize: 9.5, color: C.ok, lineHeight: 1.8 }}>
            物理
            <br />
            链路
            <br />
            网络
            <br />
            传输
            <br />
            应用
          </div>
        </Card>
      ) : null}
    </>
  );
};
