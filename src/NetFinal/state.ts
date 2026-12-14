export type NFView = "map" | "arp" | "dhcp" | "icmp" | "tools" | "rtable" | "forward" | "rip" | "ospf" | "nat" | "dev";

export interface NS {
  view: NFView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 37 个考点：按片子的讲述顺序排，左栏才能一条条往下勾 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "D1", label: "ARP：IP → MAC", group: "解析与配置" },
  { code: "D2", label: "ARP 四步流程", group: "" },
  { code: "D3", label: "ARP 缓存与老化", group: "" },
  { code: "D4", label: "跨网段 ARP（问网关）", group: "" },
  { code: "D5", label: "DHCP 与 DORA", group: "" },
  { code: "E1", label: "ICMP 定位", group: "差错报告" },
  { code: "E2", label: "差错报文五类", group: "" },
  { code: "E3", label: "查询报文三类", group: "" },
  { code: "E4", label: "ping", group: "" },
  { code: "E5", label: "traceroute", group: "" },
  { code: "F11", label: "路由表五个字段", group: "选路与转发" },
  { code: "F12", label: "最长前缀匹配", group: "" },
  { code: "F13", label: "默认路由 0.0.0.0/0", group: "" },
  { code: "F14", label: "分组转发五步", group: "" },
  { code: "F15", label: "转发改哪些字段", group: "" },
  { code: "F1", label: "路由 vs 转发", group: "" },
  { code: "F2", label: "静态 / 动态路由", group: "" },
  { code: "F3", label: "路由协议两个作用", group: "" },
  { code: "F4", label: "AS 与 IGP / EGP", group: "" },
  { code: "F5", label: "RIP：距离向量", group: "" },
  { code: "F6", label: "距离向量算法", group: "" },
  { code: "F7", label: "坏消息传得慢", group: "" },
  { code: "F8", label: "OSPF：链路状态", group: "" },
  { code: "F9", label: "BGP：路径向量", group: "" },
  { code: "F10", label: "RIP / OSPF / BGP 对比", group: "" },
  { code: "G1", label: "路由器组成", group: "设备与边界" },
  { code: "G2", label: "NAT 的作用", group: "" },
  { code: "G3", label: "NAT 表", group: "" },
  { code: "G4", label: "SNAT / DNAT", group: "" },
  { code: "G5", label: "私有地址三段", group: "" },
  { code: "G6", label: "路由器接口地址", group: "" },
  { code: "H1", label: "控制平面 / 数据平面", group: "新架构" },
  { code: "H2", label: "南北向接口", group: "" },
  { code: "H3", label: "流表四项", group: "" },
  { code: "B12", label: "IP 组播与 IGMP", group: "扩展" },
  { code: "C10", label: "IPv6", group: "" },
  { code: "C11", label: "移动 IP", group: "" },
];
