// ==========================================================================
// 《DeepSeek Harness 打不开》45s 五场 Explainer · 设计令牌
//
// 1920×1080 · 30fps · 120 BPM（1 拍 = 15 帧）· 45s = 1350 帧
// 语言：新粗野主义（neo-brutalism）—— 奶油纸底 + 墨黑粗边 + 硬投影（无模糊）
//       大色块 / 贴纸 / 倾斜 / 巨型数字；真实图标（DeepSeek / Electron /
//       Windows 11 文件夹与窗口 / Fluent 图标）。
// ==========================================================================

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const BPM = 120;
export const BEAT = 15; // 120 BPM @ 30fps
export const TOTAL_FRAMES = 1350; // 45.0s

export const K = {
  paper: "#F2ECDD",
  paper2: "#E7DEC6",
  ink: "#111111",
  ink2: "#2A2A2A",
  white: "#FFFFFF",

  // 品牌蓝（DeepSeek 蓝）+ 警示红 + 信号黄 + 完成绿
  blue: "#4D6BFE",
  blueDeep: "#2A43CC",
  red: "#FF4B3E",
  redDeep: "#C92A1F",
  yellow: "#FFD43B",
  yellowDeep: "#E0A800",
  mint: "#35E08F",
  mintDeep: "#0E9F5F",

  grey: "#C9C1AE",
  dim: "#6F6858",
} as const;

export const F = {
  /** 拉丁展示字：Arial Black（Windows 自带） */
  display: '"Arial Black", "Segoe UI Black", "Microsoft YaHei", sans-serif',
  /** 中文标题与正文：雅黑 Heavy（配描边加粗） */
  ui: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif',
  mono: '"Cascadia Mono", "JetBrains Mono", Consolas, "Courier New", monospace',
} as const;

/** 硬投影：新粗野主义的标志（不模糊、不透明） */
export const sh = (d = 10, c: string = K.ink) => `${d}px ${d}px 0 ${c}`;

/** 实色粗描边（把雅黑 Bold 再压重一档） */
export const stroke = (px = 2.5, c: string = K.ink) => `${px}px ${c}`;

export const SAFE = { x: 84, top: 112, bottom: 930 } as const;

/** 两位补零（tsconfig lib 不含 padStart） */
export const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
