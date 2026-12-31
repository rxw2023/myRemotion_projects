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
  { f: 215, name: "whoosh", vol: 0.35 },

  // ---- S1 查完整性级别 ----
  { f: 234, name: "pop", vol: 0.4 },
  { f: 246, name: "stamp", vol: 0.6 },
  { f: 254, name: "pop", vol: 0.4 },
  { f: 300, name: "whoosh", vol: 0.4 },
  { f: 330, name: "whoosh_down", vol: 0.35 },
  { f: 344, name: "stamp", vol: 0.95 },
  { f: 344, name: "chime_low", vol: 0.35 },
  { f: 352, name: "pop", vol: 0.4 },
  { f: 380, name: "whoosh", vol: 0.35 },

  // ---- S2 三步 ----
  { f: 398, name: "pop", vol: 0.5 },
  { f: 470, name: "stamp", vol: 0.8 },
  { f: 472, name: "chime", vol: 0.3 },
  { f: 490, name: "pop", vol: 0.5 },
  { f: 524, name: "stamp", vol: 0.8 },
  { f: 526, name: "chime", vol: 0.3 },
  { f: 540, name: "pop", vol: 0.5 },
  { f: 572, name: "stamp", vol: 0.8 },
  { f: 574, name: "chime", vol: 0.36 },
  { f: 590, name: "whoosh", vol: 0.35 },

  // ---- S3 一个证据 ----
  { f: 605, name: "tick", vol: 0.45 },
  { f: 606, name: "whoosh", vol: 0.3 },
  { f: 646, name: "stamp", vol: 0.85 },
  { f: 652, name: "sparkle", vol: 0.4 },
  { f: 680, name: "win", vol: 0.55 },
  { f: 684, name: "pop", vol: 0.45 },
  { f: 700, name: "pop", vol: 0.45 },
  { f: 702, name: "tick", vol: 0.4 },
  { f: 724, name: "stamp", vol: 0.72 },
  { f: 726, name: "chime", vol: 0.35 },
  { f: 770, name: "whoosh", vol: 0.35 },

  // ---- S4 落款 ----
  { f: 800, name: "tick", vol: 0.38 },
  { f: 811, name: "tick", vol: 0.38 },
  { f: 822, name: "tick", vol: 0.38 },
  { f: 833, name: "tick", vol: 0.38 },
  { f: 856, name: "impact_big", vol: 0.85 },
  { f: 860, name: "sparkle", vol: 0.4 },
  { f: 878, name: "swish", vol: 0.4 },
];
