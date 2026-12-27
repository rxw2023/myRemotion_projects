# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

```bash
pnpm install          # Install dependencies
pnpm run dev          # Start Remotion Studio (interactive preview)
pnpm run lint         # ESLint + TypeScript check
pnpm run build        # Bundle the project for deployment
pnpm run upgrade      # Upgrade Remotion to latest version

# 渲染（推荐）：自动把 TEMP 指到 .tmp、用 10 并发、结束后清理临时文件
pnpm run render TCPBasics                 # → out/tcp-basics.mp4（自动 kebab-case）
pnpm run render TCPBasics tcp-basics      # 指定输出名
pnpm run render TCPBasics --clean         # 结束时连打包缓存一起清掉

# 手动渲染（脚本不可用时）
npx remotion render <composition-id> out/<name>.mp4 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

### ⚠️ 渲染 MP4 前必须把 TEMP 指到工作区内

Node 能写系统的 `%TEMP%`，但 ffmpeg 是在**沙箱里跑的子进程**，写不进去。症状是：

```
Error opening output ...\react-motion-renderXXXX\pre-encode.mp4: Permission denied
    at waitForPrestitcherIfNecessary (.../@remotion/renderer/dist/render-media.js:263:23)
```

看起来像"输出路径没权限"、真因是**临时目录**没权限。渲染视频（不是 `still`）前先跑：

```powershell
$env:TEMP = Join-Path (Get-Location) ".tmp"; $env:TMP = $env:TEMP
New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null
```

用 `pnpm run render` 时这一步已内置，无需手工设置。

`npx remotion still ... .png` 不走 ffmpeg，所以不受影响 —— 这也是为什么"静帧能出、视频出不来"。

### ⚠️ 2026-12 起：本机 esbuild 坏了，渲染要绕路

`esbuild.exe` 在这台机器上一启动就 `0xC0000005`（exit `-1073741819`），
所以 `pnpm run render` / `npx remotion` 会直接报 `The service was stopped`。
现在用的是 TypeScript 编译器顶替 esbuild 的 shim：

- 位置 `node_modules/.pnpm/esbuild@0.28.1/node_modules/esbuild/lib/main.js`
  （原版备份在同目录 `main.orig.js`，恢复就拷回去）
- shim 实现 `transform`（`ts.transpileModule`）与 `build`（只服务 `remotion.config.ts`）
- `esbuild-wasm` 不行：Node 版还会 spawn 子进程，一样崩

渲染命令因此改成（`--concurrency` 不要超过 2，多帧 `--sequence` 会中途崩）：

```powershell
$env:TEMP = Join-Path (Get-Location) ".tmp"; $env:TMP = $env:TEMP
node node_modules/@remotion/cli/remotion-cli.js render PhySignal out/phy-signal.mp4 `
  --concurrency=2 --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

逐帧 `still` 是稳的，做静帧检查时优先用它。

**静帧只用于检查，检查完就删。** `out/` 里只留成片（`.mp4`）和封面，不要堆 `vs-*.jpeg`、
`s0x.jpeg` 这类临时图 —— 它们随时能从成片抽回来：

```python
import av
c = av.open("out/net-stack.mp4")
for i, f in enumerate(c.decode(video=0)):
    if i == 2200:
        f.to_image().save(".tmp/check.jpeg", quality=92); break
