import React from "react";
import {
  AbsoluteFill,
  Img,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// 小陆 · 通用姿势库展示：挥手 / 思考 / 提问 / 指向 / 强调
// 姿势全部叠在「无手底图 + 局部补丁帧」上，角色其余部分完全复用同一底图，不会闪烁。

type ShowcasePose = "wave" | "think" | "ask" | "point" | "finger";

const BODY_SRC = staticFile("shared/earth-girl/base/armless.png");
const BODY_ARMLESS_FULL_SRC = staticFile("shared/earth-girl/base/armless_full.png");
const SMILE_SRC = staticFile("shared/earth-girl/face/smile.png");
const EYE_SRC = staticFile("shared/earth-girl/face/blink.png");
const poseSrc = (p: Exclude<ShowcasePose, "wave">) => staticFile(`shared/earth-girl/pose/${p}.png`);
const waveFrameSrc = (k: number) => staticFile(`shared/earth-girl/wave/frames/f${k < 10 ? `0${k}` : k}.png`);

const WAVE_WINDOW = { x: 400, y: 865, w: 230, h: 250 };
const WAVE_FRAME_COUNT = 54;

const SEGMENTS: { pose: ShowcasePose; len: number; title: string; tag: string; desc: string }[] = [
  { pose: "wave", len: 58, title: "挥手", tag: "开场 · 道别", desc: "手掌立在脸侧轻轻摆动，配合眨眼更像真人" },
  { pose: "think", len: 40, title: "思考", tag: "设问 · 停顿", desc: "手托下巴，适合抛出问题前的思考停顿" },
  { pose: "ask", len: 40, title: "提问", tag: "互动 · 反问", desc: "摊手掌心向上，像在问观众「你觉得呢？」" },
  { pose: "point", len: 40, title: "指向", tag: "讲解 · 引导", desc: "食指指向左侧内容区，引导观众看要点" },
  { pose: "finger", len: 46, title: "强调", tag: "重点 · 结论", desc: "竖起食指，讲重点、下结论时提醒注意" },
];

const STARTS = (() => {
  const out: number[] = [];
  let acc = 0;
  for (const s of SEGMENTS) {
    out.push(acc);
    acc += s.len;
  }
  return out;
})();

export const POSE_SHOWCASE_FRAMES = SEGMENTS.reduce((n, s) => n + s.len, 0);

const fill: React.CSSProperties = {
  fontFamily: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
};

const COLORS = { ink: "#0F172A", sub: "#5B6B84", blue: "#2563EB", red: "#EF4444", line: "#DBEAFE" };

const layerStyle = (opacity = 1): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  opacity,
});

