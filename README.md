# My Video — Remotion 视频项目

基于 [Remotion](https://remotion.dev) 的编程式视频合集，React + TypeScript。

## 快速开始

```bash
pnpm install          # 安装依赖
pnpm run dev          # 启动 Remotion Studio → http://localhost:3000
pnpm run lint         # ESLint + TypeScript 检查
pnpm run build        # 打包项目
```

## 渲染视频

```bash
# 单个渲染
npx remotion render <composition-id> out/<name>.mp4

# 示例
npx remotion render FrontendIsms out/frontend-isms.mp4
```

Composition ID 列表见 `pnpm run dev` 左侧面板，或查看 `src/Root.tsx` 中的 `compositions` 数组。

## 新增视频

1. 创建 `src/YourVideo/index.tsx`，导出 `React.FC`
2. 在 `src/Root.tsx` 的 `compositions` 数组加一条配置
3. 静态资源放入 `public/your-video/`
4. 用 `staticFile("your-video/asset.ext")` 引用资源

### 命名约定（四个名字必须对得上）

一个视频会同时出现在四个地方，**只允许大小写风格不同，词必须一样**：

| 位置 | 风格 | 示例 |
| --- | --- | --- |
| `src/<Name>/` 目录 + 导出的组件名 | PascalCase | `src/IntegerFloatRepr/` → `IntegerFloatRepr` |
| `Root.tsx` 的 `id`（Composition ID） | 同组件名 | `id: "IntegerFloatRepr"` |
| `public/<name>/` 资源目录 | **kebab-case** | `public/integer-float-repr/` |
| `scripts/<name>/` 生成脚本目录 | **kebab-case** | `scripts/integer-float-repr/` |

`pnpm run render <id>` 默认就把 ID 转成 kebab-case 输出到 `out/`，所以 `public/` 用 kebab 才能和成片名一致。跨视频共用的东西放 `public/shared/`（如 `bgm-storage.mp3`、`avatar.jpg`）和 `src/shared/`（`brand.ts`、`components/`），**不要塞进某个视频目录**，否则删掉那个视频就会连带崩掉别的引用。

```typescript
// Root.tsx 配置示例
{
  id: "MyVideo",
  component: MyVideo,
  durationInFrames: 1500,
  orientation: "portrait",  // "portrait" | "landscape"
  category: "video",
  description: "...",
}
```

`orientation` 自动决定分辨率（portrait = 1080×1920, landscape = 1920×1080），默认 30fps。

## TTS 音频

音频使用 edge-tts 生成，需要 Python 3.8+：

```bash
pip install edge-tts mutagen

# 生成所有 TTS
python -X utf8 scripts/*/generate*.py
```

`public/**/*.mp3` 已在 `.gitignore` 里忽略，所以 clone 后要先生成音频再渲染，否则 `staticFile()` 找不到文件。以《TCP 可靠传输》（`TCPBasics`）为例：

```bash
python -X utf8 scripts/tcp-basics/generate_tts.py    # 每场景一个 mp3，并生成 src/TCPBasics/timings.ts
```

脚本逐句生成 `public/tcp-basics/s00.mp3 … s19.mp3`，字幕 cue 帧自动写入 `src/TCPBasics/timings.ts`；改旁白文案后重跑即可保持配音同步。BGM 同样不入库，自己放一首到 `public/<name>/bgm.mp3` 就能带上。

## 共享组件

`src/shared/components/index.tsx`：
- **FadeIn** — 淡入 + 上滑
- **SlideUp** — 上滑入场
- **WhiteCard** — 标准卡片容器
- **SubtitleBar** — 底部字幕条
- **SHARED_COLORS** — 通用调色板

`src/shared/brand.ts`：
- **CHANNEL** — 频道品牌实测值（`handle` / `sign` / `colors.seal|paper|ink`），封面等静态帧共用；配图在 `public/shared/avatar.jpg`

## 视觉模板体系

合集按内容类型使用 8 套视觉模板，其中 6 套已沉淀为 `src/shared/` 公共组件库（改一处、全系列生效）：

| 模板 | 公共库 | 代表作 | 渲染实例 |
| --- | --- | --- | --- |
| 通用竖版科普 | `shared/components` | 《计算机性能指标》 | <img src="readme-images/template-classic.png" width="150"> |
| 3Blue1Brown 深灰底 | `shared/b3b` | 《指令系统 · ISA 与 CISC/RISC》 | <img src="readme-images/template-b3b.png" width="150"> |
| 亮色像素 | `shared/px` | 《中断与异常》 | <img src="readme-images/template-px.png" width="150"> |
| Living Screencast 假录屏 | `shared/ls` | 《总线》 | <img src="readme-images/template-ls.png" width="150"> |
| 铜版画 | `shared/cp` | 《操作系统 · 三张图版》 | <img src="readme-images/template-cp.png" width="150"> |
| 浅色工程笔记 | `shared/notebook` | 《TCP 可靠传输》 | <img src="readme-images/template-notebook.png" width="150"> |
| 新粗野主义 | 单集定制 | 《Cache 缓存》 | <img src="readme-images/template-neobrutalism.png" width="150"> |
| 50 风格卡片展示 | 单集定制 | 《50 种前端设计主义》 | <img src="readme-images/template-frontendisms.png" width="150"> |

## 技术栈

Remotion · React 19 · TypeScript · TailwindCSS 4 · Zod · pnpm
