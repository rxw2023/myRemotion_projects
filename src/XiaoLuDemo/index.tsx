import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CUES, TOTAL_FRAMES } from "./timings";

export { TOTAL_FRAMES };

// ==================== 角色素材（分层） ====================
// 身体底图永远不动；表情只切脸部椭圆补丁，挥手只切手臂区域补丁，嘴型再叠一层。
// 这样避免整图重绘带来的细微差异在交叉淡化时造成全身闪烁。

type Emotion = "neutral" | "smile" | "serious" | "think" | "happy" | "surprised";
type FacePatchEmotion = Exclude<Emotion, "neutral">;
type Mouth = "closed" | "slight" | "wide" | "round";

const FACE_PATCHED: FacePatchEmotion[] = ["smile", "serious", "think", "happy", "surprised"];
/** 这几种表情的底图是闭嘴/小嘴，才允许叠嘴型层；smile / happy / surprised 自带嘴型 */
const CLOSED_MOUTH_EMOTIONS = new Set<Emotion>(["neutral", "serious", "think"]);

const BODY_SRC = staticFile("shared/earth-girl/expr/neutral.png");
const BODY_ARMLESS_SRC = staticFile("shared/earth-girl/base/armless.png");
const BODY_ARMLESS_FULL_SRC = staticFile("shared/earth-girl/base/armless_full.png");
const EYE_SRC = staticFile("shared/earth-girl/face/blink.png");
const faceSrc = (e: FacePatchEmotion) => staticFile(`shared/earth-girl/face/${e}.png`);
const mouthSrc = (m: Exclude<Mouth, "closed">) => staticFile(`shared/earth-girl/mouth/${m}.png`);

/** 静态通用姿势：思考托腮 / 摊手提问 / 指向左侧 / 竖食指强调（局部窗口补丁，叠在无手底图上） */
type StaticPose = "think" | "ask" | "point" | "finger";
const POSE_SRC: Record<StaticPose, string> = {
  think: staticFile("shared/earth-girl/pose/think.png"),
  ask: staticFile("shared/earth-girl/pose/ask.png"),
  point: staticFile("shared/earth-girl/pose/point.png"),
  finger: staticFile("shared/earth-girl/pose/finger.png"),
};

const layerStyle = (opacity = 1): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  opacity,
});

// ==================== 开场 / 结尾挥手（翻转书 sprite 帧） ====================
// 精灵图思路：precompute 16 帧挥手动效（局部柔变形，绕手腕 11° 正弦摆动），
// 播放时按帧号翻页；不抠图、不补色、不交叉淡化 → 没有修改痕迹、不闪烁。

const WAVE_FRAME_COUNT = 54;
const waveFrameSrc = (k: number) => staticFile(`shared/earth-girl/wave/frames/f${k < 10 ? `0${k}` : k}.png`);

/** 挥手动画帧覆盖的源图窗口（x, y, w, h；源图 1728×2368） */
const WAVE_WINDOW = { x: 400, y: 865, w: 230, h: 250 };
const WAVE_LAYER_STYLE: React.CSSProperties = {
  position: "absolute",
  left: `${(WAVE_WINDOW.x / 1728) * 100}%`,
  top: `${(WAVE_WINDOW.y / 2368) * 100}%`,
  width: `${(WAVE_WINDOW.w / 1728) * 100}%`,
  height: `${(WAVE_WINDOW.h / 2368) * 100}%`,
};

/** 开场打招呼与结尾道别各挥一次手；窗口内按整周期播放，首尾都停在 0° 帧 */
const WAVE_WINDOWS = [
  { from: 0, to: CUES[0].end + 2 },
  { from: CUES[4].start, to: TOTAL_FRAMES },
];

function wavePhaseAt(frame: number): number | null {
  for (const w of WAVE_WINDOWS) {
    if (frame < w.from || frame >= w.to) continue;
    const local = frame - w.from;
    const playable = Math.floor((w.to - w.from) / WAVE_FRAME_COUNT) * WAVE_FRAME_COUNT;
    if (local < playable) return local % WAVE_FRAME_COUNT;
    return null;
  }
  return null;
}

