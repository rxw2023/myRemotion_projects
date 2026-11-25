import React from "react";
import { useCurrentFrame } from "remotion";
import { APP, C, COL, F, STAGE } from "../shared/ls/tokens";
import { Card, Frame, Rail, Tag } from "../shared/ls/ui";
import { CalcRow, ChecklistRow, DeviceBox, Lane, PanelHead, ValueBlock, ViewHead, Wave } from "./parts";

// ==========================================================================
// BusLab · 总线分析仪
//
// 一个假软件，但必须像真的：七个视图是同一个程序的不同 tab，
// 标题栏、左栏设备列表、状态栏从头到尾不变 —— 这正是"录屏"的可信度来源。
// 状态的每一个字段都对应课件里的一个知识点，旁白说到哪儿，界面就变到哪儿。
// ==========================================================================

export type View = "signals" | "topology" | "tx" | "timing" | "metrics" | "checklist";
export type LaneId = "addr" | "data" | "ctrl";

export interface AppState {
  view: View;
  hl?: LaneId[];
  topology?: "single" | "multi" | "layered";
  txPhase?: number;
  timing?: "sync" | "async";
  wait?: boolean;
  burst?: boolean;
  burstPhase?: number;
  calc?: { w: number; freq: number; mult: number; result: string; on: boolean };
  device?: number;
  checklist?: (0 | 1 | 2)[];
  mux?: boolean;
  grade?: number;
  status?: string;
  addrBits?: number;
  dataBits?: number;
  /** 空状态：还没开始采样 */
  empty?: boolean;
  /** 应用内的提示卡（diegetic 的"结论"） */
  toast?: { title: string; chips: string[] };
}

const TABS = ["信号线", "拓扑", "事务", "定时", "指标", "清单"];

const VIEW_TITLE: Record<View, { title: string; sub: string }> = {
  signals: { title: "系统总线 · 三组信号线", sub: "SYS-BUS / A[31:0] D[31:0] C[15:0]" },
  topology: { title: "总线拓扑", sub: "TOPOLOGY · BUS MASTER / SLAVE MAP" },
  tx: { title: "总线事务", sub: "TRANSACTION #0117 · READ · 32-BIT" },
  timing: { title: "总线定时", sub: "TIMING · SYNC CLOCK vs REQ/ACK" },
  metrics: { title: "总线指标", sub: "METRICS · BANDWIDTH / BURST" },
  checklist: { title: "本章自检", sub: "CHECKLIST · 4 TRAPS" },
};

const tabIndex = (v: View) => TABS.findIndex((_, i) => Object.keys(VIEW_TITLE)[i] === v);

// ==========================================================================
// 左栏：设备
// ==========================================================================
const DEVICES = [
  { name: "CPU", sub: "Master · 3.6GHz", rate: 0.86 },
  { name: "主存", sub: "Slave · DDR5", rate: 0.72 },
  { name: "显卡", sub: "Slave · PCIe 4.0", rate: 0.34 },
  { name: "NVMe", sub: "Slave · PCIe 4.0", rate: 0.21 },
  { name: "USB 控制器", sub: "Slave · PCH", rate: 0.08 },
];

