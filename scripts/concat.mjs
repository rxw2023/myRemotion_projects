#!/usr/bin/env node
/**
 * 把几集拼成一个合集（直接流拷贝，不重编码）。
 *
 * 用法：
 *   node scripts/concat.mjs net-layer-collection out/net-addr.mp4 out/net-final.mp4
 *
 * 前提：所有输入用同一条渲染管线出片（同分辨率 / 同帧率 / 同编码参数）。
 * 不同参数硬拼会音画不同步，那种情况改用 -c:v libx264 重编码。
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [name, ...inputs] = process.argv.slice(2);

if (!name || inputs.length < 2) {
  console.error("用法: node scripts/concat.mjs <合集名> <a.mp4> <b.mp4> [...]");
  process.exit(1);
}

const files = inputs.map((f) => path.resolve(ROOT, f));
for (const f of files) {
  if (!existsSync(f)) {
    console.error(`找不到输入：${f}`);
    process.exit(1);
  }
}

const tmp = path.join(ROOT, ".tmp");
mkdirSync(tmp, { recursive: true });
const list = path.join(tmp, `concat-${name}.txt`);
writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"), "utf8");

const out = path.join(ROOT, "out", `${name}.mp4`);
const r = spawnSync(
  "ffmpeg",
  ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", out],
  { stdio: "inherit" },
);

if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`✓ 合集: ${out}（${files.length} 集）`);
