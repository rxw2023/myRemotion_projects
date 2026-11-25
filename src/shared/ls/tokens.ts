// ==========================================================================
// Living Screencast · 设计令牌
//
// 一套"假录屏"的语言：世界是高分辨率矢量 UI，只有吉祥物和它的道具是像素。
// 三种分辨率在这里共存，颜色也按这个分层：
//   · 桌面（wallpaper）—— 浅灰蓝，虚焦，永远不该抢戏
//   · 应用（BusLab）—— 白底 + 蓝灰层级，用产品自己的语义色
//   · 线仔（mascot）—— 一个 UI 里不存在的橙色，任何一帧里都能一眼找到
//
// 所有几何量都写在这里：DOM 和吉祥物的落脚点共用一个真源。
// 这不是"手摆坐标"，是没有 DOM 时的等价做法 —— 布局常量就是测量结果。
// ==========================================================================

export const FRAME = { w: 1920, h: 1080 } as const;

/** 窗口在桌面上的位置（帧坐标） */
export const WIN = { x: 96, y: 64, w: 1728, h: 952, title: 46, status: 34 } as const;

export const APP = {
  left: WIN.x,
  top: WIN.y + WIN.title,
  w: WIN.w,
  /** 工具栏（视图 tab） */
  bar: 44,
  rail: 56,
  panel: 320,
  insp: 392,
} as const;

export const CONTENT = {
  h: WIN.h - WIN.title - WIN.status, // 872
} as const;

/** 三栏 */
export const COL = {
  rail: { x: APP.left, w: APP.rail },
  list: { x: APP.left + APP.rail, w: APP.panel },
  canvas: { x: APP.left + APP.rail + APP.panel, w: WIN.w - APP.rail - APP.panel - APP.insp },
  insp: { x: APP.left + WIN.w - APP.insp, w: APP.insp },
} as const;

/** 画布可用区（去掉工具栏） */
export const STAGE = {
  x: COL.canvas.x,
  y: APP.top + APP.bar,
  w: COL.canvas.w,
  h: CONTENT.h - APP.bar,
} as const;

export const STATUS_Y = APP.top + CONTENT.h; // 状态栏顶边

/** 死线：字幕与吉祥物的禁入区 */
export const CAPTION = { y: 1024, h: 46 } as const;

// ==========================================================================
// 色板
// ==========================================================================
export const C = {
  // 桌面
  wall0: "#E7EDF6",
  wall1: "#D3DEEC",
  wallDot: "rgba(45, 68, 100, 0.10)",

  // 窗口
  win: "#FFFFFF",
  chrome: "#F5F7FA",
  chromeLine: "#E3E9F1",
  shadow: "rgba(24, 39, 61, 0.18)",

  // 文字
  ink: "#16202E",
  ink2: "#3B4A5C",
  ink3: "#6C7C90",
  ink4: "#9AA9BB",

  // 面
  row: "#F8FAFC",
  rowHi: "#EEF3FF",
  line: "#E4EAF2",
  line2: "#CFDAE8",

  // 语义
  addr: "#0EA5A0",
  addrBg: "#E6F7F5",
  data: "#2F6BFF",
  dataBg: "#EAF0FF",
  ctrl: "#8B5CF6",
  ctrlBg: "#F1ECFF",
  ok: "#16A34A",
  okBg: "#E8F7EE",
  warn: "#E8930C",
  warnBg: "#FEF3DF",
  bad: "#E5484D",

  // 吉祥物（UI 里不存在这个颜色）
  mInk: "#1B2230",
  mHelmet: "#FFC93C",
  mHelmet2: "#E8A81C",
  mSkin: "#FFCFA6",
  mVest: "#FF7A3C",
  mVest2: "#E2612A",
  mPants: "#3D4B5C",
  mGlove: "#FFFFFF",
  mCrate: "#0EA5A0",
  mCrate2: "#0B7F7B",
} as const;

export const F = {
  ui: '"Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  mono: '"JetBrains Mono", "Cascadia Mono", Consolas, "Courier New", monospace',
} as const;

// ==========================================================================
// 小工具
// ==========================================================================
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 帧到秒，30fps 下的记账用 */
export const sec = (s: number) => Math.round(s * 30);

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** 像素栅格：吉祥物所有位移都吸附到 2px */
export const snap = (v: number) => Math.round(v / 2) * 2;

/** 状态机：按帧取"最后一个到点的值" */
export const pick = <T,>(f: number, seq: [number, T][], init: T): T => {
  let v = init;
  for (const [at, val] of seq) if (f >= at) v = val;
  return v;
};

/** 0→1→0 的小脉冲 */
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t, 0, 1));

export const shadowWin = `0 2px 6px ${C.shadow}, 0 24px 70px rgba(24,39,61,0.22), 0 60px 140px rgba(24,39,61,0.10)`;
