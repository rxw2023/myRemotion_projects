import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { SCENES } from "./timeline";
import { TOTAL_FRAMES } from "./tokens";
import { GlobalOverlay } from "./parts";
import { Act0 } from "./acts/Act0";
import { Act1 } from "./acts/Act1";
import { Act2 } from "./acts/Act2";
import { Act3 } from "./acts/Act3";
import { Act4 } from "./acts/Act4";

export { TOTAL_FRAMES };

const ACT_COMPONENTS: Record<(typeof SCENES)[number]["id"], React.FC<{ start: number }>> = {
  s0: Act0,
  s1: Act1,
  s2: Act2,
  s3: Act3,
  s4: Act4,
};

/**
 * 《DeepSeek Harness 打不开》45s 五场 Explainer（新粗野主义）
 *
 * 1920×1080 / 30fps / 120 BPM / 1350 帧 = 45.0s
 * 问题 → 我做什么 → 三步 → 一个证据 → 落款
 *
 * 声音：master.wav 为成品母带（配乐 + 旁白 + 设计音效，软限幅到 -0.5 dBFS）。
 * 原始分轨（score.wav / vo/*.wav / sfx/*.wav）与音效点位（sfx.ts）保留在
 * scripts/low-integrity-reel/ 与 timeline.ts 中；改旁白或音效后重跑：
 *   python scripts/low-integrity-reel/mix_master.py
 */
export const LowIntegrityReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#111111" }}>
    {SCENES.map((s) => {
      const Comp = ACT_COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.start} durationInFrames={s.end - s.start}>
          <Comp start={s.start} />
        </Sequence>
      );
    })}

    <GlobalOverlay />

    <Audio src={staticFile("low-integrity-reel/master.wav")} volume={1} />
  </AbsoluteFill>
);
