import React from "react";
import { useCurrentFrame } from "remotion";
import { APP, C, COL, F, STAGE } from "../shared/ls/tokens";
import { Frame, Rail, Tag } from "../shared/ls/ui";
import { Box, Head, KV, MapBar, PANEL, Reg, SectionTitle, Steps, Track, Wire, YN } from "./parts";

// ==========================================================================
// BusLab · I/O 模块
//
// 同一台分析仪，换了个 tab。五个视图：
//   通路 —— 这道门开在哪
//   接口 —— 门里干的五件事
//   端口 —— CPU 怎么敲这扇门（编址）
//   方式 —— 四种配合方式，一条时间轴四种填法
//   时序 —— 把某一种放大，一拍一拍看
// ==========================================================================

export type IOView = "path" | "iface" | "port" | "modes" | "timing" | "bus";
export type Mode = "poll" | "irq" | "dma" | "chan";

type SegKind = "exec" | "wait" | "xfer" | "irq" | "dma" | "idle";
type Seg = { w: number; kind: SegKind; label: string };

export interface IOState {
  view: IOView;
  mode?: Mode;
  hl?: ("host" | "ext" | "bus" | "dev")[];
  fn?: number;
  reg?: number;
  ports?: number;
  addr?: "mmio" | "pmio" | null;
  row?: number;
  step?: number;
  play?: number;
  device?: number;
  status?: string;
}

const TABS = ["通路", "接口", "端口", "方式", "时序", "占用"];
const TITLES: Record<IOView, { title: string; sub: string }> = {
  path: { title: "I/O 通路", sub: "HOST ↔ INTERFACE ↔ DEVICE" },
  iface: { title: "I/O 接口 · 五个功能", sub: "INTERFACE FUNCTIONS" },
  port: { title: "I/O 端口与编址", sub: "PORTS · MMIO / PMIO" },
  modes: { title: "四种 I/O 方式", sub: "CPU 参与程度 · 一条时间轴四种填法" },
  timing: { title: "时序", sub: "TIMELINE · 一拍一拍" },
  bus: { title: "总线占用", sub: "BUS ARBITRATION · DMA vs CPU" },
};

const DEVICES = [
  { name: "键盘", sub: "0x60 · 低速" },
  { name: "磁盘", sub: "SATA · 块设备" },
  { name: "网卡", sub: "PCIe · 高速" },
  { name: "串口", sub: "0x3F8 · 低速" },
];

/** 把一组段重复 n 次：轮询和中断的时间轴都是同一个节拍反复 */
const REPEAT = (n: number, segs: Seg[]): Seg[] => {
  const out: Seg[] = [];
  for (let i = 0; i < n; i += 1) segs.forEach((s2) => out.push(s2));
  return out;
};

const MODE_META: Record<Mode, { name: string; en: string; wait: boolean; move: boolean }> = {
  poll: { name: "程序查询", en: "PROGRAMMED I/O", wait: true, move: true },
  irq: { name: "程序中断", en: "INTERRUPT DRIVEN", wait: false, move: true },
  dma: { name: "DMA", en: "DIRECT MEMORY ACCESS", wait: false, move: false },
  chan: { name: "通道", en: "CHANNEL I/O", wait: false, move: false },
};

// 四种填法：这是全片的核心图形，四张图必须能一眼对比
const TRACKS: Record<Mode, { cpu: Seg[]; dev: Seg[]; steps: string[]; note: string }> = {
  poll: {
    cpu: REPEAT(5, [
      { w: 15, kind: "wait", label: "轮询" },
      { w: 3, kind: "xfer", label: "搬" },
    ]),
    dev: REPEAT(5, [
      { w: 15, kind: "idle", label: "设备准备" },
      { w: 3, kind: "xfer", label: "就绪" },
    ]),
    steps: ["读状态端口，问：好了吗", "没好，回去再读一遍", "就绪：CPU 从端口搬到主存", "搬完继续轮询下一轮"],
    note: "CPU 一直在问，一直在搬",
  },
  irq: {
    cpu: REPEAT(4, [
      { w: 20, kind: "exec", label: "执行主程序" },
      { w: 5, kind: "irq", label: "中断" },
      { w: 3, kind: "xfer", label: "搬" },
    ]),
    dev: REPEAT(4, [
      { w: 25, kind: "idle", label: "设备准备" },
      { w: 3, kind: "irq", label: "发中断" },
    ]),
    steps: ["CPU 执行主程序，不管设备", "设备就绪 → 发中断请求", "CPU 暂停程序，进中断服务程序", "从接口寄存器搬到主存，返回"],
    note: "不用等了，但还是 CPU 搬",
  },
  dma: {
    cpu: [
      { w: 6, kind: "irq", label: "配置" },
      { w: 90, kind: "exec", label: "主程序继续跑" },
      { w: 6, kind: "irq", label: "完成中断" },
    ],
    dev: [
      { w: 6, kind: "idle", label: "" },
      { w: 90, kind: "dma", label: "DMA 连续搬，不打扰 CPU" },
      { w: 6, kind: "idle", label: "" },
    ],
    steps: ["预处理：CPU 配 MAR / DC / CR，启动", "DMA 申请总线，取得控制权", "接口 ↔ 主存 直接搬，自动更新 MAR / DC", "搬完释放总线，发一次完成中断"],
    note: "CPU 只出场两次：开头配置、结尾收尾",
  },
  chan: {
    cpu: [
      { w: 4, kind: "irq", label: "下命令" },
      { w: 92, kind: "exec", label: "主程序继续跑" },
      { w: 4, kind: "irq", label: "结束中断" },
    ],
    dev: [
      { w: 4, kind: "idle", label: "" },
      { w: 92, kind: "dma", label: "通道执行通道程序，同时带几台设备" },
      { w: 4, kind: "idle", label: "" },
    ],
    steps: ["CPU 把通道程序首地址交给通道", "通道独立执行通道指令", "设备 ↔ 主存 直接传输", "全部完成，通道发一次中断"],
    note: "连'启动哪一次 DMA'都不用 CPU 管",
  },
};

