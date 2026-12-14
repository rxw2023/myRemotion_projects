import React from "react";
import { C, F } from "../shared/ls/tokens";
import { NS } from "./state";
import { Box, Card, Chip, CX, CW, Head, Lines, Note, Tbl } from "../shared/ls/box";

// ==========================================================================
// 视图 7~11：多路复用 / 随机访问 / CSMA-CD / CSMA-CA / 局域网与设备
// ==========================================================================

// --------------------------------------------------------------------------
// 多路复用
// --------------------------------------------------------------------------
const Fdm: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y + i * 18, width: w, height: 10, borderRadius: 3, background: [C.dataBg, C.addrBg, C.ctrlBg][i], border: `1px solid ${[C.data, C.addr, C.ctrl][i]}55` }} />
    ))}
  </>
);

const Tdm: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <>
    {[0, 1, 2].map((r) => (
      <div key={r} style={{ position: "absolute", left: x, top: y + r * 18, display: "flex", gap: 3 }}>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div
            key={k}
            style={{
              width: (w - 15) / 6,
              height: 10,
              borderRadius: 3,
              background: k % 3 === r ? [C.dataBg, C.addrBg, C.ctrlBg][r] : "#F4F7FB",
              border: `1px solid ${k % 3 === r ? [C.data, C.addr, C.ctrl][r] : C.line}55`,
            }}
          />
        ))}
      </div>
    ))}
  </>
);

