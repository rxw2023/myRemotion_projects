export type DFView = "map" | "hamming" | "dist" | "stop" | "window" | "compare" | "mux" | "rand" | "cd" | "ca" | "lan";

export interface NS {
  view: DFView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 34 个考点：按讲述顺序排 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "C4", label: "海明码：校验位数量", group: "纠错编码" },
  { code: "C5", label: "海明码：计算与纠错", group: "" },
  { code: "C6", label: "海明距离", group: "" },
  { code: "C7", label: "编码集的检错 / 纠错能力", group: "" },
  { code: "D1", label: "ARQ 与 ACK 语义", group: "可靠传输" },
  { code: "D2", label: "停等协议", group: "" },
  { code: "D3", label: "GBN 回退 N 帧", group: "" },
  { code: "D4", label: "SR 选择性重传", group: "" },
  { code: "D5", label: "三者对比", group: "" },
  { code: "D6", label: "窗口大小限制", group: "" },
  { code: "D7", label: "帧编号逻辑", group: "" },
  { code: "D8", label: "信道利用率", group: "" },
  { code: "E1", label: "共享介质模型", group: "介质访问控制" },
  { code: "E2", label: "FDM / TDM / WDM", group: "" },
  { code: "E3", label: "CDM / CDMA", group: "" },
  { code: "E4", label: "ALOHA 18.4% / 36.8%", group: "" },
  { code: "E5", label: "CSMA 与三种坚持", group: "" },
  { code: "E6", label: "CSMA/CD 流程", group: "" },
  { code: "E7", label: "二进制指数退避", group: "" },
  { code: "E8", label: "最小帧长 ≥ 2τ×速率", group: "" },
  { code: "E9", label: "CSMA/CA 流程", group: "" },
  { code: "E10", label: "RTS/CTS 与 NAV", group: "" },
  { code: "E11", label: "SIFS / PIFS / DIFS", group: "" },
  { code: "E12", label: "802.11 帧的四个地址", group: "" },
  { code: "F1", label: "局域网三要素与三种实现", group: "局域网与设备" },
  { code: "F2", label: "10BASE5/2/T/FL", group: "" },
  { code: "F3", label: "以太网帧格式 64~1518", group: "" },
  { code: "F4", label: "802.11 帧格式", group: "" },
  { code: "F5", label: "VLAN", group: "" },
  { code: "F6", label: "HDLC 与 PPP", group: "" },
  { code: "G1", label: "MAC 地址 48 位", group: "" },
  { code: "G2", label: "交换机转发表与泛洪", group: "" },
  { code: "G3", label: "三种交换方式", group: "" },
  { code: "G4", label: "网桥 vs 交换机", group: "" },
];