```

## Architecture

This is a **Remotion** video project — videos are authored as React components and rendered to MP4. Each video lives in `src/<VideoName>/index.tsx` and exports a `React.FC` (no props needed for TTS-driven videos).

### Composition Registry (`src/Root.tsx`)

All compositions are defined in a single `compositions` array of `CompConfig` objects. To add a new video, insert one entry:

```typescript
{
  id: "MyVideo",
  component: MyVideo,
  durationInFrames: 1500,
  orientation: "portrait",  // "portrait" | "landscape"
  category: "video",        // "video" | "demo"
  description: "...",
}
```

Portrait = 1080×1920, Landscape = 1920×1080. All at 30fps by default (override with `fps`). Resolution is auto-derived from orientation.

### Video Component Patterns

Two patterns are used across the project:

1. **TTS-driven (most common):** Audio from `public/<project>/`. Scene transitions via `TransitionSeries` + `linearTiming`. Subtitles via `SubtitleBar` from shared components. Each scene is a sub-component with hardcoded frame ranges (see `PerformanceMetrics`, `TCPBasics`).

2. **Simple/animation-driven:** No audio/subtitles, just animated React elements. `ErisPet` plays a GIF; `HelloWorld` uses `Sequence` + `spring`.

Key Remotion APIs used: `useCurrentFrame`, `useVideoConfig`, `interpolate`, `spring`, `AbsoluteFill`, `staticFile`, `Sequence`, `TransitionSeries`.

### Shared Components (`src/shared/components/index.tsx`)

- **FadeIn** — opacity + translateY on frame delay
- **SlideUp** — stronger vertical entry animation
- **WhiteCard** — standard card with border/shadow
- **SubtitleBar** — bottom-positioned subtitle bar with fade in/out (takes `text`, `startFrame`, `endFrame`)
- **SHARED_COLORS** — universal color palette

### 3b1b 知识点视频组件库 (`src/shared/b3b/`)

第二套组件库，专门服务于《指令格式与寻址方式》《数据对齐与结构体填充》这类 3Blue1Brown 风格的知识点视频：

- `tokens.ts` — 色板 `T`、字体 `F`（等宽 / 中文 / 衬线）、画布常量
- `ui.tsx` — `Stage`（深灰底 + 点阵 + 呼吸）、`Write`（clip 揭示）、`Fade`、`Rule`、`Frame`、`Arrow`、
  `Bits`（比特格）、`Cells`（一格一字节的内存带，`hatch` 斜线表示 padding）、`Field`、`Chip`、`Table`、`Subs`

字幕与节拍通过 `<CueProvider cues={CUES}>` 注入，组件本身不 import 任何一期的 `timings.ts`：
场景里写 `at(3)`（第 4 句字幕的起点帧），改旁白重跑 TTS 即可整体重排。

新一期知识点视频直接用它。`src/InstructionFormat/` 里的旧副本保持不动——那一期已出成片，迁移要重渲一次。

### 亮色像素组件库（`src/shared/px/`）

第二套视觉语言，服务于《中断与异常》这类"时序 + 位"的知识点视频：

- `tokens.ts` — `P` 色板（浅灰方格纸 `#F2F5F8` + 四色语义）、`PF` 字体、`shadow()`、`dither()`
- `ui.tsx` — `Paper`（网格底 + 门牌）、`Panel`（2px 边 + 4px 实心投影 + 像素角标）、
  `Solid`/`Tag`、`Type`（打字机 + 方块光标）、`Track`（时间轨）、`Pulse`（电平脉冲）、
  `BitRow`（比特格）、`Sprite`（8×8 像素画）、`Subs`

三条硬规矩：**直角硬边**（不用圆角/模糊阴影）、**步进动效**（`st()` 返回 0/1，不用缓动）、
**棋盘格 dither**（不用半透明灰）。破坏任何一条，像素感立刻消失。

`Track` / `Pulse` / `BitRow` 是讲中断、流水线、Cache 位域这类内容的通用件。
与 `shared/b3b` 完全并行，互不 import。

### 浅色工程笔记令牌（`src/shared/notebook/`）

服务于《整数与浮点数表示》《运算电路》《TCP 可靠传输》《虚拟存储器》这类
"浅色工程笔记"视频（细线、圆角、柔和投影、单色高亮，与 px 的硬边像素互斥）：

- `tokens.ts` — 公共色板 `T`（方格纸 `#F4F6F9` + 六色语义 + JetBrains Mono / 思源黑体）与 `clamp`
- 各集 `tokens.ts` 只留本片画幅常量（`W` / `CONTENT_H` / `SCENE_TOTAL`），色板一律 `export *` 自公共库
- `components.tsx` 仍是各集自有母题零件（比特网格、泳道时序、页表），未合并；
  新一期同风格视频直接从 `shared/notebook` 引色板，不要再抄一份 tokens

### 假录屏组件库（`src/shared/ls/`）

