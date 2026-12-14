export type PSView = "map" | "circuit" | "packet" | "spacetime" | "calc" | "vc" | "dev";

export interface NS {
  view: PSView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 10 个考点：按讲述顺序排 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "C1", label: "电路交换三阶段", group: "三种交换" },
  { code: "C2", label: "报文交换与存储转发", group: "" },
  { code: "C3", label: "分组交换", group: "" },
  { code: "C4", label: "三种方式的时空图", group: "" },
  { code: "C5", label: "分组交换的传输时间", group: "" },
  { code: "C6", label: "数据报 vs 虚电路", group: "两种服务" },
  { code: "D1", label: "集线器", group: "物理层设备" },
  { code: "D2", label: "中继器", group: "" },
  { code: "D3", label: "网卡与 MAC 地址", group: "" },
  { code: "D4", label: "传输介质", group: "" },
];
