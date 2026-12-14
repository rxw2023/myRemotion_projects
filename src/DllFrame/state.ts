export type DLLView = "stack" | "count" | "char" | "bit" | "viol" | "parity" | "mod2" | "crcTx" | "crcRx";

export interface NS {
  view: DLLView;
  /** 当前讲到第几句（cue index），视图按它分步揭示 */
  step?: number;
  /** 左栏已勾选的考点数 */
  done?: number;
  status?: string;
  hot?: number;
}

/** 本集 8 个考点 */
export const KPS: { code: string; label: string; group?: string }[] = [
  { code: "A1", label: "链路层的五个功能 · 帧", group: "总述" },
  { code: "B1", label: "字符计数法", group: "组帧" },
  { code: "B2", label: "首尾定界字符法", group: "" },
  { code: "B3", label: "零比特填充法", group: "" },
  { code: "B4", label: "违规编码法", group: "" },
  { code: "C1", label: "奇偶校验", group: "差错控制" },
  { code: "C2", label: "CRC · 模 2 除法", group: "" },
  { code: "C3", label: "CRC 生成与校验", group: "" },
];
