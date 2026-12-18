<div align="center">

<img src="references/readme/hero.svg" width="100%" alt="Theo-Motion brand poster">

# Theo-Motion

**Agent-native Motion Design System**

**theoryu. motion — One visual identity. Any concept.**

面向 AI Agent 的通用 MG 教学视频生产系统。

`Design System` · `Motion Engine` · `Agent Skill` · `HTML → MP4`

[品牌预览站（在线预览）](https://preview.theoryu.me/preview/) · [HTML 源文件](preview/index.html) · [快速开始](#快速开始) · [技能规范](SKILL.md) · [组件手册](docs/library.md) · [质量验收](docs/qa.md)

</div>

---

## 在线体验

[打开 Design System Preview](https://preview.theoryu.me/preview/) · [图标组件](https://preview.theoryu.me/preview/#icons)

预览站展示真实运行库中的几何、背景、字体、图标与动效组件，而非静态设计稿。

## Visual language / 视觉语言

![四种品牌颜料](references/readme/palette.svg)

四种固定颜料，衍生出统一的视觉层级与语义色彩。

![17 个真实语义图标](references/readme/icons.svg)

17 个语义图标，直接取自运行库的独立多边形轮廓，而非通用图标套壳。

![ASCII 解构概念图](references/readme/ascii.svg)

ASCII 解构构图示意：高密度字符、可辨识轮廓与结构层次。实际动态效果见在线预览。

![衬线排版概念图](references/readme/type.svg)

衬线排版方向示意；正式视频使用 Theoryu Editorial 矢量字形。

## 为什么需要 theoryu. motion？

主题可以改变，视觉语言不应该每次重新发明。theoryu. motion 将视觉规范、动态构图、运动曲线和视频导出流程固化为可执行的共享运行库，让 Agent 专注于知识表达而非重复设计。

| 核心能力 | 解决的问题 |
| :--- | :--- |
| **Design System** | 统一配色、字体、非对称几何与层级 |
| **Motion System** | 精准缓动、有限 Spring、连续主体运动 |
| **Composition** | 单一语义背景贯穿全片，随章节改变画面重心 |
| **Typography** | 全衬线矢量字形、12 FPS 离散文字姿态与切角底板 |
| **Scene Grammar** | 对比、流程、因果、序列与解构 |
| **Render Engine** | 确定性时间轴、HTML 预览及 MP4 导出 |

## Production pipeline / 生产流程

![生产流程](references/readme/flow.svg)

## 快速开始

安装 Node 18+、Python 3.10+、FFmpeg / ffprobe。在仓库根目录运行 `python scripts/fetch_brand_fonts.py` 校验仓库内置字体。无需同步外部网站。

**01 / 构建与预览**

```bash
npm install
npm test
npm run build:preview  # 从磁盘自动收集资产，生成仓库页 preview/index.html 与选择器路由 preview/preset-picker.html
npm run picker:serve   # 热更新服务：仓库 http://127.0.0.1:4780/ · 选择器 http://127.0.0.1:4780/picker（选择写入 preset-selection.json）
pip install -r requirements.txt
python -m playwright install chromium
python scripts/build.py examples/concept-demo --out examples/concept-demo/demo.html
python scripts/render.py examples/concept-demo/demo.html --out examples/concept-demo/demo.mp4 --check-only --width 960
```

**02 / 正式导出**

打开 HTML，确认视觉效果后再正式导出：

```bash
python scripts/render.py examples/concept-demo/demo.html --out examples/concept-demo/demo.mp4
```

默认输出 1920 × 1440、4:3、60 FPS、H.264。

## 与 Agent 一起使用

仓库根目录即 Agent Skill 包（`SKILL.md` 在根目录，frontmatter `name: motionkit`）。将整个仓库安装/链接到支持 [Agent Skills 开放规范](https://agentskills.io/specification) 的客户端，或直接让 Agent 阅读 [SKILL.md](SKILL.md)。具体安装路径由客户端决定。

> 调用 `motionkit` Skill，制作一期关于「主题」的 MG 教学视频。复用锁定的视觉系统和动效组件，以直观视觉解释概念，先交付 HTML 并进行视觉验收。

## 设计原则

- 一幕一个核心概念；画面负责解释，文字负责引导。
- 色块参与构图，转场参与叙事。
- 角色、物体和镜头运动保持连续；只有文字使用刻意的离散帧动画。
- 不伪造技术结果，不添加无意义的图标，不用多余回弹。
- 不把软件界面、PPT 或模板卡片冒充 MG 作品。

## 项目结构

```text
Theo-Motion/                          # 根目录 = Agent Skill 包 + 四库一 Gate
├── README.md
├── SKILL.md                          # Agent Skills 入口（先读它）
├── runtime/                          # 【预设库】背景与组件：presets.json = 预设目录、ascii-art.js = ASCII 3D / DECK、ocean.js …
├── brand/ · templates/               # 【素材库】Logo/字体/品牌 Token、项目模板；动效数值锚点在 runtime/tokens.json → motion.ascii3d
├── docs/ · references/ · preview/ · examples/   # 【参考库】规范 Design MD、视觉参考、活体预览（preview/preset-picker.html 选择器）、参考作品
├── scripts/                          # 【Gate】门禁与自检：ascii-density-gate.cjs、preset-picker.cjs、test_*.cjs（含覆盖率 test_coverage.cjs、组件纳入 test_component_onboarding.cjs）、build/render/relock
├── component-registry.json · animation-registry.json   # 组件注册表 · 动画预设注册表
├── style-lock.json                   # 运行库 SHA-256 校验
├── output/                           # 渲染产物输出目录（内容不入库，仅保留 .gitkeep）
└── package.json                      # npm test / sync:brand / build:preview / picker:serve
```

## theoryu. Brand System / 品牌视觉系统

Theo-Motion 的本地 brand/theoryu.tokens.json 是唯一视觉规范来源；历史网站快照仅作为来源记录。字体、Token、几何与动效全部内置。

[品牌规范](docs/brand-system.md) · [可交互预览站](https://preview.theoryu.me/preview/) · [Token 快照](brand/theoryu.tokens.json) · [组件手册](docs/library.md)

品牌标识采用 B02 欧式签名字形与 IQD 解构背景，沿用官网冰白至亮青渐变。 [SVG 品牌资产](brand/logo.svg) 与个人网站 Favicon 保持一致。

背景按内容二选一：`ascii-deconstruct`（即 **ASCII 3D / DECK**：192×104 字符网格、纯 JS 3D 透视相机、五张悬浮塔罗牌，弹簧驱动聚拢/散开、推近/拉远、扇面收束/展开）或 `ocean`；一个作品全程只用一种，不在循环中混用或切换。旧 blueprint、radial、split、spectrum、converge、rebuild 已退役。ASCII 3D 背景必须通过密度与场景自检 Gate，详见 [ASCII 3D 规范](docs/ascii-art.md)。

## IQD / 独立四边形解构

![IQD 算法输出：三种构成及其形态变化](references/iqd.svg)

每层四个顶点、独立形态、独立关键姿势。禁止相同形状的位移复制；算法通过凸性与相似度检查约束变体。三种构成按章节确定性轮换。

[算法规范](docs/geometry.md) · [运行库](runtime/geometry.js) · [测试](scripts/test_geometry.cjs)

## Typography / 全衬线文字系统

**中文、英文、标题、正文、标签统一使用真实衬线矢量轮廓。** Theoryu Editorial 是主字体；缺失的中文字符使用官网已声明、固定版本的 Noto Serif CJK SC 补齐。所有字形都在构建时转成路径并嵌入 HTML，不依赖浏览器或系统字体回退。

[字体规范与跨平台构建方式](docs/typography.md)

## Agent Consistency / 强制复用 Gate

先规划，再编码，再渲染验收。已有组件必须复用；缺失能力走两档：项目内原型必须在 `component-plan.json` 声明 `onboarding: "prototype-only"`（REVIEW，永不入库），入库组件按 [组件纳入规则](docs/governance.md#new-component-onboarding) 登记并由 gate / render / npm test 三层兜底。

[组件注册表](component-registry.json) · [动画预设](animation-registry.json) · [Gate 规范](docs/governance.md) · [组件纳入规则](docs/governance.md#new-component-onboarding) · [参考优先级](references/README.md) · [覆盖率门禁](scripts/test_coverage.cjs) · [组件纳入门禁](scripts/test_component_onboarding.cjs)

## 版本与边界

核心运行库采用版本锁定。实际内容、素材及叙事由每个项目提供，视觉一致性仍需要参考构图与人工验收。不要将可执行框架误解为无需艺术判断的自动视频生成器。

视觉语言由 Theo-Motion 独立维护，构建无需个人网站。

[测试记录](TEST_RESULTS.md) · 公开版本保留通用运行库，不包含原游戏项目专属素材。