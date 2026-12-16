<div align="center">

# MOTIONKIT

**One visual identity. Any concept.**

面向 AI Agent 的通用 MG 教学视频生产系统。

`Design System` · `Motion Engine` · `Agent Skill` · `HTML → MP4`

[品牌预览站（在线预览）](https://motionkit-brand-preview.pages.dev/preview/) · [HTML 源文件](motionkit/preview/index.html) · [快速开始](#快速开始) · [技能规范](motionkit/SKILL.md) · [组件手册](motionkit/docs/library.md) · [质量验收](motionkit/docs/qa.md)

</div>

---

![IQD 独立四边形解构参考](motionkit/references/iqd.svg)

> 这里展示 IQD 几何算法。品牌视觉以 theoryu. 预览站和同步后的官网 Token 为准。

## 为什么需要 MotionKit？

主题可以改变，视觉语言不应该每次重新发明。MotionKit 将视觉规范、动态构图、运动曲线和视频导出流程固化为可执行的共享运行库，让 Agent 专注于知识表达而非重复设计。

| 核心能力 | 解决的问题 |
| :--- | :--- |
| **Design System** | 统一配色、字体、非对称几何与层级 |
| **Motion System** | 精准缓动、有限 Spring、连续主体运动 |
| **Composition** | 多种语义背景状态，随章节改变画面重心 |
| **Typography** | 全衬线矢量字形、12 FPS 离散文字姿态与切角底板 |
| **Scene Grammar** | 对比、流程、因果、序列与解构 |
| **Render Engine** | 确定性时间轴、HTML 预览及 MP4 导出 |

## 快速开始

安装 Node 18+、Python 3.10+、FFmpeg / ffprobe。进入 motionkit 目录后，运行 node scripts/sync-brand.mjs --source ../theoryu-status 同步网站 Token（或在官网更新部署后运行 node scripts/sync-brand.mjs），再运行 python scripts/fetch_brand_fonts.py --with-fallback 获取 Theoryu Editorial 字体及官网声明的 CJK 后备字形。

**01 / 构建与预览**

```bash
cd motionkit
npm install
npm test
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

将仓库内的 `motionkit/` 完整目录安装到支持 [Agent Skills 开放规范](https://agentskills.io/specification) 的客户端，或直接让 Agent 阅读 [SKILL.md](motionkit/SKILL.md)。目录名与 frontmatter 中的 `name` 一致。具体安装路径由客户端决定。

> 调用 MotionKit，制作一期关于「主题」的 MG 教学视频。复用锁定的视觉系统和动效组件，以直观视觉解释概念，先交付 HTML 并进行视觉验收。

## 设计原则

- 一幕一个核心概念；画面负责解释，文字负责引导。
- 色块参与构图，转场参与叙事。
- 角色、物体和镜头运动保持连续；只有文字使用刻意的离散帧动画。
- 不伪造技术结果，不添加无意义的图标，不用多余回弹。
- 不把软件界面、PPT 或模板卡片冒充 MG 作品。

## 项目结构

```text
MotionKit/
├── README.md
└── motionkit/
    ├── SKILL.md        # Agent Skills 入口
    ├── runtime/        # 共享组件和运动原语
    ├── style-lock.json # 运行库 SHA-256 校验
    ├── templates/      # 新项目模板
    ├── examples/       # 跨领域示例
    ├── scripts/        # 构建、校验、逐帧导出
    ├── references/     # 视觉参考
    └── docs/           # 规范及验收
```

## theoryu. Brand System / 品牌视觉系统

MotionKit 直接消费个人网站 `https://status.theoryu.me` 的唯一品牌规范。四种基础颜料、衍生语义 Token、Theoryu Editorial 字体、排版比例、几何规则和动效节奏均从网站导出，不再维护视频专属主题。

[品牌规范](motionkit/docs/brand-system.md) · [可交互预览站](https://motionkit-brand-preview.pages.dev/preview/) · [Token 快照](motionkit/brand/theoryu.tokens.json) · [组件手册](motionkit/docs/library.md)

背景按内容选择 split / spectrum / converge / rebuild / ascii-deconstruct / ocean；旧 blueprint 与 radial 已退役。ASCII 解构背景必须通过密度 Gate，详见 [ASCII Deconstruct 规范](motionkit/docs/ascii-art.md)。

## IQD / 独立四边形解构

![IQD 算法输出：三种构成及其形态变化](motionkit/references/iqd.svg)

每层四个顶点、独立形态、独立关键姿势。禁止相同形状的位移复制；算法通过凸性与相似度检查约束变体。三种构成按章节确定性轮换。

[算法规范](motionkit/docs/geometry.md) · [运行库](motionkit/runtime/geometry.js) · [测试](motionkit/scripts/test_geometry.cjs)

## Typography / 全衬线文字系统

**中文、英文、标题、正文、标签统一使用真实衬线矢量轮廓。** Theoryu Editorial 是主字体；缺失的中文字符使用官网已声明、固定版本的 Noto Serif CJK SC 补齐。所有字形都在构建时转成路径并嵌入 HTML，不依赖浏览器或系统字体回退。

[字体规范与跨平台构建方式](motionkit/docs/typography.md)

## Agent Consistency / 强制复用 Gate

先规划，再编码，再渲染验收。已有组件必须复用；缺失能力可以创新并标为 REVIEW，而非一律禁止。

[组件注册表](motionkit/component-registry.json) · [Gate 规范](motionkit/docs/governance.md) · [参考优先级](motionkit/references/README.md)

## 版本与边界

核心运行库采用版本锁定。实际内容、素材及叙事由每个项目提供，视觉一致性仍需要参考构图与人工验收。不要将可执行框架误解为无需艺术判断的自动视频生成器。

视觉语言以 theoryu. 个人网站为唯一品牌来源。MotionKit 复用网站的颜色、字体、排版、几何与动效规范，不再维护独立视频主题。

[测试记录](motionkit/TEST_RESULTS.md) · 公开版本保留通用运行库，不包含原游戏项目专属素材。