export const VMux: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="不抢，而是分" sub="MULTIPLEXING" badge={<Chip x={1300} y={160} text="一人发 · 全网听" w={118} />} />

      <div style={{ position: "absolute", left: CX, top: 196, width: CW, height: 78, borderRadius: 8, background: "#F7F9FC", border: `1px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        {["A", "B", "C"].map((n) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: 6, background: "#fff", border: `1.5px solid ${C.line2}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: C.ink2 }}>{n}</div>
          </div>
        ))}
        <div style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>共享介质：一帧出去，所有站都收到，只认目的地址</div>
      </div>

      {[
        { t: "FDM 分频率", at: 3, tone: C.data },
        { t: "TDM 分时间", at: 4, tone: C.addr },
        { t: "WDM 分波长", at: 5, tone: C.ctrl },
      ].map((k, i) => (
        <Card key={k.t} x={CX + i * 306} y={300} w={288} h={124} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ position: "absolute", left: 14, top: 54 }}>
            {i === 0 ? <Fdm x={CX + 14} y={354} w={258} /> : null}
            {i === 1 ? <Tdm x={CX + 306 + 14} y={354} w={258} /> : null}
            {i === 2 ? (
              <>
                {[0, 1, 2].map((r) => (
                  <div key={r} style={{ position: "absolute", left: CX + 612 + 14, top: 354 + r * 16, width: 258, height: 3, background: [C.ctrl, "#C4B5FD", "#A78BFA"][r], borderRadius: 2 }} />
                ))}
              </>
            ) : null}
          </div>
        </Card>
      ))}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 448, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>CDM 分的是码：每站一个码片序列，彼此正交</div>
          <div style={{ position: "absolute", left: CX, top: 474, display: "flex", gap: 8 }}>
            {[
              ["A 发 1", "+1 +1 −1 −1", C.data],
              ["B 发 0", "−1 +1 −1 +1", C.ctrl],
              ["信道相加", "0 +2 −2 0", C.ink3],
              ["A · 码片 = +1", "∴ 比特 1", C.ok],
            ].map((r, i) => (
              <div key={r[0]} style={{ width: 218, height: 86, borderRadius: 8, background: `${r[2]}0C`, border: `1.5px solid ${r[2]}55`, padding: "10px 12px", boxSizing: "border-box", opacity: st >= 6 + i ? 1 : 0.35 }}>
                <div style={{ fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{r[0]}</div>
                <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 11.5, color: r[2], whiteSpace: "nowrap" }}>{r[1]}</div>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {st >= 8 ? (
        <Note x={CX} y={586} w={CW} tone={C.ctrl} title="内积怎么读结果">
          得 +1 是比特 1，得 −1 是比特 0，得 0 说明这个码片不是你的——正交是这套办法成立的前提。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// ALOHA 与 CSMA
// --------------------------------------------------------------------------
export const VRand: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="抢：ALOHA 与 CSMA" sub="RANDOM ACCESS" badge={<Chip x={1310} y={160} text="想发就发 → 先听再发" w={168} />} />

      {[
        { t: "纯 ALOHA", v: "18.4%", d: "想发就发，冲突窗口 2T", at: 2, tone: C.warn },
        { t: "时隙 ALOHA", v: "36.8%", d: "只能在时隙开始发，冲突窗口 T", at: 3, tone: C.ok },
      ].map((k, i) => (
        <Card key={k.t} x={CX + i * 320} y={200} w={300} h={132} tone={k.tone} hot={st >= k.at} dim={st < k.at}>
          <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{k.t}</div>
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 26, fontWeight: 700, color: k.tone }}>{k.v}</div>
          <div style={{ marginTop: 4, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{k.d}</div>
        </Card>
      ))}

      {st >= 4 ? (
        <Note x={CX + 650} y={200} w={262} tone={C.data} title="CSMA 加了一步">
          发之前先听：忙就等，闲就发。可传播需要时间，听到的"闲"可能是过期的。
        </Note>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 360, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三种坚持：空闲那一瞬间怎么反应</div>
          <Tbl
            x={CX}
            y={386}
            w={700}
            cols={[0.24, 0.36, 0.2, 0.2]}
            head={["策略", "信道空闲时", "冲突", "时延"]}
            rows={[
              ["1-坚持", "立刻发", "最多", "最小"],
              ["非坚持", "随机等一会儿再听", "最少", "最大"],
              ["p-坚持", "以 p 发，1−p 推到下个时隙", "中", "中"],
            ]}
            hot={st >= 7 ? 0 : -1}
            fs={12}
            rowH={38}
          />
        </>
      ) : null}

      {st >= 8 ? (
        <Note x={CX + 730} y={386} w={182} tone={C.warn} title="为什么 1-坚持冲突最多">
          大家都等到空闲，一闲全发，必然撞。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// CSMA/CD
// --------------------------------------------------------------------------
export const VCD: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  const flow = ["监听信道", "空闲就发", "边发边听", "冲突就停", "退避重试"];
  return (
    <>
      <Head title="CSMA/CD：边发边听" sub="COLLISION DETECT" badge={<Chip x={1300} y={160} text="有线以太网" w={98} />} />

      {flow.map((t, i) => (
        <React.Fragment key={t}>
          <div
            style={{
              position: "absolute",
              left: CX + i * 178,
              top: 196,
              width: 160,
              height: 56,
              borderRadius: 8,
              background: st >= i + 1 ? `${C.data}0C` : "#fff",
              border: `1.5px solid ${st >= i + 1 ? `${C.data}66` : C.line}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.ui,
              fontSize: 12,
              fontWeight: 600,
              color: st >= i + 1 ? C.ink : C.ink4,
            }}
          >
            {t}
          </div>
          {i < flow.length - 1 ? <div style={{ position: "absolute", left: CX + i * 178 + 162, top: 218, fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>→</div> : null}
        </React.Fragment>
      ))}

      {st >= 3 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 278, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>二进制指数退避</div>
          <div style={{ position: "absolute", left: CX, top: 302, fontFamily: F.mono, fontSize: 12, color: C.warn }}>
            第 k 次重试：从 [0, 2ᵏ − 1] 里随机取一个时隙
          </div>
          <div style={{ position: "absolute", left: CX, top: 330, display: "flex", gap: 6 }}>
            {[0, 1, 3, 7, 15, 31, 1023].map((n, i) => (
              <div key={i} style={{ width: 118, height: 44, borderRadius: 6, background: i === 6 ? C.warnBg : "#F7F9FC", border: `1px solid ${i === 6 ? `${C.warn}66` : C.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>k={[1, 2, 3, 4, 5, 10, "…"][i]}</div>
                <div style={{ fontFamily: F.mono, fontSize: 12, fontWeight: 700, color: i === 6 ? C.warn : C.ink2 }}>[0, {n}]</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: CX, top: 382, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>k 封顶 10（窗口 1023），重试 16 次仍失败就报错</div>
        </>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 424, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>最小帧长的来历</div>
          <Card x={CX} y={448} w={430} h={128} tone={C.ctrl} hot>
            <div style={{ fontFamily: F.mono, fontSize: 13, color: C.ctrl }}>T发 ≥ 2Tp</div>
            <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11.5, color: C.ink2, lineHeight: 1.7 }}>
              最小帧长 = 2Tp × 数据率
              <br />
              经典以太网：2τ=51.2μs，10Mb/s → 64B
            </div>
          </Card>
          <Card x={CX + 450} y={448} w={462} h={128} tone={C.warn} hot={st >= 7}>
            <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>为什么是两倍</div>
            <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.6, color: C.ink2 }}>
              最坏情况：对方在我信号到达前的一瞬间开始发。我的信号过去一个 Tp，碰撞信号回来又一个 Tp，所以至少要 2Tp 才知道撞了。
            </div>
          </Card>
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={600} w={CW} tone={C.bad} title="帧太短的后果">
          帧发完了都还没听到碰撞，发送方会误以为成功，这一帧就悄悄丢了——所以以太网把最小帧定在 64 字节。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// CSMA/CA
// --------------------------------------------------------------------------
export const VCA: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="CSMA/CA：改成避免" sub="COLLISION AVOID" badge={<Chip x={1290} y={160} text="无线 802.11" w={100} />} />

      <Box x={CX} y={192} w={130} h={72} name="A" sub="STA" hot={st >= 2} />
      <Box x={CX + 400} y={192} w={130} h={72} name="AP" sub="接入点" tone={C.warn} hot={st >= 2} />
      <Box x={CX + 700} y={192} w={130} h={72} name="C" sub="STA · 隐藏站" hot={st >= 2} />
      <Lines pts={[[CX + 130, 228, CX + 400, 228]]} color={C.line2} w={2} dash />
      <Lines pts={[[CX + 530, 228, CX + 700, 228]]} color={C.line2} w={2} dash />
      {st >= 2 ? (
        <div style={{ position: "absolute", left: CX + 130, top: 262, width: 400, textAlign: "center", fontFamily: F.mono, fontSize: 10.5, color: C.bad }}>
          A 和 C 互相听不见 → 同时发 → 在 AP 处撞
        </div>
      ) : null}

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 302, display: "flex", alignItems: "center", gap: 6 }}>
          {["听信道", "等 DIFS", "随机退避", "DATA", "等 SIFS", "ACK"].map((t, i) => (
            <React.Fragment key={t}>
              <div
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  background: t === "DATA" ? C.dataBg : t === "ACK" ? C.okBg : "#F7F9FC",
                  border: `1px solid ${t === "DATA" ? `${C.data}55` : t === "ACK" ? `${C.ok}55` : C.line}`,
                  fontFamily: F.mono,
                  fontSize: 11,
                  color: t === "DATA" ? C.data : t === "ACK" ? C.ok : C.ink2,
                }}
              >
                {t}
              </div>
              {i < 5 ? <span style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>→</span> : null}
            </React.Fragment>
          ))}
        </div>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 356, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>RTS / CTS 与两条 NAV</div>
          {[
            { t: "听到 RTS 的站", v: "SIFS + CTS + SIFS + DATA + SIFS + ACK", w: 700, tone: C.ctrl, at: 6 },
            { t: "只听到 CTS 的隐藏站", v: "SIFS + DATA + SIFS + ACK", w: 520, tone: C.warn, at: 8 },
          ].map((r, i) => (
            <React.Fragment key={r.t}>
              <div style={{ position: "absolute", left: CX, top: 384 + i * 62, width: 200, fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{r.t}</div>
              <div
                style={{
                  position: "absolute",
                  left: CX + 210,
                  top: 380 + i * 62,
                  width: r.w,
                  height: 34,
                  borderRadius: 5,
                  background: `${r.tone}14`,
                  border: `1px solid ${r.tone}55`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 10.5,
                  color: r.tone,
                  opacity: st >= r.at ? 1 : 0.3,
                }}
              >
                NAV = {r.v}
              </div>
            </React.Fragment>
          ))}
        </>
      ) : null}

      {st >= 9 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 512, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>帧间间隔：越短优先级越高</div>
          {[
            { t: "SIFS", w: 120, d: "ACK / CTS", tone: C.ok },
            { t: "PIFS", w: 220, d: "PCF", tone: C.warn },
            { t: "DIFS", w: 340, d: "普通数据帧争用", tone: C.bad },
          ].map((r, i) => (
            <React.Fragment key={r.t}>
              <div style={{ position: "absolute", left: CX, top: 540 + i * 42, width: 60, fontFamily: F.mono, fontSize: 11, fontWeight: 700, color: r.tone }}>{r.t}</div>
              <div style={{ position: "absolute", left: CX + 66, top: 544 + i * 42, width: r.w, height: 16, borderRadius: 3, background: `${r.tone}22`, border: `1px solid ${r.tone}66` }} />
              <div style={{ position: "absolute", left: CX + 76 + r.w, top: 546 + i * 42, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{r.d}</div>
            </React.Fragment>
          ))}
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX + 700} y={512} w={212} tone={C.ctrl} title="802.11 的地址">
          地址 1 = 本跳接收方 RA，地址 2 = 本跳发送方 TA，地址 3 看 To/From DS 决定是最终源还是目的。
        </Note>
      ) : null}
    </>
  );
};

// --------------------------------------------------------------------------
// 局域网与设备
// --------------------------------------------------------------------------
const FRAME_SEGS = [
  { t: "前导码", b: "7B", w: 62, tone: C.ink4, bg: "#F2F5FA" },
  { t: "SFD", b: "1B", w: 40, tone: C.ink4, bg: "#F2F5FA" },
  { t: "目的 MAC", b: "6B", w: 92, tone: C.data, bg: C.dataBg },
  { t: "源 MAC", b: "6B", w: 92, tone: C.data, bg: C.dataBg },
  { t: "类型", b: "2B", w: 52, tone: C.ctrl, bg: C.ctrlBg },
  { t: "数据 + 填充", b: "46~1500B", w: 300, tone: C.ink3, bg: "#F6F8FB" },
  { t: "FCS", b: "4B", w: 56, tone: C.warn, bg: C.warnBg },
];

export const VLan: React.FC<{ s: NS }> = ({ s }) => {
  const st = s.step ?? 0;
  return (
    <>
      <Head title="以太网与交换机" sub="ETHERNET · SWITCH" badge={<Chip x={1290} y={160} text="64 ~ 1518 B" w={102} />} />

      <div style={{ position: "absolute", left: CX, top: 196, display: "flex", gap: 3 }}>
        {FRAME_SEGS.map((g) => (
          <div
            key={g.t}
            style={{
              width: g.w,
              height: 64,
              borderRadius: 4,
              background: g.bg,
              border: `1px solid ${g.tone}55`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              opacity: st >= 2 ? 1 : 0.45,
            }}
          >
            <div style={{ fontFamily: F.ui, fontSize: 10.5, fontWeight: 700, color: g.tone, whiteSpace: "nowrap" }}>{g.t}</div>
            <div style={{ fontFamily: F.mono, fontSize: 9, color: C.ink4 }}>{g.b}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: CX, top: 268, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        最小 64 B · 最大 1518 B（都不含前导码与 SFD）
      </div>

      {st >= 4 ? (
        <div style={{ position: "absolute", left: CX, top: 300, display: "flex", gap: 8 }}>
          {[
            ["10BASE5", "粗缆", "总线"],
            ["10BASE2", "细缆", "总线"],
            ["10BASE-T", "双绞线", "星形"],
            ["10BASE-FL", "光纤", "点对点"],
          ].map((r) => (
            <div key={r[0]} style={{ width: 218, height: 64, borderRadius: 7, background: "#fff", border: `1px solid ${C.line}`, padding: "8px 12px", boxSizing: "border-box" }}>
              <div style={{ fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: C.ink }}>{r[0]}</div>
              <div style={{ marginTop: 4, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{r[1]} · {r[2]}</div>
            </div>
          ))}
        </div>
      ) : null}

      {st >= 6 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 392, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>交换机：源 MAC 学端口，目的 MAC 查端口</div>
          <Tbl
            x={CX}
            y={416}
            w={520}
            cols={[0.6, 0.4]}
            head={["MAC 地址", "端口"]}
            rows={[
              ["AA-01", "F0"],
              ["BB-01", "F1"],
              ["CC-01", "F2"],
            ]}
            hot={st >= 7 ? 1 : -1}
            fs={12}
            rowH={34}
          />
          <Note x={CX + 545} y={416} w={367} tone={C.warn} title="查不到怎么办">
            泛洪：除入端口外全发一遍。这是二层泛洪，不是 ARP。
          </Note>
        </>
      ) : null}

      {st >= 8 ? (
        <>
          <div style={{ position: "absolute", left: CX, top: 552, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>三种交换方式</div>
          {[
            ["直通", "看前 6 字节就转", C.ok],
            ["存储转发", "收完整帧 + CRC 校验", C.data],
            ["碎片隔离", "至少收 64 字节", C.warn],
          ].map((r, i) => (
            <div key={r[0]} style={{ position: "absolute", left: CX + i * 306, top: 578, width: 288, height: 70, borderRadius: 8, background: `${r[2]}0C`, border: `1.5px solid ${r[2]}55`, padding: "10px 12px", boxSizing: "border-box" }}>
              <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>{r[0]}</div>
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 10.5, color: r[2] }}>{r[1]}</div>
            </div>
          ))}
        </>
      ) : null}

      {st >= 9 ? (
        <Note x={CX} y={676} w={CW} tone={C.ctrl} title="VLAN 与广域网">
          VLAN 把一个交换机切成几个广播域，广播不串；广域网记两个：HDLC 面向比特，PPP 面向字节、能认证。
        </Note>
      ) : null}
    </>
  );
};
