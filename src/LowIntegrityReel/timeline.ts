import { VO_DURATIONS, VO_LINES } from "./voDurations";

// ==========================================================================
// 时间轴：900 帧 = 30.0s，120 BPM（1 拍 = 15 帧，1 小节 = 60 帧）
// 五场：问题 → 我做什么 → 三步 → 一个证据 → 落款
// 旁白逐句起点（全局帧）与配乐段落、画面切点共用这一份表。
// ==========================================================================

export const SCENES = [
  { id: "s0", start: 0, end: 225, no: "01", label: "打不开", tag: "问题" },
  { id: "s1", start: 225, end: 390, no: "02", label: "我做什么", tag: "查完整性级别" },
  { id: "s2", start: 390, end: 600, no: "03", label: "三步修好", tag: "怎么修" },
  { id: "s3", start: 600, end: 780, no: "04", label: "一个证据", tag: "窗口回来了" },
  { id: "s4", start: 780, end: 900, no: "05", label: "落款", tag: "记住一句" },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

/** 转场遮罩的切点（= 每场起点） */
export const WIPE_AT = [225, 390, 600, 780];

/** 旁白起点（全局帧）—— 与配乐脚本 VO_INTERVALS 保持一致 */
export const VO_START: Record<string, number> = {
  l00: 12, // DeepSeek Harness 双击打不开。        → 82
  l01: 88, // 没窗口，没日志，没报错，只剩 exit 3。 → 213
  l02: 232, // 我查了它的完整性级别。              → 289
  l03: 296, // 安装目录被自己的沙箱，盖成了 Low。   → 378
  l04: 398, // 三步修好：删掉 Everyone 拒绝项；      → 482
  l05: 490, // 清掉沙箱账户；                      → 533
  l06: 540, // 把标签抬回 Medium。                  → 587
  l07: 610, // 8192，Medium。                      → 670
  l08: 678, // 窗口回来了，exit 0。                 → 742
  l09: 786, // 记住：别把安装目录当 workspace。      → 869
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