/** 静态姿势时间表：演示片（自我介绍）不使用；后续科普视频在分镜里按文案切换姿势 */
const POSE_SCHEDULE: { from: number; pose: StaticPose | null }[] = [];

function poseAt(frame: number): StaticPose | null {
  let cur: StaticPose | null = null;
  for (const p of POSE_SCHEDULE) {
    if (frame >= p.from) cur = p.pose;
  }
  return cur;
}

// ==================== 表演节拍 ====================

interface Beat {
  start: number;
  emotion: Emotion;
}

/** 情绪只跟文案结构走：打招呼 → 介绍形象 → 讲披风 → 认真承诺 → 道别 */
const BEATS: Beat[] = [
  { start: 0, emotion: "happy" },
  { start: CUES[1].start, emotion: "smile" },
  { start: CUES[2].start, emotion: "neutral" },
  { start: CUES[3].start, emotion: "serious" },
  { start: CUES[4].start, emotion: "happy" },
];

const XF = 8; // 表情交叉淡化帧数

/** 眨眼时刻（开眼表情时的 3 帧闭眼，happy 自带闭眼不触发） */
const BLINK_STARTS = [138, 205, 285, 360, 408];
const BLINK_LEN = 3;

function beatAt(frame: number) {
  let cur = 0;
  for (let i = 0; i < BEATS.length; i++) {
    if (frame >= BEATS[i].start) cur = i;
  }
  const t =
    cur === 0
      ? 1
      : interpolate(frame, [BEATS[cur].start, BEATS[cur].start + XF], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return { cur, prev: cur > 0 ? cur - 1 : -1, t };
}

// ==================== 嘴型轨道（由文案确定性生成） ====================

const PUNCT = new Set(["，", "。", "？", "！", "、", "：", "；", "…", "—"]);

function hash(n: number) {
  let x = (n ^ 61) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  x = Math.imul(x, 9) >>> 0;
  x = (x ^ (x >>> 4)) >>> 0;
  x = Math.imul(x, 0x27d4eb2d) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  return x;
}

/** 返回当前帧的嘴型：每个汉字约 4~7 帧一切，标点闭合，句首句尾归零 */
function mouthAt(frame: number): Mouth {
  const cueIndex = CUES.findIndex((c) => frame >= c.start && frame <= c.end);
  if (cueIndex < 0) return "closed";
  const c = CUES[cueIndex];
  const local = frame - c.start;
  const len = c.end - c.start;
  if (local < 2 || local > len - 3) return "closed";
  const chars = Array.from(c.text);
  const idx = Math.min(chars.length - 1, Math.floor((local / len) * chars.length));
  const ch = chars[idx];
  if (PUNCT.has(ch)) return "closed";
  const r = hash(cueIndex * 131 + idx * 17 + ch.codePointAt(0)!) % 100;
  if (r < 12) return "closed";
  if (r < 58) return "slight";
  if (r < 80) return "round";
  return "wide";
}

// ==================== 画面文案 ====================

const C1 = CUES[1];
const C1_LEN = C1.end - C1.start;

/** 形象三层：红发=地核 / 蓝裙=海陆 / 白披风=大气，随讲解逐张入场 */
const KEY_POINTS = [
  { at: C1.start + Math.round(C1_LEN * 0.36), no: "01", title: "红发 · 地核", desc: "火红的头发是滚烫的内核" },
  { at: C1.start + Math.round(C1_LEN * 0.7), no: "02", title: "蓝裙 · 海陆", desc: "海蓝裙上是陆地与海洋" },
  { at: CUES[2].start + 4, no: "03", title: "白披风 · 大气", desc: "白披风是大气层与云朵" },
];

const COLORS = {
  ink: "#0F172A",
  sub: "#5B6B84",
  blue: "#2563EB",
  red: "#EF4444",
  line: "#DBEAFE",
};

const fill: React.CSSProperties = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
};

// ==================== 组件 ====================

