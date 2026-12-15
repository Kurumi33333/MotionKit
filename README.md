<div align="center">

# MOTIONKIT

**One visual identity. Any concept.**

面向 AI Agent 的通用 MG 教学视频生产系统。

`Design System` · `Motion Engine` · `Agent Skill` · `HTML → MP4`

[快速开始](#快速开始) · [技能规范](SKILL.md) · [组件手册](docs/library.md) · [质量验收](docs/qa.md)

</div>

---

## 为什么需要 MotionKit？

主题可以改变，视觉语言不应该每次重新发明。MotionKit 将视觉规范、动态构图、运动曲线和视频导出流程固化为可执行的共享运行库，让 Agent 专注于知识表达而非重复设计。

| 核心能力 | 解决的问题 |
| :--- | :--- |
| **Design System** | 统一配色、字体、非对称几何与层级 |
| **Motion System** | 精准缓动、有限 Spring、连续主体运动 |
| **Composition** | 大幅波浪形变，随章节改变画面重心 |
| **Typography** | 12 FPS 离散文字姿态与切角底板 |
| **Scene Grammar** | 对比、流程、因果、序列与解构 |
| **Render Engine** | 确定性时间轴、HTML 预览及 MP4 导出 |

## 快速开始

安装 Python 3.10+、FFmpeg / ffprobe，以及项目所需字体。

```bash
pip install -r requirements.txt
python -m playwright install chromium
python scripts/build.py examples/concept-demo --out examples/concept-demo/demo.html
python scripts/render.py examples/concept-demo/demo.html --out examples/concept-demo/demo.mp4 --check-only --width 960
```

打开 HTML，确认视觉效果后再正式导出：

```bash
python scripts/render.py examples/concept-demo/demo.html --out examples/concept-demo/demo.mp4
```

默认输出 1920 × 1440、4:3、60 FPS、H.264。

## 与 Agent 一起使用

将仓库作为完整的 `motionkit` 技能目录安装到支持 Agent Skills 的客户端，或直接让 Agent 阅读 [SKILL.md](SKILL.md)。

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
├── SKILL.md
├── runtime/          # 共享组件和运动原语
├── templates/        # 新项目模板
├── examples/         # 跨领域示例
├── scripts/          # 构建、校验、逐帧导出
├── references/       # 视觉参考
└── docs/             # 规范及验收
```

## 版本与边界

核心运行库采用版本锁定。实际内容、素材及叙事由每个项目提供，视觉一致性仍需要参考构图与人工验收。不要将可执行框架误解为无需艺术判断的自动视频生成器。

视觉语言受 P3 Reload 启发，但不包含游戏原版音乐或官方视觉资产；不是 Atlus 官方项目。
