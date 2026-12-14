// 铜版画（Copperplate Engraving）· 横版 1920×1080
//
// 一套独立视觉语言，服务于《操作系统》章节合集。
// 核心不是"复古滤镜"，是三条物理事实：
//   1. 调子是线堆出来的，不是填色；
//   2. 每条线由雕刀推进，两端收细、中段最宽；
//   3. 颜色是印完之后手工上的透明水彩，永远压在墨下面。

export const W = 1920;
export const H = 1080;

/** 版痕（plate mark）：铜板压进纸里的那圈凹槽 */
export const PLATE = { x: 58, y: 46, w: 1804, h: 988 };
/** 框线（rule + hairline） */
export const RULE = { x: 78, y: 66, w: 1764, h: 948 };
/** 可排版区域 */
export const STAGE = { x: 110, y: 100, w: 1700, h: 880 };

export const P = {
  paper: "#F1E8D2",
  paperWarm: "#EADFC6",
  paperShade: "#DCCDAE",
  paperLight: "#F7F0DE",

  ink: "#1C1510",
  inkSoft: "#3B2C1F",
  inkFaint: "rgba(28,21,16,0.42)",
  inkHair: "rgba(28,21,16,0.26)",

  copper: "#B5793F",
  copperDark: "#7A4A22",
  copperDeep: "#4E2D14",
  copperLight: "#E9BC83",

  // 水彩：矿物与土色，最多一种主色
  ochre: "#B0793A",
  indigo: "#4A6B7C",
  rose: "#A4515C",
  olive: "#7C7A3E",
  verdigris: "#4E7F6E",
  madder: "#8E3B32",
  azurite: "#3F5F86",
} as const;

export const F = {
  /** 拉丁标题：Bodoni（Windows 自带 BT 版） */
  roman: "'Bodoni Bk BT','Bodoni MT','Didot',Georgia,serif",
  romanBold: "'Bodoni Bd BT','Bodoni MT',Georgia,serif",
  /** 中文标题：宋体最接近铜版上刻的汉字 */
  cn: "'SimSun','宋体','STSong',serif",
  /** 中文手写标注：楷体 */
  cnKai: "'KaiTi','楷体','STKaiti',serif",
  /** 拉丁手写：Freestyle Script */
  script: "'Freestyle Script','Ink Free',cursive",
  italic: "'Bodoni Bk BT','Bodoni MT',Georgia,serif",
} as const;

/** 胶片统一的墨色（一处可改） */
export const INK = P.ink;
