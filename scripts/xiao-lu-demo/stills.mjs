// 抽关键帧自检：只 bundle 一次，然后逐帧出 png（配合 scripts/xiao-lu-demo 的 TTS 时间轴）。
// 用法：node scripts/xiao-lu-demo/stills.mjs
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

// 本机 Chrome 子进程写不进系统 %TEMP%，必须指到工作区内（与 render 脚本同理）
process.env.TEMP = path.resolve(".tmp");
process.env.TMP = process.env.TEMP;
fs.mkdirSync(process.env.TEMP, { recursive: true });

/** [帧号, 说明] —— 帧号来自 src/XiaoLuDemo/timings.ts 的 CUES，改旁白后要跟着改 */
const FRAMES = [
  [30, "greet-happy"],
  [85, "think"],
  [160, "serious-mouth"],
  [245, "neutral-cards"],
  [340, "surprised"],
  [440, "happy-tail"],
];

const outDir = path.resolve(".tmp/xiaolu-stills");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "XiaoLuDemo" });

for (const [frame, tag] of FRAMES) {
  const output = path.join(outDir, `xiaolu-${String(frame).padStart(3, "0")}-${tag}.png`);
  await renderStill({ composition, serveUrl, output, frame, imageFormat: "png", browserExecutable: CHROME });
  console.log(`${tag} @ ${frame} -> ${output}`);
}
