export type PSView = "iface" | "symbol" | "rate" | "delay" | "nyquist" | "shannon" | "encode" | "mod" | "sum";

export interface NS {
  view: PSView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 20 个考点：按讲述顺序排 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "A1", label: "四类接口特性", group: "通信概念" },
  { code: "A2", label: "信道 · 信号 · 信源 · 信宿", group: "" },
  { code: "A3", label: "码元与波特", group: "" },
  { code: "A4", label: "比特率 = 波特率 × log₂V", group: "" },
  { code: "A5", label: "带宽的两种含义", group: "指标与上限" },
  { code: "A6", label: "吞吐量 ≤ 带宽", group: "" },
  { code: "A7", label: "四种时延", group: "" },
  { code: "A8", label: "时延带宽积", group: "" },
  { code: "A9", label: "奈奎斯特定理", group: "" },
  { code: "A10", label: "奈氏的 2W 与电平数", group: "" },
  { code: "A11", label: "香农定理", group: "" },
  { code: "A12", label: "信噪比与分贝", group: "" },
  { code: "A13", label: "两条定理的分工", group: "" },
  { code: "B1", label: "归零编码 RZ", group: "编码与调制" },
  { code: "B2", label: "非归零编码 NRZ", group: "" },
  { code: "B3", label: "反向不归零 NRZI", group: "" },
  { code: "B4", label: "曼彻斯特编码", group: "" },
  { code: "B5", label: "差分曼彻斯特", group: "" },
  { code: "B6", label: "ASK / FSK / PSK", group: "" },
  { code: "B7", label: "QAM 与星座图", group: "" },
];