const DeviceList: React.FC<{ hot?: number; dim?: boolean }> = ({ hot = -1, dim }) => (
  <div style={{ position: "absolute", left: COL.list.x, top: APP.top + APP.bar, width: COL.list.w, height: STAGE.h + STAGE.y - (APP.top + APP.bar), borderRight: `1px solid ${C.line}`, background: "#FCFDFF" }}>
    <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>设备</div>
    <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10.5, color: C.ink4, letterSpacing: 0.3 }}>BUS MASTER / SLAVE MAP</div>
    {DEVICES.map((d, i) => {
      const on = i === hot;
      return (
        <div
          key={d.name}
          style={{
            position: "absolute",
            left: 14,
            top: 66 + i * 74,
            width: COL.list.w - 28,
            height: 62,
            borderRadius: 8,
            background: on ? C.rowHi : "transparent",
            border: `1px solid ${on ? "#D6E1FF" : "transparent"}`,
            padding: "9px 12px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: 4, background: on ? C.data : C.line2 }} />
            <div style={{ fontFamily: F.ui, fontSize: 13.5, fontWeight: on ? 700 : 500, color: on ? C.ink : C.ink2 }}>{d.name}</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{i === 0 ? "M" : "S"}</div>
          </div>
          <div style={{ marginTop: 3, marginLeft: 15, fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.2 }}>{d.sub}</div>
          <div style={{ marginTop: 6, marginLeft: 15, height: 4, background: C.line, borderRadius: 2, width: 190 }}>
            <div style={{ width: `${d.rate * 100}%`, height: 4, background: on ? C.data : C.line2, borderRadius: 2 }} />
          </div>
        </div>
      );
    })}
    {dim ? <div style={{ position: "absolute", inset: 0, background: "rgba(252,253,255,0.6)" }} /> : null}
  </div>
);

// ==========================================================================
// 空状态：Cold open 的舞台
// 一台还没连上设备的分析仪，中间一个问号 —— 这一期要回答的就是它。
// ==========================================================================
export const EMPTY = { cx: 952, cy: 568, btn: { x: 862, y: 528, w: 180, h: 46 } };

const EmptyState: React.FC<{ f: number }> = ({ f }) => {
  const pulse = Math.floor(f / 8) % 2 === 0;
  return (
    <>
      <div style={{ position: "absolute", left: STAGE.x + 24, top: STAGE.y + 16, fontFamily: F.ui, fontSize: 19, fontWeight: 700, color: C.ink }}>总线分析仪</div>
      <div style={{ position: "absolute", left: STAGE.x + 150, top: STAGE.y + 22, fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>IDLE · 0 DEVICE</div>

      <div style={{ position: "absolute", left: EMPTY.cx - 300, top: 404, width: 600, textAlign: "center", fontFamily: F.ui, fontSize: 24, fontWeight: 700, color: C.ink }}>等待总线活动</div>
      <div style={{ position: "absolute", left: EMPTY.cx - 300, top: 440, width: 600, textAlign: "center", fontFamily: F.ui, fontSize: 13, color: C.ink4 }}>
        未检测到连接 · 按下面开始一次采样
      </div>

      <div
        style={{
          position: "absolute",
          left: EMPTY.btn.x,
          top: EMPTY.btn.y,
          width: EMPTY.btn.w,
          height: EMPTY.btn.h,
          borderRadius: 9,
          background: C.data,
          boxShadow: pulse ? "0 6px 20px rgba(47,107,255,0.34)" : "0 3px 10px rgba(47,107,255,0.22)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontFamily: F.ui,
          fontSize: 14.5,
          fontWeight: 700,
          color: "#fff",
        }}
      >
        开始采样
        <span style={{ fontFamily: F.mono, fontSize: 11, opacity: 0.75 }}>⌘K</span>
      </div>

      {/* 虚线骨架：CPU（问号）主存 */}
      {[EMPTY.cx - 194, EMPTY.cx + 74].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x, top: 648, width: 120, height: 96, border: `1.5px dashed ${C.line2}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 12, color: C.ink4 }}>
          {i === 0 ? "CPU" : "主存"}
        </div>
      ))}
      <div style={{ position: "absolute", left: EMPTY.cx - 74, top: 690, width: 148, height: 2, background: `repeating-linear-gradient(90deg, ${C.line2} 0 6px, transparent 6px 12px)` }} />
      <div style={{ position: "absolute", left: EMPTY.cx - 26, top: 620, width: 52, height: 52, borderRadius: 26, border: `1.5px dashed ${C.line2}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 22, color: pulse ? C.data : C.ink4 }}>
        ?
      </div>
    </>
  );
};

// ==========================================================================
// 视图 1：三条线
// ==========================================================================
const SignalsView: React.FC<{ s: AppState; f: number }> = ({ s, f }) => {
  const hl = s.hl ?? [];
  const on = (k: LaneId) => hl.indexOf(k) >= 0;
  const lanes: { k: LaneId; y: number; label: string; sub: string; bits: string; color: string; bg: string; dir: "r" | "lr"; packets: string[] }[] = [
    { k: "data", y: 520, label: "数据总线  DATA", sub: "D[31:0]", bits: `${s.dataBits ?? 32} 根`, color: C.data, bg: C.dataBg, dir: "lr", packets: ["0x3F", "0xA1", "0x7C"] },
    { k: "addr", y: 350, label: "地址总线  ADDR", sub: "A[31:0]", bits: `${s.addrBits ?? 32} 根`, color: C.addr, bg: C.addrBg, dir: "r", packets: ["0x00A4", "0x00B8", "0x00CC"] },
    { k: "ctrl", y: 690, label: "控制总线  CTRL", sub: "RD / WR / INT / CLK / RST", bits: "16 根", color: C.ctrl, bg: C.ctrlBg, dir: "lr", packets: ["RD", "WR", "INT"] },
  ];
  const order = [lanes[1], lanes[0], lanes[2]];
  return (
    <>
      <ViewHead title={VIEW_TITLE.signals.title} sub={VIEW_TITLE.signals.sub} />
      <DeviceBox x={486} y={296} w={150} h={434} name="CPU" sub="MASTER" port="r" hot />
      <DeviceBox x={1264} y={296} w={150} h={434} name="主存" sub="SLAVE · DDR5" port="l" />
      {order.map((l) => (
        <React.Fragment key={l.k}>
          <div style={{ position: "absolute", left: 650, top: l.y - 50, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: on(l.k) ? l.color : C.ink3, letterSpacing: 0.3 }}>{l.label}</span>
            <span style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{l.sub}</span>
            <Tag tone={l.k === "addr" ? "addr" : l.k === "data" ? "data" : "ctrl"}>{l.bits}</Tag>
          </div>
          <Lane
            y={l.y}
            x0={650}
            x1={1254}
            color={l.color}
            bg={l.bg}
            label={l.label}
            sub={l.sub}
            bits={l.bits}
            active={on(l.k)}
            dim={hl.length > 0 && !on(l.k)}
            f={f}
            dir={l.dir}
            packets={l.packets}
            speed={6}
          />
        </React.Fragment>
      ))}
      {/* 复用提示 */}
      {s.mux ? (
        <div style={{ position: "absolute", left: 650, top: 758, width: 604, padding: "9px 12px", border: `1.5px dashed ${C.warn}`, borderRadius: 8, background: C.warnBg, display: "flex", gap: 10, alignItems: "center" }}>
          <Tag tone="warn">A/D MUX</Tag>
          <span style={{ fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>地址与数据复用同一组线：省线，但同一时刻只能走一样</span>
        </div>
      ) : null}
    </>
  );
};

// ==========================================================================
// 视图 2：拓扑
// ==========================================================================
const TopologyView: React.FC<{ s: AppState; f: number }> = ({ s, f }) => {
  const t = s.topology ?? "single";
  const busLine = (x1: number, y: number, label: string, color: string = C.data, thick = 9) => (
    <>
      <div style={{ position: "absolute", left: x1, top: y, width: 1360 - x1, height: thick, background: color, borderRadius: 3, opacity: 0.85 }} />
      <div style={{ position: "absolute", left: x1 + 8, top: y - 22, fontFamily: F.mono, fontSize: 10.5, color, letterSpacing: 0.6 }}>{label}</div>
    </>
  );
  const stub = (x: number, y0: number, y1: number, color: string = C.line2) => (
    <div style={{ position: "absolute", left: x - 1, top: Math.min(y0, y1), width: 2.5, height: Math.abs(y1 - y0), background: color }} />
  );

  return (
    <>
      <ViewHead title={VIEW_TITLE.topology.title} sub={VIEW_TITLE.topology.sub} />
      {t === "single" ? (
        <>
          {busLine(560, 470, "SYSTEM BUS")}
          <DeviceBox x={520} y={286} w={150} h={104} name="CPU" sub="MASTER" port="b" hot={s.device === 0} />
          {stub(595, 390, 470)}
          <DeviceBox x={740} y={560} w={150} h={104} name="主存" sub="SLAVE" port="t" hot={s.device === 1} />
          {stub(815, 479, 560, s.device === 1 ? C.data : C.line2)}
          <DeviceBox x={960} y={560} w={150} h={104} name="显卡" sub="SLAVE · PCIe" port="t" hot={s.device === 2} />
          {stub(1035, 479, 560, C.line2)}
          <DeviceBox x={1180} y={560} w={150} h={104} name="芯片组" sub="I/O HUB" port="t" hot={s.device === 3} />
          {stub(1255, 479, 560, C.line2)}
          {/* 排队：显卡被挡住 */}
          {s.device === 2 ? (
            <div style={{ position: "absolute", left: 940, top: 690, display: "flex", gap: 6, alignItems: "center" }}>
              <Tag tone="warn">WAIT</Tag>
              <span style={{ fontFamily: F.mono, fontSize: 11, color: C.warn }}>总线被 CPU 占用，请求排队</span>
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 560, top: 724, fontFamily: F.ui, fontSize: 12, color: C.ink4 }}>
            同一时刻只有一对主从设备能通话 · 带宽被所有设备分掉
          </div>
        </>
      ) : null}

      {t === "multi" ? (
        <>
          {busLine(560, 372, "CPU–主存总线 · 高速", C.data, 10)}
          {busLine(560, 660, "I/O 总线 · 低速", C.ctrl, 9)}
          <DeviceBox x={486} y={252} w={140} h={96} name="CPU" sub="MASTER" port="b" hot />
          {stub(556, 348, 372)}
          <DeviceBox x={700} y={252} w={140} h={96} name="主存" sub="SLAVE" port="b" />
          {stub(770, 348, 372)}
          {/* 桥接器 */}
          <div style={{ position: "absolute", left: 1090, top: 452, width: 150, height: 96, borderRadius: 10, background: "#fff", border: `1.5px solid ${C.warn}`, boxShadow: "0 4px 14px rgba(232,147,12,0.14)" }}>
            <div style={{ position: "absolute", left: 12, top: 12, fontFamily: F.ui, fontSize: 14, fontWeight: 700, color: C.ink }}>桥接器</div>
            <div style={{ position: "absolute", left: 12, top: 34, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>BRIDGE / 北桥</div>
            <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, fontFamily: F.ui, fontSize: 10.5, color: C.warn }}>缓冲 + 转换</div>
          </div>
          {stub(1165, 382, 452, C.warn)}
          {stub(1165, 548, 660, C.warn)}
          <DeviceBox x={540} y={726} w={150} h={96} name="显卡" sub="PCIe" port="t" />
          {stub(615, 669, 726)}
          <DeviceBox x={730} y={726} w={150} h={96} name="USB" sub="外设" port="t" />
          {stub(805, 669, 726)}
          <DeviceBox x={920} y={726} w={150} h={96} name="硬盘" sub="SATA" port="t" />
          {stub(995, 669, 726, C.line2)}
          <div style={{ position: "absolute", left: 560, top: 300, fontFamily: F.ui, fontSize: 12, color: C.ink4 }}>快慢分开走，主总线只伺候 CPU 和内存</div>
        </>
      ) : null}

      {t === "layered" ? (
        <>
          <DeviceBox x={486} y={252} w={150} h={104} name="CPU" sub="CORE + IMC" port="b" hot />
          {/* 内存直连 */}
          <div style={{ position: "absolute", left: 500, top: 390, width: 118, height: 7, background: C.data, borderRadius: 3 }} />
          <div style={{ position: "absolute", left: 500, top: 366, fontFamily: F.mono, fontSize: 10, color: C.data }}>DDR5 · 直连</div>
          <DeviceBox x={450} y={420} w={220} h={96} name="内存通道" sub="DIMM A1 / B1" port="t" />
          {/* PCIe 直连 */}
          <div style={{ position: "absolute", left: 640, top: 286, width: 210, height: 7, background: C.data, borderRadius: 3 }} />
          <div style={{ position: "absolute", left: 660, top: 262, fontFamily: F.mono, fontSize: 10, color: C.data }}>PCIe 4.0 ×16</div>
          <DeviceBox x={856} y={240} w={170} h={96} name="显卡" sub="PCIe 直连" port="l" hot />
          {/* DMI 到 PCH */}
          <div style={{ position: "absolute", left: 636, top: 340, width: 8, height: 200, background: C.warn }} />
          <div style={{ position: "absolute", left: 650, top: 430, fontFamily: F.mono, fontSize: 10, color: C.warn }}>DMI</div>
          <div style={{ position: "absolute", left: 560, top: 546, width: 520, height: 92, borderRadius: 10, background: "#fff", border: `1.5px solid ${C.line2}` }}>
            <div style={{ position: "absolute", left: 14, top: 12, fontFamily: F.ui, fontSize: 14, fontWeight: 700 }}>芯片组 PCH</div>
            <div style={{ position: "absolute", left: 14, top: 34, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>PLATFORM CONTROLLER HUB</div>
            <div style={{ position: "absolute", right: 14, top: 30, display: "flex", gap: 6 }}>
              <Tag>USB</Tag>
              <Tag>SATA</Tag>
              <Tag>网卡</Tag>
              <Tag>音频</Tag>
            </div>
          </div>
          <DeviceBox x={1040} y={430} w={160} h={92} name="NVMe SSD" sub="PCIe / PCH" port="l" />
          <div style={{ position: "absolute", left: 496, top: 690, fontFamily: F.ui, fontSize: 12, color: C.ink4 }}>越快的东西离 CPU 越近，中间过的桥越少</div>
        </>
      ) : null}
      <div style={{ position: "absolute", left: 1330, top: 170, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>MODE {t.toUpperCase()}</div>
      <div style={{ position: "absolute", left: 1204, top: 170, display: "flex", gap: 4 }}>{["single", "multi", "layered"].map((k) => <Tag key={k} tone={t === k ? "ink" : "mute"}>{k === "single" ? "单" : k === "multi" ? "多" : "分层"}</Tag>)}</div>
      <span style={{ display: "none" }}>{f}</span>
    </>
  );
};

// ==========================================================================
// 视图 3：总线事务（时序图）
// ==========================================================================
const TX_SLOTS = [
  { name: "T1", phase: "申请", note: "REQ / 仲裁" },
  { name: "T2", phase: "寻址", note: "ADDR 有效" },
  { name: "T3", phase: "传输", note: "RD + DATA" },
  { name: "T4", phase: "结束", note: "释放总线" },
];

const TxView: React.FC<{ s: AppState; f: number }> = ({ s, f }) => {
  const p = s.txPhase ?? -1;
  const x0 = 690;
  const sw = 168;
  const slotW = sw;
  const rowY = { clk: 300, addr: 386, ctrl: 470, data: 554 };
  return (
    <>
      <ViewHead title={VIEW_TITLE.tx.title} sub={VIEW_TITLE.tx.sub} badge={<Tag tone="data">READ</Tag>} />

      {/* 阶段头 */}
      {TX_SLOTS.map((t, i) => {
        const x = x0 + i * slotW;
        const on = p === i;
        return (
          <div key={t.name} style={{ position: "absolute", left: x, top: 216, width: slotW - 4, height: 34 }}>
            <div
              style={{
                width: "100%",
                height: 34,
                borderRadius: 6,
                background: on ? C.ink : "#F4F7FB",
                color: on ? "#fff" : C.ink3,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontFamily: F.ui,
                fontSize: 12.5,
                fontWeight: on ? 700 : 500,
              }}
            >
              <span style={{ fontFamily: F.mono, fontSize: 10.5, opacity: 0.7 }}>{t.name}</span>
              {t.phase}
            </div>
            <div style={{ marginTop: 4, textAlign: "center", fontFamily: F.mono, fontSize: 10, color: on ? C.ink2 : C.ink4 }}>{t.note}</div>
          </div>
        );
      })}

      {/* 网格 */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: "absolute", left: x0 + i * slotW, top: 286, width: 1, height: 330, background: C.line, opacity: i === 4 ? 0.4 : 1 }} />
      ))}
      {p >= 0 ? (
        <div style={{ position: "absolute", left: x0 + p * slotW, top: 286, width: slotW, height: 330, background: `${C.data}0D`, borderLeft: `1.5px solid ${C.data}`, borderRight: `1.5px solid ${C.data}` }} />
      ) : null}

      {/* CLK */}
      <div style={{ position: "absolute", left: 496, top: rowY.clk - 12, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ink2 }}>时钟 CLK</div>
      <div style={{ position: "absolute", left: 496, top: rowY.clk + 8, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>100 MHz</div>
      <Wave x={x0} y={rowY.clk} w={slotW * 4} h={34} seq={[0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]} color={C.ink3} f={f} active />

      {/* ADDR */}
      <div style={{ position: "absolute", left: 496, top: rowY.addr - 6, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.addr }}>地址 A[31:0]</div>
      <div style={{ position: "absolute", left: 496, top: rowY.addr + 14, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>单向 · 主设备发</div>
      <ValueBlock x={x0 + slotW} y={rowY.addr - 2} w={slotW * 3 - 10} h={30} text="0x00A4" color={C.addr} dim={p < 1} />

      {/* CTRL */}
      <div style={{ position: "absolute", left: 496, top: rowY.ctrl - 12, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.ctrl }}>控制 RD</div>
      <div style={{ position: "absolute", left: 496, top: rowY.ctrl + 8, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>高电平有效</div>
      <Wave x={x0} y={rowY.ctrl} w={slotW * 4} h={30} seq={[0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0]} color={C.ctrl} f={f} active={p >= 2} />

      {/* DATA */}
      <div style={{ position: "absolute", left: 496, top: rowY.data - 6, fontFamily: F.ui, fontSize: 12, fontWeight: 700, color: C.data }}>数据 D[31:0]</div>
      <div style={{ position: "absolute", left: 496, top: rowY.data + 14, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>双向</div>
      <ValueBlock x={x0 + slotW * 2} y={rowY.data - 2} w={slotW - 10} h={30} text="0x3F" color={C.data} dim={p < 2} />

      {/* 周期括号 */}
      <div style={{ position: "absolute", left: x0, top: 640, width: slotW * 4, height: 22, borderBottom: `2px solid ${C.ink3}`, borderLeft: `2px solid ${C.ink3}`, borderRight: `2px solid ${C.ink3}`, borderTop: "none" }} />
      <div style={{ position: "absolute", left: x0, top: 668, width: slotW * 4, textAlign: "center", fontFamily: F.ui, fontSize: 12.5, color: C.ink2 }}>
        一个<b>总线周期</b> = 4 个时钟周期（事务在时间上的体现）
      </div>

      {/* 主从标注 */}
      <div style={{ position: "absolute", left: 496, top: 730, display: "flex", gap: 8, alignItems: "center" }}>
        <Tag tone="data">MASTER</Tag>
        <span style={{ fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>CPU 发起 →</span>
        <Tag tone="mute">SLAVE</Tag>
        <span style={{ fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>主存响应</span>
      </div>
    </>
  );
};

// ==========================================================================
// 视图 4：定时（同步 vs 异步）
// ==========================================================================
const TimingView: React.FC<{ s: AppState; f: number }> = ({ s, f }) => {
  const sync = (s.timing ?? "sync") === "sync";
  const wait = !!s.wait;
  const leftX = 496;
  const rightX = 960;
  const w = 440;
  const slots = wait ? 5 : 4;
  const sw = (w - 10) / slots;
  const live = (k: "sync" | "async") => ((s.timing ?? "sync") === k ? 1 : 0.4);

  const cardHead = (x: number, title: string, sub: string, tone: string, on: boolean) => (
    <Card x={x} y={226} w={w + 24} h={390} style={{ opacity: on ? 1 : 0.45, border: `1.5px solid ${on ? tone : C.line}` }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{title}</div>
      <div style={{ position: "absolute", left: 18, top: 36, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>{sub}</div>
    </Card>
  );

  return (
    <>
      <ViewHead title={VIEW_TITLE.timing.title} sub={VIEW_TITLE.timing.sub} badge={<Tag tone={sync ? "data" : "ctrl"}>{sync ? "SYNC" : "ASYNC"}</Tag>} />

      {/* ---------- 同步 ---------- */}
      {cardHead(leftX, "同步定时 · SYNC", "SHARED CLOCK · FIXED SLOTS", C.data, sync)}
      <div style={{ position: "absolute", left: leftX, top: 226, width: w + 24, height: 390, opacity: live("sync"), pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 18, top: 54, fontFamily: F.mono, fontSize: 10, color: C.data }}>CLK</div>
        <Wave x={18} y={60} w={w - 12} h={34} seq={Array.from({ length: slots * 2 }, (_, i) => (i % 2 === 0 ? 0 : 1)) as (0 | 1)[]} color={C.data} f={f} active />
        {Array.from({ length: slots }).map((_, i) => {
          const isWait = wait && i === 3;
          const x = 18 + i * sw;
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x + 2, top: 108, width: sw - 4, textAlign: "center", fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{`T${i + 1}`}</div>
              <div
                style={{
                  position: "absolute",
                  left: x + 2,
                  top: 124,
                  width: sw - 4,
                  height: 54,
                  borderRadius: 5,
                  background: isWait ? C.warnBg : C.dataBg,
                  border: `1.5px ${isWait ? "dashed" : "solid"} ${isWait ? C.warn : "#CFDDFF"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 11,
                  color: isWait ? C.warn : C.data,
                }}
              >
                {isWait ? "WAIT" : ["REQ", "ADDR", "DATA", "END"][i] ?? "—"}
              </div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 18, top: 196, width: w - 20, fontFamily: F.ui, fontSize: 12.5, color: C.ink2, lineHeight: 1.7 }}>
          一拍一个节拍，所有设备共用中央时钟；
          <br />
          慢设备只能插<b style={{ color: wait ? C.warn : C.ink2 }}>等待周期</b>，整条总线一起变慢。
        </div>
        <div style={{ position: "absolute", left: 18, top: 254, right: 18, padding: "9px 12px", background: "#F7F9FC", borderRadius: 8, fontFamily: F.mono, fontSize: 11.5, color: C.ink2, lineHeight: 1.75 }}>
          总线周期 = {wait ? "5T" : "4T"} · 适合短总线、速度相近
        </div>
        {wait ? (
          <div style={{ position: "absolute", left: 18, top: 320, right: 18, padding: "9px 12px", background: C.warnBg, border: `1px solid ${C.warn}`, borderRadius: 8, fontFamily: F.ui, fontSize: 11.5, color: "#8A5A06", lineHeight: 1.6 }}>
            插 1 个等待周期，效率从 4/5 掉到 80%
          </div>
        ) : null}
      </div>

      {/* ---------- 异步 ---------- */}
      {cardHead(rightX + 8, "异步定时 · ASYNC", "REQ / ACK HANDSHAKE", C.ctrl, !sync)}
      <div style={{ position: "absolute", left: rightX + 8, top: 226, width: w + 24, height: 390, opacity: live("async"), pointerEvents: "none" }}>
        <svg width={w - 12} height={168} style={{ position: "absolute", left: 18, top: 56 }}>
          <polyline points={`0,52 64,52 64,10 176,10 176,52 286,52 286,10 420,10`} fill="none" stroke={C.ctrl} strokeWidth={2} />
          <polyline points={`0,108 120,108 120,66 214,66 214,108 420,108`} fill="none" stroke={C.data} strokeWidth={2} />
          <text x={2} y={44} fontFamily={F.mono} fontSize={10} fill={C.ctrl}>REQ</text>
          <text x={2} y={100} fontFamily={F.mono} fontSize={10} fill={C.data}>ACK</text>
          {[[64, 10], [120, 66], [176, 10], [214, 66]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3.4} fill="#fff" stroke={i % 2 === 0 ? C.ctrl : C.data} strokeWidth={1.8} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 18, top: 234, width: w - 20, fontFamily: F.ui, fontSize: 12.5, color: C.ink2, lineHeight: 1.7 }}>
          没有统一时钟，靠请求—回答推进；
          <br />
          快慢自由，代价是每次多两组信号。
        </div>
        <div style={{ position: "absolute", left: 18, top: 292, right: 18, padding: "9px 12px", background: "#F7F9FC", borderRadius: 8, fontFamily: F.mono, fontSize: 11.5, color: C.ink2, lineHeight: 1.75 }}>
          撤销方式：不互锁 / 半互锁 / 全互锁
        </div>
        <div style={{ position: "absolute", left: 18, top: 348, right: 18, fontFamily: F.ui, fontSize: 11.5, color: "#4B2FA8" }}>
          全互锁最可靠，也最慢。
        </div>
      </div>

      {/* ---------- 开关 ---------- */}
      <div style={{ position: "absolute", left: leftX, top: 690, width: 200, height: 34, borderRadius: 17, background: "#E9EFF7", display: "flex", padding: 3, boxSizing: "border-box", border: `1.5px solid ${C.line2}` }}>
        {["sync", "async"].map((k) => (
          <div
            key={k}
            style={{
              flex: 1,
              borderRadius: 14,
              background: (s.timing ?? "sync") === k ? "#fff" : "transparent",
              boxShadow: (s.timing ?? "sync") === k ? "0 1px 3px rgba(24,39,61,0.16)" : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 11,
              color: (s.timing ?? "sync") === k ? C.ink : C.ink4,
            }}
          >
            {k === "sync" ? "SYNC" : "ASYNC"}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: leftX + 216, top: 698, fontFamily: F.ui, fontSize: 11.5, color: C.ink4 }}>定时方式 · 拨一下，全片的时序语言都换掉</div>
    </>
  );
};

// ==========================================================================
// 视图 5：指标
// ==========================================================================
const MetricsView: React.FC<{ s: AppState; f: number }> = ({ s, f }) => {
  const burst = !!s.burst;
  const bp = s.burstPhase ?? 0;
  const calc = s.calc ?? { w: 32, freq: 200, mult: 1, result: "800 MB/s", on: false };
  const x0 = 496;
  const blocks = 8;
  const bw = 74;
  return (
    <>
      <ViewHead title={VIEW_TITLE.metrics.title} sub={VIEW_TITLE.metrics.sub} badge={burst ? <Tag tone="ok">BURST ×8</Tag> : <Tag>NORMAL</Tag>} />

      {/* 传输条：普通 vs 突发 */}
      <PanelHead x={x0} y={206} w={900} title={burst ? "突发传输 · 一次寻址，多次传输" : "普通传输 · 每个字都要重报地址"} />

      {/* 普通：地址+数据成对 */}
      {!burst
        ? Array.from({ length: 4 }).map((_, i) => (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x0 + i * 210, top: 250, width: 84, height: 34, borderRadius: 4, background: C.addrBg, border: `1.5px solid ${C.addr}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 11, color: C.addr }}>
                A{`[0x${(0xa4 + i * 4).toString(16).toUpperCase()}]`}
              </div>
              <div style={{ position: "absolute", left: x0 + i * 210 + 92, top: 250, width: 74, height: 34, borderRadius: 4, background: C.dataBg, border: `1.5px solid ${C.data}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 11, color: C.data }}>
                D{`[${i}]`}
              </div>
            </React.Fragment>
          ))
        : (
          <>
            <div style={{ position: "absolute", left: x0, top: 250, width: 96, height: 34, borderRadius: 4, background: C.addr, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 11, color: "#fff" }}>
              A[0x00A4]
            </div>
            {Array.from({ length: blocks }).map((_, i) => {
              const lit = i <= bp;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x0 + 104 + i * (bw + 4),
                    top: 250,
                    width: bw,
                    height: 34,
                    borderRadius: 4,
                    background: lit ? C.data : "#EDF1F8",
                    border: `1.5px solid ${lit ? C.data : C.line2}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: 11,
                    color: lit ? "#fff" : C.ink4,
                  }}
                >
                  {`D${i}`}
                </div>
              );
            })}
            <div style={{ position: "absolute", left: x0, top: 300, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
              ADDR ×1 · DATA ×8 地址自动 +4，无二次寻址
            </div>
            <div style={{ position: "absolute", left: x0 + 104 + blocks * (bw + 4) - 6, top: 250, fontFamily: F.mono, fontSize: 11, color: C.ok }}>
              ↺ +4
            </div>
          </>
        )}

      {/* 公式 */}
      <Card x={x0} y={356} w={452} h={96} style={{ background: "#F8FAFD", border: `1.5px solid ${C.line}` }}>
        <div style={{ position: "absolute", left: 16, top: 12, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.ink4 }}>带宽公式</div>
        <div style={{ position: "absolute", left: 16, top: 40, fontFamily: F.mono, fontSize: 17, color: C.ink, letterSpacing: 0.5 }}>
          带宽 = 宽度(bit) × 工作频率(Hz) ÷ 8
        </div>
      </Card>

      {/* 计算 */}
      <Card x={x0} y={472} w={452} h={330}>
        <div style={{ position: "absolute", left: 16, top: 12, fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>计算器</div>
        <div style={{ position: "absolute", left: 16, top: 34, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>METRICS / BANDWIDTH</div>
        <CalcRow x={16} y={66} w={420} label="总线宽度" value={`${calc.w} bit`} hot />
        <CalcRow x={16} y={106} w={420} label="工作频率" value={`${calc.freq} MHz`} hot={calc.mult > 1} unit={calc.mult > 1 ? `= 100 × ${calc.mult}` : "= 时钟"} />
        <CalcRow x={16} y={146} w={420} label="每周期传输" value={`${calc.mult} 次`} />
        <div style={{ position: "absolute", left: 16, top: 202, right: 16, height: 2, background: C.line }} />
        <div style={{ position: "absolute", left: 16, top: 220, fontFamily: F.mono, fontSize: 12.5, color: C.ink3 }}>
          {calc.w} / 8 × {calc.freq}×10⁶ =
        </div>
        <div style={{ position: "absolute", left: 16, top: 246, fontFamily: F.mono, fontSize: 34, fontWeight: 700, color: calc.on ? C.ok : C.ink4, letterSpacing: 0.5 }}>
          {calc.result}
        </div>
        {calc.on ? <div style={{ position: "absolute", right: 18, top: 250, display: "flex", alignItems: "center", gap: 6 }}><Tag tone="ok">✓ 已换算为字节</Tag></div> : null}
      </Card>

      {/* 提醒 */}
      <Card x={x0 + 472} y={472} w={428} h={330} style={{ background: "#FFFDF8", border: `1.5px solid ${C.warn}30` }}>
        <div style={{ position: "absolute", left: 16, top: 14, fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>别混：提高的是什么</div>
        <div style={{ position: "absolute", left: 16, top: 46, width: 396 }}>
          {[
            { t: "加宽 / 提频 / 突发", v: "传输率 ↑", ok: true },
            { t: "地址数据复用", v: "省线，不加率", ok: false },
            { t: "分离式事务", v: "利用率 ↑", ok: false },
          ].map((r, i) => (
            <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 10, height: 56, borderBottom: i < 2 ? `1px solid ${C.line}` : "none" }}>
              <div style={{ width: 8, height: 8, background: r.ok ? C.ok : C.ink4 }} />
              <div style={{ fontFamily: F.ui, fontSize: 13, color: C.ink2, width: 160 }}>{r.t}</div>
              <div style={{ fontFamily: F.mono, fontSize: 12, color: r.ok ? C.ok : C.ink3 }}>{r.v}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 16, bottom: 14, right: 16, fontFamily: F.ui, fontSize: 11.5, color: C.ink4, lineHeight: 1.6 }}>
          传输率 = 单位时间搬多少；利用率 = 总线有多少时间在干活。
        </div>
      </Card>
      <span style={{ display: "none" }}>{f}</span>
    </>
  );
};

// ==========================================================================
// 视图 6：自检
// ==========================================================================
const CHECK = [
  { title: "串行还是并行", body: "现代高速外部总线几乎都是串行：PCIe / USB / SATA / HDMI。并行只留在短距离（内存）。" },
  { title: "地址线定容量", body: "n 根地址线 → 2ⁿ 个编址单元。20 根 = 1M，32 根 = 4G。" },
  { title: "带宽公式", body: "宽度(bit) × 工作频率 ÷ 8。DDR 每周期传 2 次，工作频率 = 2 × 时钟。" },
  { title: "事务与周期", body: "事务是一次数据交换的过程，周期是这段时间；一个周期含几个时钟周期。" },
];

const ChecklistView: React.FC<{ s: AppState }> = ({ s }) => {
  const st = s.checklist ?? [0, 0, 0, 0];
  return (
    <>
      <ViewHead title={VIEW_TITLE.checklist.title} sub={VIEW_TITLE.checklist.sub} />
      {CHECK.map((c, i) => (
        <ChecklistRow key={c.title} x={496} y={236 + i * 82} w={880} title={`${i + 1}. ${c.title}`} body={c.body} state={st[i] === 1 ? "on" : st[i] === 2 ? "warn" : "idle"} />
      ))}
      <div style={{ position: "absolute", left: 496, top: 660, width: 880, height: 68, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", background: "#F7F9FC", borderRadius: 10, border: `1.5px solid ${C.line}` }}>
        <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>三连问</div>
        <div style={{ display: "flex", gap: 8 }}>
          {["多宽", "多快", "谁先上"].map((k) => (
            <Tag key={k} tone="ink">{k}</Tag>
          ))}
        </div>
        <div style={{ marginLeft: "auto", fontFamily: F.ui, fontSize: 12.5, color: C.ink3 }}>判断任何一道总线题，先问这三句</div>
      </div>
    </>
  );
};

// ==========================================================================
// 右栏：属性（跟着视图走）
// ==========================================================================
const Inspector: React.FC<{ s: AppState }> = ({ s }) => {
  const rows = ({
    signals: [
      ["地址线", `${s.addrBits ?? 32} 根`],
      ["数据线", `${s.dataBits ?? 32} 根`],
      ["控制线", "16 根"],
      ["寻址空间", `${s.addrBits === 20 ? "1 MB" : "4 GB"}`],
      ["复用", s.mux ? "A/D 复用" : "独立"],
    ],
    topology: [
      ["结构", (s.topology ?? "single") === "single" ? "单总线" : (s.topology ?? "single") === "multi" ? "多总线" : "分层"],
      ["桥接器", (s.topology ?? "single") === "single" ? "无" : "1"],
      ["并发通话", (s.topology ?? "single") === "single" ? "1 对" : "多对"],
      ["瓶颈", (s.topology ?? "single") === "single" ? "共享带宽" : "桥接带宽"],
    ],
    tx: [
      ["事务号", "#0117"],
      ["主设备", "CPU"],
      ["从设备", "主存"],
      ["当前拍", (s.txPhase ?? -1) >= 0 ? TX_SLOTS[s.txPhase ?? 0].phase : "—"],
      ["周期", "4 T"],
      ["类型", "READ 32-bit"],
    ],
    timing: [
      ["方式", (s.timing ?? "sync") === "sync" ? "同步定时" : "异步定时"],
      ["时钟", (s.timing ?? "sync") === "sync" ? "100 MHz 共用" : "无中央时钟"],
      ["握手", (s.timing ?? "sync") === "sync" ? "不需要" : "REQ / ACK"],
      ["等待周期", s.wait ? "1" : "0"],
      ["周期", s.wait ? "5 T" : "4 T"],
    ],
    metrics: [
      ["宽度", `${s.calc?.w ?? 32} bit`],
      ["工作频率", `${s.calc?.freq ?? 200} MHz`],
      ["传输方式", s.burst ? "突发 ×8" : "单字"],
      ["带宽", s.calc?.result ?? "—"],
      ["开销", s.burst ? "1 次寻址" : "8 次寻址"],
    ],
    checklist: [
      ["通过", `${(s.checklist ?? []).filter((v) => v === 1).length} / 4`],
      ["易错", `${(s.checklist ?? []).filter((v) => v === 2).length}`],
    ],
  } as Record<string, [string, string][]>)[s.view];

  if (s.empty) {
    return (
      <div style={{ position: "absolute", left: COL.insp.x, top: APP.top + APP.bar, width: COL.insp.w, height: STAGE.h + STAGE.y - (APP.top + APP.bar), borderLeft: `1px solid ${C.line}`, background: "#FCFDFF", padding: "16px 20px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
        <div style={{ marginTop: 40, fontFamily: F.ui, fontSize: 12.5, color: C.ink4 }}>未连接设备</div>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", left: COL.insp.x, top: APP.top + APP.bar, width: COL.insp.w, height: STAGE.h + STAGE.y - (APP.top + APP.bar), borderLeft: `1px solid ${C.line}`, background: "#FCFDFF", padding: "16px 20px", boxSizing: "border-box" }}>
      <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
      <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4, marginTop: 4 }}>{VIEW_TITLE[s.view].sub}</div>
      {rows.map(([k, v], i) => (
        <div key={k} style={{ display: "flex", alignItems: "center", height: 44, borderBottom: `1px solid ${C.line}`, marginTop: i === 0 ? 16 : 0 }}>
          <div style={{ width: 96, fontFamily: F.ui, fontSize: 12.5, color: C.ink3 }}>{k}</div>
          <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 600, color: C.ink }}>{v}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 20, padding: "12px 14px", background: "#F7F9FC", borderRadius: 8, border: `1px solid ${C.line}` }}>
        <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>NOTE</div>
        <div style={{ fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.65, color: C.ink3, marginTop: 6 }}>
          每次传输只允许一对主从设备通话。
        </div>
      </div>
    </div>
  );
};

// ==========================================================================
// 应用
// ==========================================================================
export const BusApp: React.FC<{ s: AppState }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Frame
      title="BusLab"
      subtitle="— 总线分析仪"
      tabs={TABS}
      activeTab={Math.max(0, tabIndex(s.view))}
      status={
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <span>TX #0117</span>
          <span>A 0x00A4</span>
          <span>D 0x3F</span>
          <span>{(s.timing ?? "sync") === "sync" ? "SYNC 100MHz" : "ASYNC"}</span>
          <span style={{ color: C.ok }}>● LIVE</span>
          <span style={{ marginLeft: "auto" }}>{s.status ?? ""}</span>
        </div>
      }
      right={
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Tag tone="ok">采样中</Tag>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>v0.9.4</span>
        </div>
      }
    >
      <Rail active={Object.keys(VIEW_TITLE).indexOf(s.view)} />
      <DeviceList hot={s.device} dim={s.empty} />
      {/* 画布视口：裁到画布矩形，但内部仍用全帧坐标 —— 视图组件不必知道自己被裁在哪儿 */}
      <div style={{ position: "absolute", left: COL.canvas.x, top: APP.top + APP.bar, width: COL.canvas.w, height: STAGE.h, overflow: "hidden", background: "#fff" }}>
        <div style={{ position: "absolute", left: -COL.canvas.x, top: -(APP.top + APP.bar), width: 1920, height: 1080 }}>
        {s.empty ? <EmptyState f={f} /> : null}
        {!s.empty && s.view === "signals" ? <SignalsView s={s} f={f} /> : null}
        {!s.empty && s.view === "topology" ? <TopologyView s={s} f={f} /> : null}
        {!s.empty && s.view === "tx" ? <TxView s={s} f={f} /> : null}
        {!s.empty && s.view === "timing" ? <TimingView s={s} f={f} /> : null}
        {!s.empty && s.view === "metrics" ? <MetricsView s={s} f={f} /> : null}
        {!s.empty && s.view === "checklist" ? <ChecklistView s={s} /> : null}

        {s.toast ? (
          <div
            style={{
              position: "absolute",
              left: 616,
              top: 862,
              width: 672,
              padding: "16px 20px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.94)",
              border: `1.5px solid ${C.line2}`,
              boxShadow: "0 12px 34px rgba(24,39,61,0.16)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div style={{ fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: C.ink }}>{s.toast.title}</div>
            <div style={{ display: "flex", gap: 8 }}>
              {s.toast.chips.map((c) => (
                <span key={c} style={{ padding: "4px 10px", borderRadius: 6, background: C.ink, color: "#fff", fontFamily: F.mono, fontSize: 11.5 }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        </div>
      </div>
      <Inspector s={s} />
    </Frame>
  );
};

