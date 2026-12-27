// 「虚拟存储器」视觉语言 —— 浅色工程笔记风的横版宽幅双栏版式。
// 色板与缓动工具已合并到 src/shared/notebook/tokens.ts，本片只保留画幅常量。
export * from "../shared/notebook/tokens";

/** 版心宽度：1920 − 72×2 */
export const W = 1776;

/** 内容区高度：1080 − 顶 52 − 底 196 − 页眉约 112 */
export const CONTENT_H = 716;

/** 本片总场景数（进度轨用） */
export const SCENE_TOTAL = 20;
