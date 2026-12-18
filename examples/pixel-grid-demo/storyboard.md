# 生图如何变成像素网格

**系列：** IMAGE / STUDY 01  
**时长：** 22 秒（5 章，章节起点 0 / 3.8 / 8.0 / 12.2 / 16.6 s）  
**目标：** 让观众理解“生图 → 像素”的核心原理：模型先在低分辨率隐空间网格上把噪声去成结构，再由解码器把每个隐格展开成多个像素；最终一张图就是一张像素网格，每个格子存一个颜色值。

> 本片是确定性的教学示意，不调用任何真实生图模型。隐空间为 12×12 格、解码为 24×24 像素，是简化后的原理模型，不对应具体模型的真实分辨率或隐空间尺寸。RGB 读数（66 / 232 / 255）取自品牌色 `aqua`（#42E8FF）的真实十六进制分量，不是对外部图像的测量。

| 时间 | 章节 | 主要画面与动作 | 背景 | 图标 |
|---|---|---|---|---|
| 00.0–03.8 | PROMPT / 输入提示 | 12×12 网格逐格铺开（0.12–1.55 s），格子以 6 Hz 步进闪成随机噪声（7 色，取自品牌色阶），持续到去噪开始。 | ocean | generate（15） |
| 03.8–08.0 | DENOISE / 去噪成形 | 对角去噪推进（3.95–7.35 s，前沿线 3.95–7.55 s）：每个格子按阈值从噪声定格为“海上日出”图案，定格瞬间闪一帧浅色。 | ocean | transform（10） |
| 08.0–12.2 | DECODE / 解码展开 | 每个隐格分裂成 2×2 像素（8.35–9.7 s），子像素从格心向外生长，24×24 细网格淡入（8.95–9.75 s）；左侧放大图展示 1 个隐格 → 2×2 像素，细线指向网格中对应的 2×2 区块（9.3–12.1 s）。 | ocean | spatial（13） |
| 12.2–16.6 | PIXEL GRID / 像素网格 | 24×24 网格配刻度尺与“24 列 / 24 行”；左侧计数从 0 滚到 576（12.38–14.1 s）；扫描器按行向下高亮整行 24 格（12.35–16.5 s）。 | ocean | grid（2） |
| 16.6–22.0 | COLOR VALUE / 每格一色 | 网格右移并缩小（16.62–17.55 s）；左侧色块放大选中的 1 个像素（17.15–17.6 s），R / G / B 条依次填充并计数（17.5–19.05 s），折线连回网格中的同一像素。 | ocean | palette（3） |

## 视觉与语义约束

- 使用 MotionKit 1.23.0 的 Theoryu 品牌 Token、字形轮廓、IQD 标题牌（12fps 定格入场：自左下方向单调落定 + IQD 姿态逐帧切 + 左锚逐字揭示，退场按原帧反放）、语义图标与海洋背景；项目内容不修改 runtime 或 Token。
- 背景按概念选择 `ocean`（`runtime/presets.json`：`bestFor` 含“渐变、过程、生成与传播”），全片 5 章只用这一种，顶层与每章均为 `ocean`，不混用 `ascii-deconstruct`。
- 画面只使用品牌四色系：ultramarine / cobalt / cyan / frost（`TOKENS.colors.waves[0..4]`、`aqua`、`paper`、`dim`），无自定义色值字面量。
- 标题牌文案均为 4 个汉字（≤ `titlePlate.maxChars` 5）；英文题 ≤ 16 字符；图标只在语义明确时使用，序号来自 `component-registry.json`。
- 文字门禁（`typography.gate`）：最小字号 19（`small` 基线），单条文本 ≤ 16 字符；每帧 ≤ 72 字符、≤ 10 条文本。本片实测最小 19px、单帧峰值 68 字符 / 9–10 条文本。
- 放大图与色值读数直接画在画布上（色块、边框、通道条、折线），不自建卡片 / 面板容器，也不嵌套装饰容器。
- 所有运动是时间的纯函数，同一时刻重绘得到同一帧。

## 组件清单（component-plan.json）

| id | 类型 | 说明 |
|---|---|---|
| `scene_grid` | 新增 | 常驻网格：噪声格、去噪前沿、2×2 解码分裂、24×24 细网格、逐行扫描高亮、第五章右移。 |
| `grid_metrics` | 复用 `text` | 网格标签、刻度尺、24 行/24 列标注与 576 计数。 |
| `decode_zoom` | 新增（依赖 `text`） | 解码放大图：1 个隐格 → 2×2 像素，连线指向网格区块；无卡片容器。 |
| `pixel_readout` | 新增（依赖 `text`） | 单像素色值读数：色块、R/G/B 通道条与数值、连线指回像素；无卡片容器。 |
| `caption` | 复用 `text` | 每拍一条字幕，关键词用 `aqua` 着色。 |

## 已执行的检查

- `node scripts/gate.cjs plan examples/pixel-grid-demo`：无 BLOCK；3 个新增元素进入 REVIEW（理由已声明）。
- `node scripts/gate.cjs code examples/pixel-grid-demo`：无 BLOCK、无 ISSUE；3 个 REVIEW 元素（原有 `pixel_scale_card` / `pixel_value_card` 已改为无容器的 `decode_zoom` / `pixel_readout`）。
- `python scripts/build.py examples/pixel-grid-demo --out examples/pixel-grid-demo/demo.html`：成功（字体轮廓、锁校验、门禁通过）。
- `python scripts/render.py ... --check-only`：`PASS: deterministic frames, no browser errors, storyboard saved`；`demo.gate.json` 为 `PASS_RUNTIME_TRACE`（288 个采样时刻）并包含 `text_gate`：`min_font_px: 19`、`max_chars_per_frame: 68`、`max_text_runs_per_frame: 10`（限额 19 / 72 / 10）。
- 全片 60fps 逐帧文本复核（1320 帧）：无字号 / 文本行数 / 字符数超限；峰值 10 条文本、68 字符。
- `npm test`：全绿（在重建预览页与选择器快照后）。
- 视觉抽查：2.6 / 4.15 / 6.2 / 8.35 / 10.8 / 12.55 / 14.6 / 16.95 / 19.2 s 帧及 0.12–0.75 s 标题牌入场序列；未见文字溢出、元素重叠或标题牌越界。

## 限制

- 未导出 MP4（仅做冒烟测试与 HTML 预览）；未做盲测式的视觉相似度评估。
- 去噪过程用阈值定格模拟，不是扩散模型的真实采样轨迹。
