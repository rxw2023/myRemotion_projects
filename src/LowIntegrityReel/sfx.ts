// ==========================================================================
// 音效点位（全局帧）—— 与画面击打、旁白、配乐节拍同表
// 文件名对应 public/low-integrity-reel/sfx/<name>.wav
// ==========================================================================
export type SfxName =
  | "click"
  | "tick"
  | "pop"
  | "whoosh"
  | "whoosh_down"
  | "stamp"
  | "impact"
  | "impact_big"
  | "glass"
  | "rip"
  | "chime"
  | "chime_low"
  | "sparkle"
  | "win"
  | "riser"
  | "error"
  | "swish"
  | "thud";

export interface SfxCue {
  f: number;
  name: SfxName;
  vol: number;
}

export const SFX_CUES: SfxCue[] = [
  // ---- S0 打不开 ----
  { f: 20, name: "click", vol: 0.6 },
  { f: 30, name: "click", vol: 0.6 },
  { f: 44, name: "pop", vol: 0.45 },
  { f: 64, name: "swish", vol: 0.35 },
  { f: 101, name: "tick", vol: 0.5 },
  { f: 127, name: "tick", vol: 0.5 },
  { f: 153, name: "tick", vol: 0.5 },
  { f: 178, name: "whoosh", vol: 0.4 },
  { f: 182, name: "impact", vol: 0.92 },
  { f: 221, name: "whoosh", vol: 0.35 },
  { f: 278, name: "stamp", vol: 0.8 },
  { f: 280, name: "chime_low", vol: 0.3 },
  { f: 335, name: "whoosh", vol: 0.35 },

  // ---- S1 查完整性级别：五档阶梯 → 等级证 + 盖章 ----
  { f: 354, name: "pop", vol: 0.4 },
  { f: 414, name: "tick", vol: 0.4 },
  { f: 428, name: "tick", vol: 0.4 },
  { f: 442, name: "tick", vol: 0.4 },
  { f: 446, name: "pop", vol: 0.45 },
  { f: 470, name: "stamp", vol: 0.7 },
  { f: 472, name: "chime_low", vol: 0.3 },
  { f: 508, name: "whoosh_down", vol: 0.35 },
  { f: 514, name: "stamp", vol: 0.6 },
  { f: 522, name: "pop", vol: 0.45 },
  { f: 554, name: "whoosh_down", vol: 0.35 },
  { f: 572, name: "stamp", vol: 0.95 },
  { f: 572, name: "chime_low", vol: 0.35 },
  { f: 580, name: "pop", vol: 0.4 },
  { f: 635, name: "whoosh", vol: 0.35 },

  // ---- S2 三步 ----
  { f: 651, name: "pop", vol: 0.5 },
  { f: 710, name: "stamp", vol: 0.8 },
  { f: 712, name: "chime", vol: 0.3 },
  { f: 732, name: "pop", vol: 0.5 },
  { f: 766, name: "stamp", vol: 0.8 },
  { f: 768, name: "chime", vol: 0.3 },
  { f: 785, name: "pop", vol: 0.5 },
  { f: 818, name: "stamp", vol: 0.8 },
  { f: 820, name: "chime", vol: 0.36 },
  { f: 828, name: "pop", vol: 0.5 },
  { f: 830, name: "chime", vol: 0.35 },
  { f: 890, name: "whoosh", vol: 0.35 },

  // ---- S3 一个证据 ----
  { f: 905, name: "tick", vol: 0.45 },
  { f: 906, name: "whoosh", vol: 0.3 },
  { f: 936, name: "stamp", vol: 0.85 },
  { f: 942, name: "sparkle", vol: 0.4 },
  { f: 962, name: "win", vol: 0.55 },
  { f: 964, name: "pop", vol: 0.45 },
  { f: 982, name: "pop", vol: 0.45 },
  { f: 1000, name: "pop", vol: 0.45 },
  { f: 1066, name: "stamp", vol: 0.8 },
  { f: 1068, name: "pop", vol: 0.4 },
  { f: 1068, name: "tick", vol: 0.4 },
  { f: 1098, name: "stamp", vol: 0.72 },
  { f: 1100, name: "chime", vol: 0.35 },
  { f: 1145, name: "whoosh", vol: 0.35 },

  // ---- S4 落款 ----
  { f: 1186, name: "tick", vol: 0.36 },
  { f: 1193, name: "tick", vol: 0.36 },
  { f: 1200, name: "tick", vol: 0.36 },
  { f: 1207, name: "tick", vol: 0.36 },
  { f: 1232, name: "whoosh", vol: 0.3 },
  { f: 1240, name: "pop", vol: 0.5 },
  { f: 1252, name: "pop", vol: 0.35 },
  { f: 1262, name: "swish", vol: 0.35 },
  { f: 1270, name: "pop", vol: 0.45 },
  { f: 1272, name: "chime", vol: 0.3 },
  { f: 1296, name: "impact_big", vol: 0.85 },
  { f: 1300, name: "sparkle", vol: 0.4 },
];
