import React from "react";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Actor, Beat, Camera, Cursor, CursorCue, Shot, useActor } from "../shared/ls/actor";
import { useCues } from "../shared/ls/cues";
import { C, pick } from "../shared/ls/tokens";
import { Captions, Chapter, Desktop, Sfx, TimeLapse, Vignette } from "../shared/ls/ui";
import { AppState, BusApp } from "./app";
import { Callout } from "./parts";
import { on } from "./scenes-a";

// ==========================================================================
// S05 · 突发与带宽
// ==========================================================================
const CALC_TOP = 472;

// 指标页堆得紧：横条、公式、计算器、提醒卡一层压一层，没有空地让她站。
// 唯一干净的落脚点是右边那张卡的上沿 —— 她整幕都在那儿，最后讲到"别混"时正好站在这张卡上。
const S05_BEATS: Beat[] = [
  { at: 0, x: 1010, y: on(CALC_TOP), mode: "stay" },
  { at: 1, x: 1080, y: on(CALC_TOP), mode: "walk", dur: 30, look: "l" },
  { at: 2, x: 1010, y: on(CALC_TOP), mode: "walk", dur: 26 },
  { at: 3, x: 1120, y: on(CALC_TOP), mode: "hop", look: "l" },
  { at: 4, x: 1010, y: on(CALC_TOP), mode: "walk", dur: 26 },
  { at: 5, x: 1060, y: on(CALC_TOP), mode: "stay", look: "l" },
  { at: 6, x: 1120, y: on(CALC_TOP), mode: "hop", look: "l" },
  { at: 7, x: 1030, y: on(CALC_TOP), mode: "stay" },
];

const S05_SHOTS: Shot[] = [
  { at: 0, z: 1.28, x: 900, y: 400, dur: 28 },
  { at: 1, z: 1.46, x: 780, y: 330, dur: 26 },
  { at: 2, z: 1.5, x: 820, y: 320, dur: 24 },
  { at: 3, z: 1.42, x: 960, y: 320, dur: 30 },
  { at: 4, z: 1.6, x: 760, y: 430, dur: 26 },
  { at: 5, z: 1.62, x: 780, y: 600, dur: 26 },
  { at: 6, z: 1.66, x: 820, y: 590, dur: 24 },
  { at: 7, z: 1.34, x: 1080, y: 520, dur: 28 },
];

const S05_CURSOR: CursorCue[] = [
  { at: 0, x: 1300, y: 860 },
  { at: 2, x: 1160, y: 260, dur: 22 },
  { at: 4, x: 1300, y: 420, dur: 24 },
  { at: 7, x: 1360, y: 830, dur: 26 },
];

export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s05");
  const c = (i: number, o = 0) => at(i, o);

  const burst = f >= c(2, 6);
  const bp = clampInt(Math.floor((f - c(3, 6)) / 14), 0, 7);
  const ddr = f >= c(6, 10);

  const state: AppState = {
    view: "metrics",
    burst,
    burstPhase: burst ? bp : 0,
    calc: {
      w: 32,
      freq: ddr ? 200 : 200,
      mult: ddr ? 2 : 1,
      result: "800 MB/s",
      on: f >= c(5, 14),
    },
    status: pick(
      f,
      [
        [c(0), "METRICS · BANDWIDTH / BURST"],
        [c(1), "NORMAL · 8 ADDR + 8 DATA"],
        [c(2), "BURST · 1 ADDR + 8 DATA"],
        [c(5), "WIDTH 32 bit × 200 MHz ÷ 8 = 800 MB/s"],
        [c(6), "DDR · 工作频率 = 2 × 时钟频率"],
      ],
      "METRICS",
    ),
  };

  const actor = useActor(S05_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s05.wav")} />
      <Camera shots={S05_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>

        {f >= c(3, 20) && f < c(4, 10) ? (
          <div style={{ position: "absolute", left: 660, top: 306, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ padding: "4px 9px", borderRadius: 5, background: C.okBg, color: C.ok, fontFamily: "monospace", fontSize: 11.5 }}>一次寻址 · 多次传输</span>
            <span style={{ fontFamily: "monospace", fontSize: 11, color: C.ink4 }}>缓存行填充 / DMA 都靠它</span>
          </div>
        ) : null}

        {f >= c(6, 20) ? (
          <Callout x={990} y={610} w={400} title="DDR 的坑" tone={C.warn} arrow="u">
            时钟 100 MHz，但上升沿和下降沿各传一次 → 工作频率 200 MHz。别拿时钟频率去乘。
          </Callout>
        ) : null}

        <Actor state={actor} cell={5} shape="whale" />
        <Cursor cues={S05_CURSOR} cuesList={list} />
      </Camera>

      <Chapter no="05" label="多宽 多快" progress={f / (list[list.length - 1]?.end ?? 1)} />
      <TimeLapse show={f >= c(3, 6) && f < c(3, 150)} rate="4×" />
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(2, 6)} name="pop" vol={0.4} />
      <Sfx at={c(3, 6)} name="whoosh" vol={0.32} />
      <Sfx at={c(5, 14)} name="chime" vol={0.36} />
      <Sfx at={c(6, 10)} name="tick" vol={0.4} />
    </>
  );
};

