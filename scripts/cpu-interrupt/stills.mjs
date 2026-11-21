// 抽关键帧自检：只 bundle 一次，然后逐帧出 png。
// 用法：node scripts/cpu-interrupt/stills.mjs            # 全部 12 场
//       node scripts/cpu-interrupt/stills.mjs s02,s09    # 只抽指定场次
//
// 帧号不手写：取「场景起点 + 最后一句字幕起点 + 24 帧」。
// 注意起点必须按"全部场景"累加，否则只抽某几场时帧号会全错。
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const TRANSITION = 8;
const LEAD = 36;

const ts = fs.readFileSync(path.resolve("src/CpuInterrupt/timings.ts"), "utf8");

const sceneFrames = {};
for (const m of ts.matchAll(/^ {2}(s\d{2}): (\d+),$/gm)) sceneFrames[m[1]] = Number(m[2]);
if (!Object.keys(sceneFrames).length) throw new Error("解析 SCENE_FRAMES 失败");

const lastCue = {};
for (const m of ts.matchAll(/^ {2}(s\d{2}): \[([\s\S]*?)^ {2}\],$/gm)) {
  const starts = [...m[2].matchAll(/start: (\d+)/g)].map((x) => Number(x[1]));
  lastCue[m[1]] = starts.length ? starts[starts.length - 1] : 0;
}

const allIds = [...ts.matchAll(/"(s\d{2})"/g)].map((x) => x[1]);
const only = process.argv[2] ? process.argv[2].split(",") : null;

let start = 0;
const FRAMES = allIds
  .map((id, i) => {
    const f = Math.min(start + lastCue[id] + LEAD, start + sceneFrames[id] - 6);
    if (i < allIds.length - 1) start += sceneFrames[id] - TRANSITION;
    return [id, f];
  })
  .filter(([id]) => !only || only.includes(id));

const outDir = path.resolve("out/stills-int");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "CpuInterrupt" });

for (const [name, frame] of FRAMES) {
  const output = path.join(outDir, `${name}.png`);
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", browserExecutable: CHROME });
  console.log(`${name} @ ${frame} -> ${output}`);
}