// ==========================================================================
// 外壳
// ==========================================================================
const DeviceList: React.FC<{ hot?: number; state?: string[] }> = ({ hot = -1, state = [] }) => (
  <div
    style={{
      position: "absolute",
      left: COL.list.x,
      top: APP.top + APP.bar,
      width: COL.list.w,
      height: STAGE.h + STAGE.y - (APP.top + APP.bar),
      borderRight: `1px solid ${C.line}`,
      background: "#FCFDFF",
    }}
  >
    <div style={{ position: "absolute", left: 20, top: 16, fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>设备</div>
    <div style={{ position: "absolute", left: 20, top: 34, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>4 ATTACHED · PCH</div>
    {DEVICES.map((d, i) => {
      const on = i === hot;
      const st = state[i] ?? "空闲";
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
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 9.5, color: st === "就绪" ? C.ok : C.ink4 }}>{st}</div>
          </div>
          <div style={{ marginTop: 4, marginLeft: 15, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{d.sub}</div>
        </div>
      );
    })}
  </div>
);

// ==========================================================================
// 视图 1：通路
// ==========================================================================
const PathView: React.FC<{ s: IOState; f: number }> = ({ s, f }) => {
  const hl = s.hl ?? [];
  const on = (k: "host" | "ext" | "bus" | "dev") => hl.indexOf(k) >= 0;
  const dim = (k: "host" | "ext" | "bus" | "dev") => (hl.length > 0 && !on(k) ? 0.4 : 1);
  // 一个包从设备上来，穿过接口，上总线，进主存
  const t = (f % 150) / 150;
  const path = [
    [620, 795],
    [620, 735],
    [970, 735],
    [970, 470],
    [820, 430],
    [820, 365],
    [1085, 365],
    [1085, 312],
  ];
  const seg = Math.min(path.length - 2, Math.floor(t * (path.length - 1)));
  const lt = t * (path.length - 1) - seg;
  const px = path[seg][0] + (path[seg + 1][0] - path[seg][0]) * lt;
  const py = path[seg][1] + (path[seg + 1][1] - path[seg][1]) * lt;

  return (
    <>
      <Head title={TITLES.path.title} sub={TITLES.path.sub} />
      <Box x={500} y={216} w={170} h={96} name="CPU" sub="MASTER" hot port="b" />
      <Box x={1000} y={216} w={170} h={96} name="主存" sub="MEMORY" port="b" />
      <Wire x1={585} y1={312} x2={585} y2={360} color="#BCC9DC" />
      <Wire x1={1085} y1={312} x2={1085} y2={360} color="#BCC9DC" />
      <div style={{ position: "absolute", left: 500, top: 355, width: 670, height: 10, background: on("bus") ? C.data : C.ink3, borderRadius: 3, opacity: dim("bus") }} />
      <div style={{ position: "absolute", left: 508, top: 334, fontFamily: F.mono, fontSize: 10.5, color: on("bus") ? C.data : C.ink4 }}>系统总线 · PCIe / DMI</div>

      {/* I/O 接口：两半 */}
      <div style={{ position: "absolute", left: 560, top: 470, width: 520, height: 230, borderRadius: 10, border: `1.5px solid ${C.line2}`, background: "#fff", opacity: dim("host") * 0.5 + dim("ext") * 0.5 }}>
        <div style={{ position: "absolute", left: 14, top: 10, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>I/O 接口</div>
        <div style={{ position: "absolute", left: 14, top: 32, fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>DEVICE CONTROLLER</div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 60,
            width: 262,
            height: 168,
            background: on("host") ? C.dataBg : "#FAFBFD",
            borderTop: `1.5px solid ${on("host") ? C.data : C.line}`,
            borderRight: `1.5px dashed ${C.line2}`,
            borderBottomLeftRadius: 9,
            opacity: dim("host"),
          }}
        >
          <div style={{ position: "absolute", left: 14, top: 14, fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: on("host") ? C.data : C.ink2 }}>主机侧接口</div>
          <div style={{ position: "absolute", left: 14, top: 36, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>INTERNAL · 内部接口</div>
          <div style={{ position: "absolute", left: 14, top: 60, fontFamily: F.ui, fontSize: 11.5, color: C.ink3, lineHeight: 1.7 }}>
            接系统总线
            <br />
            地址 / 数据 / 控制
            <br />
            CPU 从这里敲门
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 60,
            width: 256,
            height: 168,
            background: on("ext") ? C.ctrlBg : "#FAFBFD",
            borderTop: `1.5px solid ${on("ext") ? C.ctrl : C.line}`,
            borderBottomRightRadius: 9,
            opacity: dim("ext"),
          }}
        >
          <div style={{ position: "absolute", left: 14, top: 14, fontFamily: F.ui, fontSize: 13, fontWeight: 700, color: on("ext") ? C.ctrl : C.ink2 }}>外设侧接口</div>
          <div style={{ position: "absolute", left: 14, top: 36, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>EXTERNAL · 外部接口</div>
          <div style={{ position: "absolute", left: 14, top: 60, fontFamily: F.ui, fontSize: 11.5, color: C.ink3, lineHeight: 1.7 }}>
            USB / SATA / HDMI
            <br />
            串并转换 · 电平转换
            <br />
            接具体设备
          </div>
        </div>
      </div>
      <Wire x1={820} y1={365} x2={820} y2={470} color={on("bus") ? C.data : "#BCC9DC"} />
      <Wire x1={970} y1={700} x2={970} y2={735} color={on("ext") ? C.ctrl : "#BCC9DC"} />
      <div style={{ position: "absolute", left: 560, top: 731, width: 540, height: 8, background: on("ext") ? C.ctrl : C.line2, borderRadius: 2, opacity: dim("dev") }} />
      <div style={{ position: "absolute", left: 566, top: 742, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>外部接口总线</div>

      {DEVICES.map((d, i) => (
        <React.Fragment key={d.name}>
          <Wire x1={620 + i * 140} y1={739} x2={620 + i * 140} y2={788} color={on("ext") ? C.ctrl : C.line2} />
          <Box x={560 + i * 140} y={788} w={120} h={72} name={d.name} sub={d.sub} hot={s.device === i} dim={hl.length > 0 && !on("dev")} />
        </React.Fragment>
      ))}

      {/* 数据包 */}
      <div style={{ position: "absolute", left: px - 16, top: py - 9, width: 32, height: 18, borderRadius: 3, background: C.data, opacity: 0.9, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 9.5, color: "#fff" }}>
        0x3F
      </div>
    </>
  );
};

// ==========================================================================
// 视图 2：接口的五个功能
// ==========================================================================
const FNS = [
  { name: "数据缓冲", en: "BUFFER", desc: "主机快、外设慢，中间先存一段，速度才配得上", tone: C.data },
  { name: "格式转换", en: "CONVERT", desc: "串行 ↔ 并行、模拟 ↔ 数字，在接口里翻译", tone: C.addr },
  { name: "控制和定时", en: "TIMING", desc: "一条命令变成外设能执行的动作序列", tone: C.ctrl },
  { name: "状态与错误检测", en: "STATUS", desc: "状态寄存器：忙 / 闲、出错 / 正常，CPU 读它", tone: C.warn },
  { name: "与主机 / 设备通信", en: "CHANNEL", desc: "前四件事，都靠这两条通路完成", tone: C.ok },
];

const IfaceView: React.FC<{ s: IOState; f: number }> = ({ s, f }) => {
  const fn = s.fn ?? -1;
  const reg = s.reg ?? -1;
  return (
    <>
      <Head title={TITLES.iface.title} sub={TITLES.iface.sub} />
      {FNS.map((it, i) => {
        const on = i === fn;
        return (
          <div
            key={it.name}
            style={{
              position: "absolute",
              left: 496,
              top: 208 + i * 96,
              width: 590,
              height: 88,
              borderRadius: 9,
              background: on ? `${it.tone}0E` : "#FCFDFF",
              border: `1.5px solid ${on ? it.tone : C.line}`,
              opacity: fn >= 0 && !on ? 0.5 : 1,
            }}
          >
            <div style={{ position: "absolute", left: 14, top: 12, width: 26, height: 26, borderRadius: 6, background: on ? it.tone : "#E6ECF5", color: on ? "#fff" : C.ink4, fontFamily: F.mono, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i + 1}
            </div>
            <div style={{ position: "absolute", left: 50, top: 12, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: on ? C.ink : C.ink2 }}>{it.name}</div>
            <div style={{ position: "absolute", left: 50, top: 34, fontFamily: F.mono, fontSize: 10, color: it.tone, opacity: on ? 1 : 0.5 }}>{it.en}</div>
            <div style={{ position: "absolute", left: 50, top: 56, fontFamily: F.ui, fontSize: 12, color: C.ink3 }}>{it.desc}</div>
          </div>
        );
      })}

      <SectionTitle x={1120} y={220} w={280} title="接口里的寄存器" right={<Tag tone="mute">CPU 可见</Tag>} />
      <Reg x={1120} y={252} w={280} label="DR · 数据寄存器" value={reg === 0 ? "0x3F ← 来自键盘" : "0x00"} hot={reg === 0} />
      <Reg x={1120} y={318} w={280} label="SR · 状态寄存器" value={reg === 1 ? "READY = 1" : "READY = 0"} hot={reg === 1} tone={C.warn} />
      <Reg x={1120} y={384} w={280} label="CR · 控制寄存器" value={reg === 2 ? "START / INT_EN" : "—"} hot={reg === 2} tone={C.ctrl} />

      <div style={{ position: "absolute", left: 1120, top: 460, width: 280, padding: "12px 14px", background: "#F7F9FC", border: `1px solid ${C.line}`, borderRadius: 8 }}>
        <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>NOTE</div>
        <div style={{ fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.7, color: C.ink3, marginTop: 6 }}>
          这三个寄存器，就是三个 I/O 端口。
          <br />
          CPU 只认它们，不认外设。
        </div>
      </div>

      {/* 数据流过接口 */}
      <div style={{ position: "absolute", left: 1120, top: 580, width: 280, height: 120, borderRadius: 8, border: `1.5px dashed ${C.line2}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 12, top: 10, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>BUFFER · 速度匹配</div>
        {[0, 1, 2, 3].map((i) => {
          const on = Math.floor(f / 12) % 4 === i;
          return <div key={i} style={{ position: "absolute", left: 12 + i * 22, top: 40, width: 18, height: 46, background: on ? C.data : "#E9EEF6", borderRadius: 3 }} />;
        })}
        <div style={{ position: "absolute", right: 12, top: 40, width: 100, fontFamily: F.mono, fontSize: 10, color: C.data, lineHeight: 1.6 }}>
          慢设备 → 缓冲
          <br />→ 快主机
        </div>
      </div>
      {/* 页脚：一行总结，也是吉祥物唯一干净的落脚处 */}
      <div style={{ position: "absolute", left: 496, top: 900, width: 880, height: 44, boxSizing: "border-box", padding: "0 16px", display: "flex", alignItems: "center", gap: 12, background: "#F7F9FC", border: `1.5px solid ${C.line}`, borderRadius: 9 }}>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>五件事</span>
        <span style={{ fontFamily: F.ui, fontSize: 14, color: C.ink, fontWeight: 600 }}>缓冲 → 转换 → 定时 → 状态 → 通信</span>
      </div>
    </>
  );
};

// ==========================================================================
// 视图 3：端口与编址
// ==========================================================================
const PORTS = [
  { name: "数据端口", en: "DATA", rw: "可读可写", desc: "CPU 与外设之间待传的数据", tone: C.data },
  { name: "状态端口", en: "STATUS", rw: "只读", desc: "忙 / 闲、就绪 / 未就绪", tone: C.warn },
  { name: "控制端口", en: "CONTROL", rw: "只写", desc: "启动 / 停止 / 复位", tone: C.ctrl },
];

const PortView: React.FC<{ s: IOState }> = ({ s }) => {
  const p = s.ports ?? -1;
  return (
    <>
      <Head title={TITLES.port.title} sub={TITLES.port.sub} />
      {PORTS.map((it, i) => {
        const on = i === p;
        return (
          <div
            key={it.name}
            style={{
              position: "absolute",
              left: 496,
              top: 222 + i * 96,
              width: 380,
              height: 84,
              borderRadius: 9,
              background: on ? `${it.tone}10` : "#FCFDFF",
              border: `1.5px solid ${on ? it.tone : C.line}`,
              opacity: p >= 0 && !on ? 0.5 : 1,
            }}
          >
            <div style={{ position: "absolute", left: 14, top: 12, fontFamily: F.ui, fontSize: 14.5, fontWeight: 700, color: C.ink }}>{it.name}</div>
            <div style={{ position: "absolute", left: 14, top: 34, fontFamily: F.mono, fontSize: 10, color: it.tone }}>{it.en}</div>
            <div style={{ position: "absolute", right: 14, top: 13 }}>
              <Tag tone={it.tone === C.warn ? "warn" : it.tone === C.ctrl ? "ctrl" : "data"}>{it.rw}</Tag>
            </div>
            <div style={{ position: "absolute", left: 14, top: 56, fontFamily: F.ui, fontSize: 11.5, color: C.ink3 }}>{it.desc}</div>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 496, top: 528, width: 380, padding: "14px 16px", background: "#F7F9FC", borderRadius: 9, border: `1px solid ${C.line}` }}>
        <div style={{ fontFamily: F.ui, fontSize: 12.5, fontWeight: 700, color: C.ink }}>端口 = CPU 能直接访问的寄存器</div>
        <div style={{ marginTop: 8, fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.75, color: C.ink3 }}>
          它是主机与外设之间的
          <b style={{ color: C.data }}>软件可编程窗口</b>：CPU 不碰外设，
          只读写这几个门牌号。
        </div>
      </div>

      <SectionTitle x={920} y={216} w={480} title="编址方式 · 两条路子" />
      <MapBar
        x={920}
        y={236}
        w={480}
        label="统一编址 · MMIO"
        sub="内存映射 I/O"
        ranges={[
          { from: 0, to: 0.72, name: "主存", tone: "#B9C8DC" },
          { from: 0.72, to: 0.86, name: "设备区", tone: C.data },
          { from: 0.86, to: 0.96, name: "设备区", tone: C.addr },
          { from: 0.96, to: 1, name: "…", tone: "#9AA9BB" },
        ]}
      />
      <div style={{ position: "absolute", left: 920, top: 324, width: 480, fontFamily: F.mono, fontSize: 11, color: C.ink3, lineHeight: 1.7 }}>
        MOV EAX, [0xF0001000] ← 普通访存指令就能读设备
      </div>
      <div style={{ position: "absolute", left: 920, top: 350, width: 480, display: "flex", gap: 8 }}>
        <Tag tone="data">占内存地址空间</Tag>
        <Tag tone="ok">不用 IN / OUT</Tag>
      </div>

      <MapBar
        x={920}
        y={398}
        w={480}
        label="独立编址 · PMIO"
        sub="端口映射 I/O · 独立 I/O 空间"
        ranges={[
          { from: 0, to: 0.3, name: "0x60", tone: C.data },
          { from: 0.3, to: 0.5, name: "0x3F8", tone: C.addr },
          { from: 0.5, to: 0.68, name: "0x378", tone: C.ctrl },
          { from: 0.68, to: 1, name: "I/O 地址空间 · 与内存无关", tone: "#C9D5E4" },
        ]}
      />
      <div style={{ position: "absolute", left: 920, top: 486, width: 480, fontFamily: F.mono, fontSize: 11, color: C.ink3, lineHeight: 1.7 }}>
        IN AL, 0x60  OUT 0x3F8, AL ← 只能用专用指令
      </div>
      <div style={{ position: "absolute", left: 920, top: 512, width: 480, display: "flex", gap: 8 }}>
        <Tag tone="ok">不占内存地址空间</Tag>
        <Tag tone="warn">必须有 IN / OUT</Tag>
      </div>

      <div style={{ position: "absolute", left: 920, top: 556, width: 480, borderRadius: 9, border: `1.5px solid ${C.line}`, overflow: "hidden" }}>
        {[
          ["", "MMIO", "PMIO"],
          ["地址空间", "与内存共享", "独立 I/O 空间"],
          ["访问方式", "普通 MOV / LDR", "专用 IN / OUT"],
          ["占主存空间", "是", "否"],
          ["典型平台", "ARM / RISC-V / PCIe", "x86 兼容老 PC"],
        ].map((row, i) => (
          <div key={i} style={{ display: "flex", height: 36, alignItems: "center", borderBottom: i < 4 ? `1px solid ${C.line}` : "none", background: i === 0 ? "#F7F9FC" : "#fff" }}>
            {row.map((cell, j) => (
              <div
                key={j}
                style={{
                  flex: j === 0 ? 0.9 : 1,
                  paddingLeft: 12,
                  fontFamily: j === 0 ? F.ui : F.mono,
                  fontSize: i === 0 ? 10.5 : 11,
                  fontWeight: i === 0 || j === 0 ? 700 : 400,
                  color: i === 0 ? C.ink4 : j === 0 ? C.ink3 : C.ink2,
                  letterSpacing: i === 0 ? 0.6 : 0,
                }}
              >
                {cell}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 496, top: 900, width: 900, height: 44, boxSizing: "border-box", padding: "0 16px", display: "flex", alignItems: "center", gap: 12, background: "#F7F9FC", border: `1.5px solid ${C.line}`, borderRadius: 9 }}>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>取舍</span>
        <span style={{ fontFamily: F.ui, fontSize: 14, color: C.ink, fontWeight: 600 }}>统一编址省指令，独立编址省内存空间</span>
      </div>
    </>
  );
};

// ==========================================================================
// 视图 4：四种方式
// ==========================================================================
const ModesView: React.FC<{ s: IOState; f: number }> = ({ s, f }) => {
  const row = s.row ?? -1;
  const order: Mode[] = ["poll", "irq", "dma", "chan"];
  return (
    <>
      <Head title={TITLES.modes.title} sub={TITLES.modes.sub} />
      <div style={{ position: "absolute", left: 496, top: 200, width: 916, display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 10.5, color: C.ink4 }}>
        <span>CPU 参与程度：高</span>
        <span>↓ 越往后 CPU 越省事 ↓</span>
        <span>低</span>
      </div>
      {order.map((m, i) => {
        const meta = MODE_META[m];
        const tr = TRACKS[m];
        const on = i === row;
        const top = 212 + i * 140;
        return (
          <div key={m} style={{ position: "absolute", left: 496, top, width: 916, height: 112, borderRadius: 10, background: on ? "#F7FAFF" : "#fff", border: `1.5px solid ${on ? C.data : C.line}`, opacity: row >= 0 && !on ? 0.42 : 1 }}>
            <div style={{ position: "absolute", left: 16, top: 14, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{meta.name}</div>
            <div style={{ position: "absolute", left: 16, top: 38, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{meta.en}</div>
            <div style={{ position: "absolute", left: 16, top: 62, display: "flex", gap: 6 }}>
              <YN yes={meta.wait} label="等" />
              <YN yes={meta.move} label="搬" />
            </div>
            <div style={{ position: "absolute", left: 220, top: 12, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>CPU</div>
            <Track x={258} y={10} w={640} h={28} segs={tr.cpu} play={on ? ((f % 180) / 180) : undefined} opacity={on ? 1 : 0.85} />
            <div style={{ position: "absolute", left: 220, top: 62, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>{m === "dma" || m === "chan" ? "DMA" : "设备"}</div>
            <Track x={258} y={60} w={640} h={28} segs={tr.dev} opacity={on ? 1 : 0.85} />
            <div style={{ position: "absolute", left: 16, top: 92, width: 880, fontFamily: F.ui, fontSize: 11, color: C.ink3 }}>{tr.note}</div>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 496, top: 900, width: 916, height: 44, boxSizing: "border-box", padding: "0 16px", display: "flex", alignItems: "center", gap: 12, background: "#F7F9FC", border: `1.5px solid ${C.line}`, borderRadius: 9 }}>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>判据</span>
        <span style={{ fontFamily: F.ui, fontSize: 14, color: C.ink, fontWeight: 600 }}>两句：CPU 等不等、搬不搬</span>
      </div>
    </>
  );
};

// ==========================================================================
// 视图 5：总线占用（DMA 和 CPU 抢同一组总线）
// ==========================================================================
const BUS_METHODS = [
  {
    name: "总线独占",
    en: "BUS MASTERING",
    desc: "DMA 拿走总线就不撒手，这段时间 CPU 碰不了内存",
    segs: [{ w: 100, kind: "dma" as SegKind, label: "DMA 独占整段总线" }],
    note: "简单粗暴，CPU 被完全挡住",
  },
  {
    name: "周期挪用",
    en: "CYCLE STEALING",
    desc: "DMA 一次只偷一个总线周期，偷完立刻还，CPU 的访存被插空",
    segs: REPEAT(7, [
      { w: 7, kind: "dma" as SegKind, label: "偷" },
      { w: 9, kind: "exec" as SegKind, label: "CPU" },
    ]),
    note: "最常用：CPU 只是被插队，不是被停掉",
  },
  {
    name: "分时复用",
    en: "TIME DIVISION",
    desc: "两边按固定时隙轮流用总线，谁的时隙谁用",
    segs: REPEAT(7, [
      { w: 9, kind: "exec" as SegKind, label: "CPU" },
      { w: 7, kind: "dma" as SegKind, label: "DMA" },
    ]),
    note: "谁也不独占，但谁也不能全时段用",
  },
];

const BusView: React.FC<{ s: IOState; f: number }> = ({ s, f }) => {
  const row = s.row ?? -1;
  return (
    <>
      <Head title={TITLES.bus.title} sub={TITLES.bus.sub} badge={<Tag tone="ok">DMA 优先</Tag>} />
      {BUS_METHODS.map((m, i) => {
        const on = i === row;
        return (
          <div
            key={m.name}
            style={{
              position: "absolute",
              left: 496,
              top: 232 + i * 168,
              width: 880,
              height: 148,
              borderRadius: 10,
              background: on ? "#F7FAFF" : "#fff",
              border: `1.5px solid ${on ? C.ok : C.line}`,
              opacity: row >= 0 && !on ? 0.45 : 1,
            }}
          >
            <div style={{ position: "absolute", left: 16, top: 14, fontFamily: F.ui, fontSize: 15, fontWeight: 700, color: C.ink }}>{m.name}</div>
            <div style={{ position: "absolute", left: 16, top: 38, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>{m.en}</div>
            <div style={{ position: "absolute", left: 16, top: 62, width: 240, fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.7, color: C.ink3 }}>{m.desc}</div>
            <div style={{ position: "absolute", left: 276, top: 20, fontFamily: F.mono, fontSize: 9.5, color: C.ink4 }}>谁会拿到总线</div>
            <Track x={276} y={40} w={584} h={44} segs={m.segs} play={on ? (f % 150) / 150 : undefined} />
            <div style={{ position: "absolute", left: 276, top: 96, fontFamily: F.ui, fontSize: 11.5, color: C.ok }}>{m.note}</div>
            <div style={{ position: "absolute", left: 276, top: 122, display: "flex", gap: 10 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>
                <i style={{ width: 8, height: 8, background: C.okBg, border: `1px solid ${C.ok}` }} />
                DMA 占用
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: F.mono, fontSize: 10, color: C.ink4 }}>
                <i style={{ width: 8, height: 8, background: "#DCE7FF", border: `1px solid ${C.data}` }} />
                CPU 访存
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ==========================================================================
// 视图 5：时序
// ==========================================================================
const TimingView: React.FC<{ s: IOState; f: number }> = ({ s, f }) => {
  const m: Mode = s.mode ?? "poll";
  const tr = TRACKS[m];
  const meta = MODE_META[m];
  const play = s.play ?? 0;
  const step = s.step ?? -1;
  return (
    <>
      <Head title={TITLES.timing.title} sub={`TIMELINE · ${meta.en}`} badge={<Tag tone="data">{meta.name}</Tag>} />
      <div style={{ position: "absolute", left: 1160, top: 168, display: "flex", gap: 6 }}>
        {(["poll", "irq", "dma", "chan"] as Mode[]).map((k) => (
          <span
            key={k}
            style={{
              padding: "4px 9px",
              borderRadius: 5,
              fontFamily: F.mono,
              fontSize: 10.5,
              background: m === k ? C.ink : "#F1F4F9",
              color: m === k ? "#fff" : C.ink4,
            }}
          >
            {MODE_META[k].name}
          </span>
        ))}
      </div>

      <SectionTitle x={496} y={214} w={880} title="时间轴 · 同一块总线，四种填法" />
      <div style={{ position: "absolute", left: 496, top: 250, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>CPU</div>
      <Track x={560} y={244} w={820} h={40} segs={tr.cpu} play={play} />
      <div style={{ position: "absolute", left: 496, top: 316, fontFamily: F.mono, fontSize: 11, color: C.ink3 }}>{m === "dma" || m === "chan" ? "DMA" : "设备"}</div>
      <Track x={560} y={310} w={820} h={40} segs={tr.dev} play={play} />

      <div style={{ position: "absolute", left: 496, top: 376, width: 820, height: 1, background: C.line }} />

      <SectionTitle x={496} y={396} w={420} title="这一步在干什么" />
      <Steps x={496} y={430} w={420} items={tr.steps} active={step} />

      <div style={{ position: "absolute", left: 960, top: 396, width: 416, borderRadius: 10, border: `1.5px solid ${C.line}`, background: "#FCFDFF", padding: "14px 16px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>{m === "dma" ? "DMAC 内部" : "关键点"}</div>
        {m === "dma" ? (
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              ["DR", "数据寄存器", "暂存一次传输的数据"],
              ["MAR", "地址寄存器", "每搬一次自动加"],
              ["DC", "数据计数器", "每搬一次自动减"],
              ["CR", "命令/状态", "方向、方式、状态"],
            ].map(([a, b, c2], ri) => (
              <div
                key={a}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  height: 30,
                  borderRadius: 5,
                  paddingLeft: 6,
                  marginLeft: -6,
                  background: s.reg === ri ? `${C.ok}14` : "transparent",
                }}
              >
                <span style={{ width: 44, fontFamily: F.mono, fontSize: 11.5, fontWeight: 700, color: C.ok }}>{a}</span>
                <span style={{ fontFamily: F.ui, fontSize: 11.5, color: C.ink2, width: 88 }}>{b}</span>
                <span style={{ fontFamily: F.ui, fontSize: 11, color: C.ink4 }}>{c2}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 10, fontFamily: F.ui, fontSize: 12, lineHeight: 1.85, color: C.ink2 }}>
            {m === "poll" && (
              <>
                状态端口是<b>只读</b>的，CPU 反复读它。
                <br />
                一个单位一次搬运，全程不释放 CPU。
              </>
            )}
            {m === "irq" && (
              <>
                设备就绪才发中断，CPU 不用守着。
                <br />
                但搬运仍由 CPU 完成，一次一个字。
              </>
            )}
            {m === "chan" && (
              <>
                通道有自己的指令系统，能执行通道程序。
                <br />
                一台通道可以同时带多台设备。
              </>
            )}
            {m !== "poll" && m !== "irq" && m !== "chan" ? null : null}
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: 496, top: 690, width: 880, padding: "16px 18px", borderRadius: 10, background: "#F7F9FC", border: `1.5px solid ${C.line}`, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>一句话</div>
        <div style={{ fontFamily: F.ui, fontSize: 14, color: C.ink, fontWeight: 600 }}>{tr.note}</div>
      </div>
      <span style={{ display: "none" }}>{f}</span>
    </>
  );
};

// ==========================================================================
// 右栏
// ==========================================================================
const Inspector: React.FC<{ s: IOState }> = ({ s }) => {
  const m = s.mode ?? "poll";
  const rows =
    s.view === "path"
      ? [
          ["主机侧", "系统总线 / PCIe"],
          ["外设侧", "USB / SATA / HDMI"],
          ["接口位置", "主机与外设之间"],
          ["设备数", "4"],
          ["当前设备", DEVICES[s.device ?? 0]?.name ?? "—"],
        ]
      : s.view === "iface"
        ? [
            ["功能数", "5"],
            ["当前", FNS[s.fn ?? 0]?.name ?? "—"],
            ["DR", s.reg === 0 ? "0x3F" : "0x00"],
            ["SR", s.reg === 1 ? "READY" : "BUSY"],
            ["CR", s.reg === 2 ? "START" : "—"],
          ]
        : s.view === "port"
          ? [
              ["端口类型", PORTS[s.ports ?? 0]?.name ?? "—"],
              ["读写", PORTS[s.ports ?? 0]?.rw ?? "—"],
              ["编址", s.addr === "pmio" ? "独立编址" : "统一编址"],
              ["MMIO", "MOV / LDR"],
              ["PMIO", "IN / OUT"],
            ]
          : s.view === "modes"
            ? [
                ["方式", MODE_META[(s.row !== undefined && s.row >= 0 ? (["poll", "irq", "dma", "chan"] as Mode[])[s.row] : "poll")].name],
                ["CPU 等待", MODE_META[(s.row !== undefined && s.row >= 0 ? (["poll", "irq", "dma", "chan"] as Mode[])[s.row] : "poll")].wait ? "是" : "否"],
                ["CPU 搬运", MODE_META[(s.row !== undefined && s.row >= 0 ? (["poll", "irq", "dma", "chan"] as Mode[])[s.row] : "poll")].move ? "是" : "否"],
                ["中断次数", m === "dma" ? "1 次 / 块" : m === "irq" ? "1 次 / 单位" : "0"],
              ]
            : s.view === "bus"
              ? [
                  ["方式", BUS_METHODS[Math.max(0, s.row ?? 0)].name],
                  ["DMA 占用", (s.row ?? 0) === 0 ? "整段" : (s.row ?? 0) === 1 ? "单周期" : "固定时隙"],
                  ["CPU 影响", (s.row ?? 0) === 0 ? "停访存" : (s.row ?? 0) === 1 ? "被插队" : "按时隙"],
                  ["优先级", "DMA 高"],
                ]
            : [
                ["方式", MODE_META[m].name],
                ["CPU 等待", MODE_META[m].wait ? "是" : "否"],
                ["CPU 搬运", MODE_META[m].move ? "是" : "否"],
                ["控制者", m === "dma" ? "DMAC" : m === "chan" ? "通道" : "CPU"],
                ["中断", m === "poll" ? "无" : m === "irq" ? "每单位" : "每块 / 每次"],
              ];
  return (
    <div
      style={{
        position: "absolute",
        left: PANEL.x,
        top: APP.top + APP.bar,
        width: PANEL.w,
        height: STAGE.h + STAGE.y - (APP.top + APP.bar),
        borderLeft: `1px solid ${C.line}`,
        background: "#FCFDFF",
        padding: "16px 20px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontFamily: F.ui, fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: C.ink4 }}>属性</div>
      <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink4, marginTop: 4 }}>{TITLES[s.view].sub}</div>
      {rows.map(([k, v], i) => (
        <KV key={k} k={k} v={v} y={64 + i * 42} />
      ))}
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 20, padding: "12px 14px", background: "#F7F9FC", borderRadius: 8, border: `1px solid ${C.line}` }}>
        <div style={{ fontFamily: F.mono, fontSize: 10, color: C.ink4, letterSpacing: 0.6 }}>划线的一句</div>
        <div style={{ fontFamily: F.ui, fontSize: 11.5, lineHeight: 1.7, color: C.ink3, marginTop: 6 }}>CPU 只跟接口打交道，从不直接碰外设。</div>
      </div>
    </div>
  );
};

// ==========================================================================
// 应用
// ==========================================================================
export const IOApp: React.FC<{ s: IOState }> = ({ s }) => {
  const f = useCurrentFrame();
  const devState = s.view === "modes" || s.view === "timing" ? ["就绪", "忙", "忙", "空闲"] : ["就绪", "就绪", "空闲", "空闲"];
  return (
    <Frame
      title="BusLab"
      subtitle="— 总线分析仪 · I/O 模块"
      tabs={TABS}
      activeTab={{ path: 0, iface: 1, port: 2, modes: 3, timing: 4, bus: 5 }[s.view]}
      status={
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <span>BUS #0219</span>
          <span>{s.view === "timing" ? MODE_META[s.mode ?? "poll"].en : "IFACE 0x60"}</span>
          <span>IRQ {s.view === "timing" && (s.mode ?? "poll") === "poll" ? 0 : 3}</span>
          <span style={{ color: C.ok }}>● LIVE</span>
          <span style={{ marginLeft: "auto" }}>{s.status ?? ""}</span>
        </div>
      }
      right={
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Tag tone="ok">采样中</Tag>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.ink4 }}>v1.0.2</span>
        </div>
      }
    >
      <Rail active={["path", "iface", "port", "modes", "timing", "bus"].indexOf(s.view)} />
      <DeviceList hot={s.device} state={devState} />
      <div style={{ position: "absolute", left: COL.canvas.x, top: APP.top + APP.bar, width: COL.canvas.w, height: STAGE.h, overflow: "hidden", background: "#fff" }}>
        <div style={{ position: "absolute", left: -COL.canvas.x, top: -(APP.top + APP.bar), width: 1920, height: 1080 }}>
          {s.view === "path" ? <PathView s={s} f={f} /> : null}
          {s.view === "iface" ? <IfaceView s={s} f={f} /> : null}
          {s.view === "port" ? <PortView s={s} /> : null}
          {s.view === "modes" ? <ModesView s={s} f={f} /> : null}
          {s.view === "timing" ? <TimingView s={s} f={f} /> : null}
          {s.view === "bus" ? <BusView s={s} f={f} /> : null}
        </div>
      </div>
      <Inspector s={s} />
    </Frame>
  );
};