const clampInt = (v: number, a: number, b: number) => Math.min(b, Math.max(a, Math.round(v)));

// ==========================================================================
// S06 · 收口：四个坑，一行一行打勾，最后它睡着了
// ==========================================================================
const BAR_TOP = 660;

// 清单四行字一直写到 x≈1100，站上去就把正文压了。
// 她守在最下面那条"三连问"上，一行一行跳一下，最后就在那儿睡着。
const S06_BEATS: Beat[] = [
  { at: 0, x: 1240, y: on(BAR_TOP), mode: "stay" },
  { at: 1, x: 1150, y: on(BAR_TOP), mode: "hop" },
  { at: 2, x: 1050, y: on(BAR_TOP), mode: "hop" },
  { at: 3, x: 950, y: on(BAR_TOP), mode: "hop" },
  { at: 4, x: 850, y: on(BAR_TOP), mode: "hop" },
  { at: 5, x: 760, y: on(BAR_TOP), mode: "walk", dur: 26 },
  { at: 6, x: 800, y: on(BAR_TOP), mode: "stay", sleep: true },
];

const S06_SHOTS: Shot[] = [
  { at: 0, z: 1.02, x: 960, y: 540, dur: 30 },
  { at: 1, z: 1.24, x: 900, y: 400, dur: 34 },
  { at: 2, z: 1.4, x: 900, y: 400, dur: 26 },
  { at: 3, z: 1.4, x: 900, y: 400, dur: 22 },
  { at: 4, z: 1.4, x: 900, y: 410, dur: 22 },
  { at: 5, z: 1.2, x: 960, y: 420, dur: 28 },
  { at: 6, z: 1.0, x: 960, y: 540, dur: 60 },
];

const S06_CURSOR: CursorCue[] = [
  { at: 0, x: 1280, y: 880 },
  { at: 5, x: 1180, y: 640, dur: 30 },
  { at: 6, x: 1420, y: 900, dur: 40 },
];

export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { list, at, cur } = useCues("s06");
  const c = (i: number, o = 0) => at(i, o);

  const n = pick(f, [[c(1, 20), 1], [c(2, 20), 2], [c(3, 20), 3], [c(4, 20), 4]], 0) as number;
  const checklist: (0 | 1 | 2)[] = [0, 1, 2, 3].map((i) => (i < n ? 1 : 0)) as (0 | 1 | 2)[];

  const dim = interpolate(f, [c(6, 10), c(6, 55)], [0, 0.58], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const state: AppState = {
    view: "checklist",
    checklist,
    status: n >= 4 ? "CHECKLIST · 4 / 4 PASS" : `CHECKLIST · ${n} / 4`,
  };

  const actor = useActor(S06_BEATS, list);

  return (
    <>
      <Audio src={staticFile("bus-lab/s06.wav")} />
      <Camera shots={S06_SHOTS} cues={list}>
        <Desktop>
          <BusApp s={state} />
        </Desktop>
        {/* 窗口变暗：只压应用，不压它 */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(11,18,30,1)", opacity: dim, pointerEvents: "none" }} />
        <Actor state={actor} cell={5} shape="whale" opacity={1 - dim * 0.15} />
        <Cursor cues={S06_CURSOR} cuesList={list} />
      </Camera>

      <Vignette strength={dim * 1.2} />
      <Chapter no="06" label="四个坑" progress={f / (list[list.length - 1]?.end ?? 1)} />
      {f >= c(6, 40) ? (
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 16,
            padding: "7px 14px",
            borderRadius: 16,
            background: "rgba(255,255,255,0.9)",
            border: "1px solid rgba(22,34,52,0.10)",
            fontFamily: "monospace",
            fontSize: 12,
            color: "#3B4A5C",
            boxShadow: "0 6px 18px rgba(24,39,61,0.14)",
          }}
        >
          下一期 · 中断与异常
        </div>
      ) : null}
      <Captions text={cur(f)?.text ?? ""} />
      <Sfx at={c(1, 20)} name="tick" vol={0.4} />
      <Sfx at={c(2, 20)} name="tick" vol={0.4} />
      <Sfx at={c(3, 20)} name="tick" vol={0.4} />
      <Sfx at={c(4, 20)} name="tick" vol={0.4} />
      <Sfx at={c(5, 10)} name="chime" vol={0.36} />
      <Sfx at={c(6, 10)} name="pop" vol={0.22} />
    </>
  );
};
