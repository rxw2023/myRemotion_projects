import { VO_DURATIONS, VO_LINES } from "./voDurations";

// ==========================================================================
// 时间轴：1350 帧 = 45.0s，120 BPM（1 拍 = 15 帧，1 小节 = 60 帧）
// 五场：问题 → 我做什么 → 三步 → 一个证据 → 落款
// 旁白逐句起点（全局帧）与配乐段落、画面切点共用这一份表。
// ==========================================================================

export const SCENES = [
  { id: "s0", start: 0, end: 345, no: "01", label: "打不开", tag: "问题" },
  { id: "s1", start: 345, end: 645, no: "02", label: "我做什么", tag: "查完整性级别" },
  { id: "s2", start: 645, end: 900, no: "03", label: "三步修好", tag: "怎么修" },
  { id: "s3", start: 900, end: 1155, no: "04", label: "一个证据", tag: "窗口回来了" },
  { id: "s4", start: 1155, end: 1350, no: "05", label: "落款", tag: "记住一句" },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

/** 转场遮罩的切点（= 每场起点） */
export const WIPE_AT = [345, 645, 900, 1155];

/** 旁白起点（全局帧）—— 与配乐脚本 VO_INTERVALS 保持一致 */
export const VO_START: Record<string, number> = {
  l00: 10, // DeepSeek Harness 双击打不开。                  → 84
  l01: 88, // 没窗口，没日志，没报错，只剩 exit 3。             → 214
  l02: 219, // 更怪的是：昨天还好好的，一重启就打不开。          → 335
  l03: 351, // 我查了它的完整性级别。                          → 408
  l04: 413, // 五档里，Medium 是正常，Low 是被降级。             → 508
  l05: 514, // 它的安装目录，被自己的沙箱盖成了 Low。            → 605
  l06: 651, // 三步修好：删掉 Everyone 拒绝项；                 → 726
  l07: 732, // 清掉沙箱账户；                                  → 779
  l08: 785, // 把标签抬回 Medium。                             → 832
  l09: 907, // 8192，Medium。                                  → 953
  l10: 960, // 主进程、渲染、GPU，全都起来了。                   → 1061
  l11: 1067, // 窗口回来了，exit 0。                            → 1132
  l12: 1160, // 记住：别把安装目录当 workspace。                 → 1231
  l13: 1240, // 双击没反应？先查完整性级别。                     → 1320
};

export interface VoTimed {
  id: string;
  text: string;
  start: number;
  dur: number;
  end: number;
}

export const VO_TIMED: VoTimed[] = VO_LINES.map((l) => {
  const start = VO_START[l.id] ?? 0;
  return { id: l.id, text: l.text, start, dur: l.durFrames, end: start + l.durFrames };
});

export const VO_DUR = VO_DURATIONS;

export const currentScene = (g: number) => SCENES.find((s) => g >= s.start && g < s.end) ?? SCENES[SCENES.length - 1];
