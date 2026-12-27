// 「浅色工程笔记」公共令牌 —— 由四期同源 tokens.ts 合并而来：
//   《整数与浮点数表示》《数据的表示 · 第二期（运算电路与类型转换）》
//   《TCP 可靠传输》《虚拟存储器》。
// 风格特征：浅灰方格纸底、细线、圆角、柔和投影、单色高亮；
// 强调色只用来区分语义，与 Neo-Brutalism（粗黑边 + 硬投影 + 无圆角）互斥。
//
// 画幅常量（版心宽 W、内容区高 CONTENT_H、场景数 SCENE_TOTAL）因片而异，
// 留在各集 src/<Name>/tokens.ts 里，本文件只放全体共享的部分。

export const T = {
  bg: "#F4F6F9",
  panel: "#FFFFFF",
  ink: "#141A22",
  ink2: "#3B4654",
  sub: "#6B7684",
  faint: "#9AA5B2",
  line: "#E2E7EE",
  grid: "#E7EBF2",

  blue: "#2F62F5",
  blueSoft: "#E9EFFF",
  amber: "#F0A32B",
  amberSoft: "#FFF3DE",
  green: "#0E9F6E",
  greenSoft: "#E4F7EF",
  red: "#DE4A3F",
  redSoft: "#FDEAE7",
  purple: "#7050F0",
  purpleSoft: "#EEEAFF",
  cyan: "#0C8FA8",
  cyanSoft: "#E2F4F8",

  mono: "'JetBrains Mono', 'DM Mono', Consolas, 'Courier New', monospace",
  cn: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
} as const;

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