export const XiaoLuPoses: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let segIdx = 0;
  for (let i = 0; i < SEGMENTS.length; i++) if (frame >= STARTS[i]) segIdx = i;
  const seg = SEGMENTS[segIdx];
  const local = frame - STARTS[segIdx];

  // 入场与轻微呼吸（仅展示片使用，姿势切换本身是硬切、角色底图不变）
  const enter = spring({ frame, fps, config: { damping: 15, mass: 0.8, stiffness: 110 } });
  const enterT = Math.min(1, enter);
  const settled = enter >= 0.999;
  const time = frame / fps;
  const breath = Math.sin((time / 1.9) * Math.PI * 2);
  const charTransform = settled
    ? `translateY(${breath * 2.0}px)`
    : `translateX(${(1 - enter) * 90}px) translateY(${breath * 2.0}px)`;

  // 挥手段循环播放 54 帧挥手帧；其他段显示静态姿势补丁
  const wavePhase = seg.pose === "wave" ? local % WAVE_FRAME_COUNT : null;

  // 偶尔眨眼（每个静态姿势段中间 3 帧）
  const blinking = seg.pose !== "wave" && local >= 22 && local < 25;

  const labelSpring = spring({ frame: local, fps, config: { damping: 16, mass: 0.7, stiffness: 140 } });
  const ringRot = frame * 0.35;

  return (
    <AbsoluteFill
      style={{
        ...fill,
        background: "linear-gradient(135deg, #F8FAFF 0%, #EDF3FF 48%, #DBEAFF 100%)",
        overflow: "hidden",
      }}
    >
      {/* 点阵底纹 */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(148, 180, 235, 0.55) 1.6px, transparent 1.6px)",
          backgroundSize: "34px 34px",
          opacity: 0.45,
          maskImage: "linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.25) 100%)",
        }}
      />

      {/* 右侧圆环 */}
      <svg width={800} height={800} viewBox="0 0 800 800" style={{ position: "absolute", right: -30, top: 110 }}>
        <circle cx={400} cy={400} r={316} fill="none" stroke="#93C5FD" strokeWidth={1.5} opacity={0.35} />
        <circle cx={400} cy={400} r={256} fill="none" stroke="#BBD4FB" strokeWidth={1.5} opacity={0.5} />
        <circle cx={400} cy={400} r={196} fill="rgba(219,234,254,0.46)" />
        <g transform={`rotate(${ringRot} 400 400)`}>
          <circle cx={400} cy={400} r={284} fill="none" stroke="#60A5FA" strokeWidth={2} strokeDasharray="4 16" opacity={0.55} />
        </g>
        <circle cx={400} cy={120} r={9} fill={COLORS.red} />
        <circle cx={672} cy={486} r={7} fill={COLORS.blue} opacity={0.85} />
        <circle cx={128} cy={548} r={5} fill="#60A5FA" opacity={0.7} />
      </svg>

      {/* 左侧信息区 */}
      <div style={{ position: "absolute", left: 120, top: 120, width: 980 }}>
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
          小陆 · 通用姿势库
          <span style={{ color: "#9DB2D4", fontWeight: 400 }}>POSES</span>
        </div>

        {/* 姿势名 */}
        <div
          style={{
            marginTop: 44,
            display: "flex",
            alignItems: "baseline",
            gap: 26,
            opacity: labelSpring,
            transform: `translateY(${(1 - labelSpring) * 26}px)`,
          }}
        >
          <span style={{ fontSize: 132, fontWeight: 800, letterSpacing: 2, lineHeight: 1.05, color: COLORS.ink }}>
            {seg.title}
          </span>
          <span
            style={{
              fontSize: 30,
              fontWeight: 600,
              color: COLORS.blue,
              padding: "8px 20px",
              borderRadius: 999,
              background: "rgba(219,234,254,0.9)",
              border: "1px solid #BFDBFE",
              transform: "translateY(-14px)",
              display: "inline-block",
            }}
          >
            {seg.tag}
          </span>
        </div>

        {/* 用途说明 */}
        <div
          style={{
            marginTop: 26,
            fontSize: 38,
            lineHeight: 1.5,
            color: COLORS.sub,
            opacity: labelSpring * 0.96,
            transform: `translateY(${(1 - labelSpring) * 18}px)`,
          }}
        >
          {seg.desc}
        </div>

        {/* 姿势列表 */}
        <div style={{ marginTop: 76, display: "flex", gap: 16 }}>
          {SEGMENTS.map((s, i) => {
            const active = i === segIdx;
            return (
              <div
                key={s.pose}
                style={{
                  padding: "16px 24px",
                  borderRadius: 16,
                  fontSize: 28,
                  fontWeight: active ? 700 : 500,
                  color: active ? "#fff" : COLORS.sub,
                  background: active ? COLORS.blue : "rgba(255,255,255,0.82)",
                  border: `1px solid ${active ? COLORS.blue : COLORS.line}`,
                  boxShadow: active ? "0 12px 28px rgba(37,99,235,0.25)" : "0 8px 20px rgba(37,99,235,0.06)",
                }}
              >
                {s.title}
              </div>
            );
          })}
        </div>
      </div>

      {/* 角色：无手底图 + 当前姿势补丁（挥手帧 / 静态姿势） + 微笑脸 + 眨眼 */}
      <div
        style={{
          position: "absolute",
          right: 80,
          bottom: 6,
          height: 830,
          aspectRatio: "1728 / 2368",
          transform: charTransform,
          opacity: enterT,
        }}
      >
        <Img src={seg.pose === "wave" ? BODY_SRC : BODY_ARMLESS_FULL_SRC} style={layerStyle()} />

        {wavePhase !== null && (
          <Img
            src={waveFrameSrc(wavePhase)}
            style={{
              position: "absolute",
              left: `${(WAVE_WINDOW.x / 1728) * 100}%`,
              top: `${(WAVE_WINDOW.y / 2368) * 100}%`,
              width: `${(WAVE_WINDOW.w / 1728) * 100}%`,
              height: `${(WAVE_WINDOW.h / 2368) * 100}%`,
            }}
          />
        )}

        {/* 非思考姿势的补丁在表情下层；思考姿势的手托在下巴上，需要画在表情上层 */}
        {seg.pose !== "wave" && seg.pose !== "think" && <Img src={poseSrc(seg.pose)} style={layerStyle()} />}

        <Img src={SMILE_SRC} style={layerStyle()} />

        {blinking && <Img src={EYE_SRC} style={layerStyle()} />}

        {seg.pose === "think" && <Img src={poseSrc("think")} style={layerStyle()} />}
      </div>
    </AbsoluteFill>
  );
};
