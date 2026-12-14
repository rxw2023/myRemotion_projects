export type NSView = "stack" | "addr" | "special" | "class" | "cidr" | "subnet" | "agg" | "header" | "frag" | "ttl";

export interface NS {
  view: NSView;
  /** 当前讲到第几句（cue index），视图内部按它分步揭示 */
  step?: number;
  /** 子网划分的两种走法 */
  mode?: "vlsm" | "flsm";
  status?: string;
  /** 通用高亮索引（分类 / 字段 / 分片） */
  hot?: number;
  /** 左栏清单已勾选的考点数（全局累计，不随幕重置） */
  done?: number;
}

/** 本集 21 个考点：左栏清单，讲一条勾一条 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "A1", label: "网络层的五个功能", group: "总述" },
  { code: "B1", label: "32 位 / 点分十进制", group: "编址" },
  { code: "B2", label: "网络号 · 主机号", group: "" },
  { code: "B3", label: "特殊地址", group: "" },
  { code: "B4", label: "分类寻址 A~E", group: "" },
  { code: "B5", label: "分类寻址的毛病", group: "" },
  { code: "B6", label: "CIDR / 前缀长度", group: "" },
  { code: "B7", label: "子网掩码", group: "" },
  { code: "B8", label: "子网划分（借位）", group: "" },
  { code: "B9", label: "VLSM 变长划分", group: "" },
  { code: "B10", label: "FLSM 定长划分", group: "" },
  { code: "B11", label: "子网聚合", group: "" },
  { code: "C1", label: "首部 20 字节", group: "首部与分片" },
  { code: "C2", label: "IHL 以 4B 为单位", group: "" },
  { code: "C3", label: "协议号 6 / 17", group: "" },
  { code: "C4", label: "为什么分片（MTU）", group: "" },
  { code: "C5", label: "ID · 偏移 · MF / DF", group: "" },
  { code: "C6", label: "分片计算", group: "" },
  { code: "C7", label: "分片两条约束", group: "" },
  { code: "C8", label: "首部校验和", group: "" },
  { code: "C9", label: "TTL", group: "" },
];
