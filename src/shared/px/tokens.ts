// 亮色像素科技风 · 视觉 token（1920×1080 横版）
//
// 与 src/shared/b3b/tokens.ts 是两套并行的视觉语言，互不影响：
//   b3b  = 深灰底 + 缓动 + 细线，讲"结构"
//   px   = 浅灰方格纸 + 直角硬边 + 步进，讲"时序与位"
//
// 三条硬规矩（破坏其中一条就不像像素风了）：
//   1. 全部直角：border-radius 一律 0 或 2px，阴影是 4px 偏移的实心块，不是模糊；
//   2. 步进动效：元素按帧跳出来，不用缓动插值；
//   3. 棋盘格代替半透明灰：dither 是像素时代唯一的灰阶。

export const P = {
  paper: "#F2F5F8",
  paper2: "#E9EFF4",
  panel: "#FFFFFF",

  ink: "#12202B",
  ink2: "#3A4C5A",
  sub: "#66788A",
  faint: "#98A8B4",

  line: "#C6D3DD",
  line2: "#E4EBF1",
  grid: "rgba(18,32,43,0.05)",

  cyan: "#009FB0",
  magenta: "#DE3F73",
  amber: "#F0A800",
  amberInk: "#8F6200",
  indigo: "#4652C4",
  green: "#2B9550",

  cyanDim: "rgba(0,159,176,0.12)",
  magentaDim: "rgba(222,63,115,0.12)",
  amberDim: "rgba(240,168,0,0.14)",
  indigoDim: "rgba(70,82,196,0.12)",
  greenDim: "rgba(43,149,80,0.12)",
  inkDim: "rgba(18,32,43,0.05)",
} as const;

export const PF = {
  mono: "'Consolas','Cascadia Mono','Microsoft YaHei UI',monospace",
  cn: "'Microsoft YaHei UI','Microsoft YaHei','Noto Sans SC',sans-serif",
} as const;

/** 4px 实心投影（像素风的"立体"，不用模糊阴影） */
export const shadow = (color = "rgba(18,32,43,0.10)", d = 4) => `${d}px ${d}px 0 0 ${color}`;

/** 棋盘格底纹：像素时代唯一可靠的"半透明" */
export const dither = (color = "rgba(18,32,43,0.12)", cell = 4) => ({
  backgroundImage: `repeating-conic-gradient(${color} 0% 25%, transparent 0% 50%)`,
  backgroundSize: `${cell * 2}px ${cell * 2}px`,
});