export const XiaoLuDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { cur, prev, t } = beatAt(frame);
  const domEmotion = BEATS[cur].emotion;
  const prevEmotion = prev >= 0 ? BEATS[prev].emotion : null;
  const mouth = mouthAt(frame);
  const mouthOn = mouth !== "closed" && CLOSED_MOUTH_EMOTIONS.has(domEmotion);
  const wavePhase = wavePhaseAt(frame);
  const pose = poseAt(frame);
  // 挥手只需擦掉「手」（前臂保留）；静态姿势需要整条旧手臂都消失
  const baseSrc = wavePhase !== null ? BODY_ARMLESS_SRC : pose !== null ? BODY_ARMLESS_FULL_SRC : BODY_SRC;
  const blinking = domEmotion !== "happy" && BLINK_STARTS.some((s) => frame >= s && frame < s + BLINK_LEN);

  // ---- 角色入场：弹簧滑入 + 淡入；落位后保持完全静止（只有挥手帧、表情、嘴型在变） ----
  const enter = spring({ frame, fps, config: { damping: 15, mass: 0.8, stiffness: 110 } });
  const settled = enter >= 0.999;
  const enterT = Math.min(1, enter);

  // ---- 幕布装饰环 ----
  const ringRot = frame * 0.25;

  // ---- 字幕：当前 cue，带 4 帧进出 ----
  const activeCue = (() => {
    for (let i = CUES.length - 1; i >= 0; i--) {
      const c = CUES[i];
      if (frame >= c.start - 4 && frame <= c.end + 4) return c;
    }
    return null;
  })();
  const subOpacity = activeCue
    ? interpolate(
        frame,
        [activeCue.start - 4, activeCue.start, activeCue.end, activeCue.end + 4],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  // ---- 标题入场 ----
  const titleSpring = spring({ frame: frame - 6, fps, config: { damping: 18, mass: 0.9, stiffness: 90 } });

  return (
    <AbsoluteFill
      style={{
        ...fill,
        background: "linear-gradient(135deg, #F8FAFF 0%, #EDF3FF 48%, #DBEAFF 100%)",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("xiao-lu-demo/s00.wav")} />

      {/* 点阵底纹 */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(148, 180, 235, 0.55) 1.6px, transparent 1.6px)",
          backgroundSize: "34px 34px",
          opacity: 0.45,
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.25) 100%)",
        }}
      />

      {/* 右侧圆环装饰 */}
      <svg width={760} height={760} viewBox="0 0 760 760" style={{ position: "absolute", right: -40, top: 120 }}>
        <circle cx={380} cy={380} r={300} fill="none" stroke="#93C5FD" strokeWidth={1.5} opacity={0.35} />
        <circle cx={380} cy={380} r={242} fill="none" stroke="#BBD4FB" strokeWidth={1.5} opacity={0.5} />
        <circle cx={380} cy={380} r={186} fill="rgba(219,234,254,0.45)" />
        <g transform={`rotate(${ringRot} 380 380)`}>
          <circle cx={380} cy={380} r={270} fill="none" stroke="#60A5FA" strokeWidth={2} strokeDasharray="4 16" opacity={0.55} />
        </g>
        <circle cx={380} cy={110} r={9} fill={COLORS.red} />
        <circle cx={640} cy={470} r={7} fill={COLORS.blue} opacity={0.85} />
        <circle cx={120} cy={520} r={5} fill="#60A5FA" opacity={0.7} />
      </svg>

      {/* 左侧文案区 */}
      <div style={{ position: "absolute", left: 110, top: 92, width: 1060 }}>
        {/* 栏目标签 */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 24px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.86)",
            border: `1px solid ${COLORS.line}`,
            boxShadow: "0 8px 24px rgba(37, 99, 235, 0.08)",
            fontSize: 26,
            fontWeight: 600,
            color: COLORS.blue,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 999, background: COLORS.red }} />
          小陆 · 知识科普
          <span style={{ color: "#9DB2D4", fontWeight: 400 }}>VOL. 01</span>
        </div>

        {/* 主标题 */}
        <div
          style={{
            marginTop: 36,
            fontSize: 96,
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1.16,
            color: COLORS.ink,
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 26}px)`,
          }}
        >
          认识一下，我是<span style={{ color: COLORS.blue }}>小陆</span>
        </div>

        {/* 副标题 */}
        <div style={{ marginTop: 18, fontSize: 30, color: COLORS.sub, opacity: titleSpring * 0.95 }}>
          红发是地核，蓝裙是海陆，白披风是大气
        </div>

        {/* 三个形象关键词卡 */}
        <div style={{ marginTop: 58, display: "flex", gap: 22 }}>
          {KEY_POINTS.map((p) => {
            const s = spring({ frame: frame - p.at, fps, config: { damping: 16, mass: 0.8, stiffness: 120 } });
            return (
              <div
                key={p.no}
                style={{
                  flex: 1,
                  padding: "24px 24px 26px",
                  borderRadius: 20,
                  background: "rgba(255,255,255,0.92)",
                  border: `1px solid ${COLORS.line}`,
                  boxShadow: "0 14px 34px rgba(37, 99, 235, 0.09)",
                  opacity: interpolate(s, [0, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                  transform: `translateY(${(1 - s) * 34}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: COLORS.blue,
                      color: "#fff",
                      fontSize: 22,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {p.no}
                  </span>
                  <span style={{ fontSize: 30, fontWeight: 700, color: COLORS.ink }}>{p.title}</span>
                </div>
                <div style={{ marginTop: 16, fontSize: 24, lineHeight: 1.45, color: COLORS.sub }}>{p.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 角色：中性原图 + 挥手帧（仅覆盖局部窗口、边缘与原图逐像素一致）+ 脸部补丁 + 嘴型 */}
      <div
        style={{
          position: "absolute",
          right: 80,
          bottom: 6,
          height: 830,
          aspectRatio: "1728 / 2368",
          transform: settled ? undefined : `translateX(${(1 - enter) * 90}px)`,
          opacity: enterT,
        }}
      >
        <Img src={baseSrc} style={layerStyle()} />

        {wavePhase !== null && <Img src={waveFrameSrc(wavePhase)} style={WAVE_LAYER_STYLE} />}

        {pose !== null && pose !== "think" && <Img src={POSE_SRC[pose]} style={layerStyle()} />}

        {FACE_PATCHED.map((e) => {
          let opacity = 0;
          if (e === domEmotion) opacity = t;
          else if (e === prevEmotion) opacity = 1 - t;
          if (opacity <= 0.001) return null;
          return <Img key={e} src={faceSrc(e)} style={layerStyle(opacity)} />;
        })}

        {blinking && <Img src={EYE_SRC} style={layerStyle()} />}

        {mouthOn && <Img src={mouthSrc(mouth)} style={layerStyle()} />}

        {/* 思考姿势的手托在下巴处，画在表情与嘴型之上，保证手在脸前 */}
        {pose === "think" && <Img src={POSE_SRC.think} style={layerStyle()} />}
      </div>

      {/* 字幕条 */}
      {activeCue && (
        <div
          style={{
            position: "absolute",
            left: 110,
            bottom: 54,
            maxWidth: 980,
            padding: "18px 32px",
            borderRadius: 18,
            background: "rgba(255,255,255,0.94)",
            border: `1px solid ${COLORS.line}`,
            boxShadow: "0 12px 32px rgba(37, 99, 235, 0.10)",
            fontSize: 34,
            fontWeight: 500,
            lineHeight: 1.45,
            color: COLORS.ink,
            opacity: subOpacity,
            transform: `translateY(${(1 - subOpacity) * 8}px)`,
          }}
        >
          {activeCue.text}
        </div>
      )}

      {/* 右下角小进度条 */}
      <div style={{ position: "absolute", right: 96, bottom: 52, display: "flex", gap: 10 }}>
        {CUES.map((c, i) => (
          <span
            key={i}
            style={{
              width: frame >= c.start && frame <= c.end ? 26 : 10,
              height: 10,
              borderRadius: 999,
              background: frame >= c.start && frame <= c.end ? COLORS.blue : "#BFD3F5",
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
