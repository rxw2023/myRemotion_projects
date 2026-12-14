export type AppView = "map" | "cs" | "dns" | "resolve" | "dnscache" | "ftp" | "mail" | "format" | "http" | "conn" | "cookie";

export interface NS {
  view: AppView;
  step?: number;
  done?: number;
  status?: string;
}

/** 本集 19 个考点：按讲述顺序排 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "A1", label: "C/S 模型", group: "应用模型" },
  { code: "A2", label: "P2P 模型", group: "" },
  { code: "B1", label: "层次域名空间", group: "DNS" },
  { code: "B2", label: "四类域名服务器", group: "" },
  { code: "B3", label: "递归 vs 迭代", group: "" },
  { code: "B4", label: "DNS 缓存与 TTL", group: "" },
  { code: "C1", label: "控制连接 / 数据连接", group: "FTP" },
  { code: "C2", label: "主动模式 / 被动模式", group: "" },
  { code: "C3", label: "ASCII / 二进制", group: "" },
  { code: "D1", label: "邮件的三个部分", group: "电子邮件" },
  { code: "D2", label: "SMTP 推 / POP3 拉", group: "" },
  { code: "D3", label: "邮件格式", group: "" },
  { code: "D4", label: "MIME 三能力", group: "" },
  { code: "E1", label: "WWW 三件套", group: "万维网" },
  { code: "E2", label: "HTTP 无状态", group: "" },
  { code: "E3", label: "方法与状态码", group: "" },
  { code: "E4", label: "长连接 / 短连接", group: "" },
  { code: "E5", label: "流水线与队头阻塞", group: "" },
  { code: "E6", label: "Cookie", group: "" },
];
