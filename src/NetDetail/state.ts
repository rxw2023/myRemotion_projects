export type NDView = "why" | "ripfix" | "ospfpkt" | "area" | "bgppkt" | "bgpstate" | "outro";

export interface NS {
  view: NDView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 9 个补漏考点 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "F5a", label: "RIP 水平分割", group: "RIP 防环" },
  { code: "F5b", label: "RIP 毒性逆转", group: "" },
  { code: "F5c", label: "RIP 触发更新", group: "" },
  { code: "F8a", label: "OSPF 五种分组", group: "OSPF" },
  { code: "F8b", label: "Hello 与邻居状态", group: "" },
  { code: "F8c", label: "区域与骨干区域 0", group: "" },
  { code: "F8d", label: "LSA 类型 1 / 2 / 3", group: "" },
  { code: "F9a", label: "BGP 四种报文", group: "BGP" },
  { code: "F9b", label: "BGP 六个状态", group: "" },
];
