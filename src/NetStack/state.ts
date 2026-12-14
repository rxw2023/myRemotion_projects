export type NSView = "map" | "seven" | "funcs" | "e2e" | "models" | "pdu" | "domains" | "devices" | "protos" | "sum";

export interface NS {
  view: NSView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 16 个考点：按讲述顺序排 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "A1", label: "OSI 七层与口诀", group: "分层" },
  { code: "A2", label: "通信子网 / 资源子网", group: "" },
  { code: "A3", label: "七层各自的功能", group: "" },
  { code: "A4", label: "点到点 vs 端到端", group: "" },
  { code: "A5", label: "TCP/IP 四层与五层折中", group: "" },
  { code: "B1", label: "七层 PDU 名称", group: "数据单元" },
  { code: "B2", label: "封装与解封装", group: "" },
  { code: "C1", label: "冲突域", group: "设备" },
  { code: "C2", label: "广播域", group: "" },
  { code: "C3", label: "五设备层次表", group: "" },
  { code: "C4", label: "网桥 vs 交换机", group: "" },
  { code: "D1", label: "协议三要素", group: "协议" },
  { code: "D2", label: "应用层协议与端口", group: "" },
  { code: "D3", label: "传输层 TCP / UDP", group: "" },
  { code: "D4", label: "网络层协议", group: "" },
  { code: "D5", label: "链路层协议", group: "" },
];