第三套视觉语言，服务于《总线》这类"Living Screencast"：

- `tokens.ts` — 桌面/窗口/三栏几何（全帧坐标）、色板 `C`、字体 `F`
- `sprite.tsx` — 像素栅格吉祥物。`shape="whale"` 是重画的鲸鱼娘（15×21，六个姿势），
  `shape="worker"` 是原创的线仔（14×15）。眼睛单独一层，所以能看方向/眨眼/闭眼
- `actor.tsx` — `useActor(beats)`：编舞挂在字幕 cue 上；`Cursor`（缓动 + 点击下压）、
  `Camera`（只做 ≥1 倍推拉、甩镜才糊、永远不出画）
- `ui.tsx` — `Desktop`（壁纸）、`Frame`（窗口：标题栏/标签条/状态栏）、`Captions`、`Chapter`、
  `KeyHud`、`TimeLapse`、`Vignette`、`Sfx`（8-bit 拟音）
- `cues.tsx` — 字幕节拍上下文（与 px 各自独立，互不 import）
- `box.tsx` — 通用零件箱：`Box`/`Card`/`Note`/`Tbl`/`Lines`/`Chip`/`Step` + 画布常量 `CX`/`CW`。
  `NetFinal` 与 `NetDetail` 共用这一份（原来各有一份完全相同的 `parts.tsx`，2026-12 合并）。
  注意 `NetAddr` 的 `parts.tsx` 已经分叉（多了 `Bits`），**不要**强行并过来。

三条硬规矩：

1. **窗口内的坐标一律是全帧坐标。** `Frame` 内部有一层 `left:-WIN.x; top:-WIN.y` 的容器，
   子组件不需要再减窗口偏移。少这一层，吉祥物算"脚踩哪条边"会永远差 64px。
2. **吉祥物的落点来自布局常量**（`on(edgeY)` / `onLane(y)`），不是手摆的数字；
   `M_H` 是她的高度，换形象就必须跟着换。
3. **她不许压在要读的字上**，也不许浮空——落差大的位置要改版式，而不是挪坐标。

配套：`scripts/<name>/foley.py` 现场合成 8-bit 音效到 `public/shared/ls-sfx/`；
`docs/BUS.md` / `docs/IO.md` 是已出两期的完整处理说明。

**同一套语言续集怎么做**：不换窗口、不换角色，只加模块。
`BusIO` 就是 BusLab 的第二个模块 —— 换 tab、换视图组件，`shared/ls` 一行没动。
新一集只需要：`src/<Name>/app.tsx`（视图）+ `parts.tsx`（本集零件）+ `scenes-*.tsx` + `timings.ts`。

**两条新踩出来的规矩**：

- 吉祥物的落脚线要选在**字幕带之上**（本片定在 y=900，字幕约 930~990 浮动），
  并且反推镜头：想让她在画面里，`cy + 540/z ≥ 落脚 y`。这条约束会逼你把 z 压到 1.2–1.4。
- **段宽决定字长**：窄色块（<60px）里只放 2–3 个字，否则标签会互相压。

### 铜版画组件库（`src/shared/cp/`）

第四套视觉语言，服务于《操作系统 · 三张图版》：

- `tokens.ts` — 纸色 `P.paper`、墨 `P.ink`、水彩六色、字体 `F`（Bodoni / SimSun / 楷体）
- `ink.tsx` — `ribbon`（变宽线）、`Cut`/`Ink`（逐段刻出）、`Tone`（三层排线 + 光照留白）、
  `Edge`（闭合轮廓）、`hatchStrokes`/`arcStrokes`
- `plate.tsx` — `Sheet`（纸 + 版痕 + 框线）、`CutText`（逐字凿）、`SvgLabel`（图内标注）、
  `Roundel`、`Leader`、`PlateHead`
- `wash.tsx` — `Wash` 水彩；`copper.tsx` — 铜板/雕刀/切屑；`art.tsx` — 器物 + `Camera`

四条硬规矩：**文字不进 `<svg>`**（`CutText` 走独立 div 层，图内用 `SvgLabel`）、
**闭合轮廓传 `opt.closed`**（否则接缝宽度归零成断口）、**镜头不包纸和版框**、
**笔画必须是模块常量**（`WeakMap` 缓存按对象身份命中）。
另：**压在 `Tone` 排线上的字一律带 `halo`**（`SvgLabel`/`Tag` 的可选参数，纸色描边），否则被斜线吃掉。

这个系列已出四期：

- 《三张图版》`src/CpOS/` — 概念 / 环境 / 结构（引擎的首发）
- 《进程图版》`src/CpProc/` — 进程 / 调度 / 同步 / 死锁，11 幕
- 《三道同步题》`src/CpSync/` — 生产者消费者 / 读者写者 / 哲学家，9 幕
- 《内存图版》`src/CpMem/` — 连续 / 离散 / 虚拟 / 置换，13 幕
- 《文件图版》`src/CpFs/` — 文件 / 目录 / 文件系统，14 幕
- 《设备图版》`src/CpIO/` — I/O 设备 / 设备管理 / 磁盘调度，14 幕

配套新增：

- `shared/cp/subs.tsx` — 字幕带：硬切、纸晕、`CueLike` 不反向依赖某一期
- `shared/cp/parts.tsx` — 通用零件箱（`Head`/`Card`/`Node`/`Badge`/`Elbow`/`ArcArrow`/
  `Axis`/`Bar`/`CodeLine`/`Tag`/`Num`/`Disk`/`Seal`/`MemBar`/`Table`/`RefRow`）。
  第三期时从 `CpProc/` 提到 shared；第四期补了内存章节三件（内存条、等宽表、引用串）。

三条通用坑：填色不能压字（要么挖纸色 cartouche，要么改水彩晕）、y≥854 是字幕带不许放正文、
深色块上的标签要阴刻。另：`Colophon`/`CutText` 是 div，放进 `<svg>` 会被静默丢弃。

详见 `docs/CP.md`（引擎）、`docs/CP-PROC.md`、`docs/CP-SYNC.md`、`docs/CP-MEM.md`、`docs/CP-FS.md`、`docs/CP-IO.md`。

### Static Assets

`public/` is organized by project subdirectory. Use `staticFile("project-name/filename.ext")` to reference assets (Remotion resolves these at render time). Audio files are typically TTS-generated by Python scripts in `scripts/`.

**Naming rule — the four names of one video must match, differing only in case style:**

| Where | Style | Example |
| --- | --- | --- |
| `src/<Name>/` dir + exported component | PascalCase | `src/IntegerFloatRepr/` |
| `id` in `Root.tsx` | same as component | `id: "IntegerFloatRepr"` |
| `public/<name>/` | kebab-case | `public/integer-float-repr/` |
| `scripts/<name>/` | kebab-case | `scripts/integer-float-repr/` |

Cross-video assets go to `public/shared/` (e.g. `bgm-storage.mp3`, `avatar.jpg`) and cross-video constants to `src/shared/` (e.g. `brand.ts`, `components/`) — never inside a single video's folder, otherwise deleting that video breaks every other importer.

## Configuration

- `remotion.config.ts` — enables Tailwind v4, sets JPEG image format, overwrite output
- Rendering always uses the locally installed Google Chrome: `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` (do not let Remotion download Chrome for Testing)
- `eslint.config.mjs` — extends `@remotion/eslint-config-flat`
- `tsconfig.json` — ES2018 target, CommonJS modules, strict mode, `noUnusedLocals: true`
- `.prettierrc` — 2-space indent, no tabs, bracket spacing

## TTS Pipeline

Python scripts in `scripts/` generate audio files from text. Each script project has its own directory. The generated audio goes into `public/<project>/`. Subtitle text in video components should match TTS output exactly — it's captured in `SUBTITLE_TEXTS` objects used with `SubtitleBar`.

## Video Composition Lifespan

Each composition's total frame count must account for scene durations plus transition overlaps. `TransitionSeries` subtracts transition frames from adjacent sequences, so:
```
totalFrames = sum(sceneDurations) - sum(transitionFrames)
```
See `PerformanceMetrics/index.tsx` for a worked example with comments.
