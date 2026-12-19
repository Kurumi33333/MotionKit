# ASCII 3D / DECK — 高密度 3D ASCII 背景规范

ASCII 是构图材料，不是终端贴图，也不是稀疏字符噪声。它必须形成可辨认的主体、轮廓、体积与连续结构，并作为背景表演——在不遮挡主内容的前提下，把"聚拢、散开、推近、拉远、扇面收束、扇面展开"讲清楚。

一个作品只用一种背景：`ascii-deconstruct`（预设 id 沿用，实现为 **3D ASCII / DECK**）或 `ocean`，不混用、不在循环中切换。

## 运行入口

- Runtime：`runtime/ascii-art.js`（ENGINE + SCENE 同文件；换场景只改 SCENE 段）
- Adapter：`asciiDeconstructField(t)` / `brandBackground(t, "ascii-deconstruct")`
- Canonical field：`192 × 104` 字符格，`12 s` 无缝循环，`10` 个命名阶段，5 张塔罗牌
- API：`ASCII_ART.grid(t)` · `measure(frame)` · `difference(a,b)` · `maskDifference(a,b)` · `audit()` · `draw(t)` · `probe(t)` · `boxesAt(t)` · `SCENE` · `LIMITS` · `SCENE_LIMITS`
- Tokens：`tokens.json → motion.ascii3d`（`grid / spring / stops / stagger / staging / gate`；与 `SCENE`、`LIMITS`、`SCENE_LIMITS` 逐项一致，由测试兜底）

## 八条设计规则（做到这几条就得到目标效果）

| # | 规则 | 数值锚点 | 验收 |
|---|---|---|---|
| 1 | **密度**：网格翻倍、字形吃满格 | `192×104`；字号 `min(ch·1.14, cw·1.60)`；同色 run + `letterSpacing` 对齐格宽 | 覆盖率 ≥ 16%（192×104 的 16% ≈ 旧 96×52 的 70% 墨量） |
| 2 | **形体可读**：明暗/图案分层，不做单色平涂 | 白 `#` 轮廓 / 内框 / 菱形牌花 / 角标 + 青 `x` 牌面；背面 `o` 底 + 青环 + 白芯；3 档 tone | 正反一眼可辨，至少 3 种字形 |
| 3 | **比例与安全区**：放大且避开主内容，不强求完整入画 | 牌 `0.92 × 1.38`；扇面常驻左半屏；星盘等巨构允许**大幅局部裁切**（将主弧推至画框边缘外，仅保留单次广角喘息） | 扇面重心 `x ≤ 0.45W`，高度 `≥ 0.60H`（局部裁切预设单独声明 `framing: "partial-crop"`） |
| 4 | **动词表**：动作可数、可命名 | 只有三个动词：聚拢↔散开、推近↔拉远、扇面收束↔展开 | 10 个阶段全部可命名；无常驻旋转/随机漂移 |
| 5 | **空间联动**：位置+旋转+缩放+相机一起动 | 收束 `zoom 1.56`、散开 `1.18`、扇面滚转 `-1.66 rad`（≈95°）、滑移 `gx -1.02↔-0.24`、相机 `z 6.38↔4.26`、整组 yaw `-0.28↔1.08` | 每个动词至少同时驱动 3 个通道 |
| 6 | **曲线**：全通道欠阻尼 spring 阶跃叠加 | ζ 0.47–0.62（Gate 允许区间 [0.45, 0.80]）；每段 9.5% 反向预备（`windUp`）；错峰 0.04–0.055 s；起止速度为零 | 60 Hz 帧间位移峰值 ≤ 0.14（新版 `pose` 8.8 / 0.47 实测 0.128）；预回/过冲存在 |
| 7 | **闭环**：12 s 精确无缝 | 每段位移和为零 | `difference(grid(0), grid(12)) === 0` |
| 8 | **不穿模**：同框重叠只发生在投影，不在 3D 相交 | 扇面/牌叠共用一条深度车道步长 `Z_LANE 0.040`（牌厚 `0.016`）；扇面 `PIV_Y -1.72 / FAN_R 1.84 / FAN_A 0.40`；牌叠错位 `dx 0.10 / dy 0.036 / roll 0.062`；散开为上下两排：上排 2 张翻面牌、下排 3 张正面牌；翻面与深度变化在滑出 0.46 s 后单独进行（`flip` 弹簧 12.6 / 0.54，无反向预备角）；回聚先提前 0.50 s 翻正并回车道，落位后再 0.50 s 才滑入 | 240 Hz 逐帧 OBB-SAT：穿插 = 0、最小间隙 ≥ 0.004（`ASCII_CARD_CLIPPING` / `ASCII_CARD_NEAR_MISS`） |

## 12 s 编排（10 阶段）

| 时段 (s) | 阶段 | 动作 |
|---|---|---|
| 0.00–0.66 | `hold` 静置 | 垂直扇面在左半屏：整组滚转 −95°，zoom 1.0，gx −1.02 |
| 0.66–1.08 | `antic` 蓄力 | 整体压缩 0.90、反向转、相机微推 |
| 1.08–2.68 | `gather` 拉链收叠 | 按 `ZIP_ORDER` 中央先锁、逐张错峰合拢；滑向中左 gx→−0.24、放大 1.56×、相机推到 z≈4.76 |
| 2.68–3.46 | `split` 切牌绽开 | 整叠绽开成 `SPLIT_POSE`、yaw 甩到 1.08、zoom 1.68、相机左绕贴近 z≈4.26 |
| 3.46–4.10 | `regrip` 甩回齐叠 | 甩回牌叠位，相机回右 z≈4.82 |
| 4.10–5.60 | `scatter` 纵深飞散 | 逐张沿各自深度车道滑出（保持平行牌面），滑出 0.46 s 后牌 1 / 3 翻面、全员 yaw 与深度到位；整组缩到 1.18×、gx −0.58、相机拉远至 z≈6.38 |
| 5.60–7.05 | `hold2` 环绕视差 | 相机绕到 (−0.34, 0.32, 5.48) 做视差；6.55 s 起翻面牌提前翻正并回深度车道（`regather` 预备） |
| 7.05–8.20 | `regather` 反向咬合 | 7.55 s 起按反向 `ZIP_ORDER` 逐张滑回牌叠；整组收拢、放大回 1.56×、镜头推近 z≈4.80 |
| 8.20–10.00 | `fan` 滚转甩扇 | 整组转回 −95° 垂直扇面、左移回 −1.02、缩回 1.0×、相机拉远至 6.00 |
| 10.00–12.00 | `settle` 落定 | 阻尼收尾 |

## 弹簧参数（`tokens.motion.ascii3d.spring`，`[ω, ζ]`）

| 通道 | ω | ζ |
|---|---:|---:|
| `pose` 单张牌滑行 / 滚转 | 8.8 | 0.47 |
| `flip` 翻面 / yaw / 深度车道切换 | 12.6 | 0.54 |
| `body` 整组 yaw/pitch/位移 | 5.6 | 0.60 |
| `roll` 整组滚转 | 6.2 | 0.55 |
| `zoom` 整组缩放 | 8.2 | 0.49 |
| `cam` 相机推拉摇移 | 5.4 | 0.62 |

`windUp = 0.095`（每段先反向 9.5% 再出发）；错峰：收束 0.055 s / 散开 0.055 s / 聚拢 0.050 s / 展开 0.050 s。翻面与深度通道不带反向预备角（预备角会让牌边先扫过邻牌，直接破坏不穿模）；分段时序 `staging = { scatterOut: 0.46, unflipLead: 0.50, slideLead: 0.50 }`。

## Gate 门禁（`scripts/ascii-density-gate.cjs`）

Gate 是硬性 BLOCK，分两层，全部由 `node scripts/ascii-density-gate.cjs` 与 `npm test` 执行。

**1. 字符场密度**（9 个采样时刻：0 / 1.5 / 3 / 4.5 / 6 / 7.5 / 9 / 10.5 / 12 s）

| 指标 | 下限 |
|---|---:|
| 整体非空格覆盖率 | 16% |
| 焦点区覆盖率 | 25% |
| 最密局部窗口 | 56% |
| 最大 8 连通结构 | 3.5% |
| 不同字形数 | 3 |
| 采样相位间字符场变化 | 5.5% |
| 聚拢 / 展开两段的轮廓变化 | 2.5% |

**2. 场景自检**（`probe(t)` + `grid(t)`，60 Hz 扫完整环）

| 检查 | 通过条件 | 失败码 |
|---|---|---|
| 闭环 | `difference(grid(0), grid(12)) === 0` | `ASCII_LOOP_BREAK` |
| 构图 | 扇面重心 `x ≤ 0.45W`、高度 `≥ 0.60H` | `ASCII_NOT_LEFT_BIASED` / `ASCII_SUBJECT_TOO_SMALL` |
| 缩放 | `zoomMin ≤ 0.96` 且 `zoomMax ≥ 1.52` | `ASCII_NO_ZOOM_RANGE` |
| 相机 | `camZ` 行程 `≥ 1.0` | `ASCII_NO_DOLLY` |
| 滚转 | 扇面 `roll ≈ -1.66 ± 0.08`；牌叠取前半环滚转最接近 0 的帧，`|roll| ≤ 0.30` | `ASCII_NO_FAN_ROLL` / `ASCII_STACK_NOT_UPRIGHT` |
| 位移 | 扇面帧→牌叠帧 `|Δgx| ≥ 0.50`（牌叠帧同上，按运动自动取帧而非固定时刻） | `ASCII_NO_SLIDE` |
| 弹簧 | 所有 ζ ∈ [0.45, 0.80]；`windUp ∈ [0.05, 0.12]` | `ASCII_OFF_SPEC_SPRING` / `ASCII_NO_ANTICIPATION` |
| 连续性 | 60 Hz 相机/单牌位移峰值 `≤ 0.14` | `ASCII_HARD_CUT` |
| 不穿模 | 240 Hz 扫描 `boxesAt(t)`（牌局部 OBB，整组变换为刚体+等比缩放，不影响相交）：两两 OBB-SAT 穿插为 0、最小间隙 `≥ 0.004` | `ASCII_CARD_CLIPPING` / `ASCII_CARD_NEAR_MISS` |

## 否决清单（出现即 BLOCK 或退回）

- 稀疏点阵、靠留白充数的"高密度"；单色平涂的牌面或形体
- 主体居中或压到右侧主内容区；没有可命名动词的"随机漂移/常驻旋转"
- 只有缩放或只有平移（缺位置/旋转/缩放/相机联动）
- 用 `easeIO` / `outBack` 分段拼装、硬切、急停；循环接缝跳变
- 一个作品里混用 ASCII 与 Ocean，或循环中切换背景
- 把网格改回 96×52、把旧 2D 切片/立方体/折板场景当默认实现
- 在 project `content.js` 里使用原生 Canvas 文本 API

## 预设目录与选择器

- 目录单一真源：`runtime/presets.json`（`default` + `backgrounds[]`：`id / family / name / zh / short / weight / tagline / bestFor / avoid / engine / scene / density / cycle / phases`）。id 必须与 `runtime/brand-backgrounds.js` 的 `BRAND_BACKGROUND_STATES` 完全一致，`scripts/preset-picker.cjs` 与 `scripts/test_presets.cjs` 会拦截不一致。`weight` 只取 `default`（默认主选）或 `alternate`（备选）。
- 站点与路由：`npm run build:preview`（`scripts/shelf.cjs --build`）从磁盘自动收集预设、组件、图标、原语与品牌资产，生成 `preview/index.html`（资产仓库）与 `preview/preset-picker.html`（选择器路由）；`npm run picker:serve` 启动 `http://127.0.0.1:4780/`（仓库）与 `/picker`（选择器）两个热更新路由——每次请求都重新读磁盘并重跑 Gate，页面每 1.5s 轮询 `/api/revision`，预设 / SCENE / 模板 / tokens 一改就自动刷新。线上由 Cloudflare Pages 随 `main` 自动部署，仓库在 `/preview/`、选择器在 `/preview/preset-picker.html`（静态版只能下载/复制 JSON）；只有本地服务会把选择写入项目根目录 `preset-selection.json`，Agent 读取 `preset` 即可（页面只做选择，不收集自由文本偏好）。页面样式内联 `brand/theoryu.css`，只消费品牌 token（无自造色值、圆角或第二套字体）。
- 仓库条目元数据：`component-registry.json` 的 `library` 给出每个组件角色的 `title / zh / intro / where / weight / whenToUse / avoid / source / shelf`，`semantic_icons[]` 给出图标的 `intro / whenToUse / weight`；`weight` 取 `required / primary / supporting / rare`（见 `weight_legend`）。`shelf` 决定页面归属：`component`（组件区，默认）、`object`（物体运动独立板块）、`covered`（已在上方专属章节展示，不在组件区重复）；已退役的 `sprite_sequence / polygon_morph / arrow` 不再注册。仓库页按此展示介绍、用途、权重与体检标签（Gate、自动 / 孤儿），**所有段落由脚本生成，模板里不写死清单**。
- 配置选择顺序：用户显式选择（`preset-selection.json` 或对话）> 交互时让用户用选择器挑 > 无交互时按 `bestFor` / `avoid` 从目录匹配（默认 `default`）> 仅在并驾齐驱 / 无匹配 / 要做新预设时询问。
- 新增第二个 ASCII 预设前，必须先把 `SCENE_LIMITS` 从 DECK 专属参数化：通用契约（闭环、密度下限、spring ζ / windUp、60Hz 帧位移）与每预设场景契约（构图重心、缩放 / 滚转 / 滑移范围）分开，否则新形体会被现有 Gate 误判为 BLOCK。

## 给 Agent 的用法（复用优先，少靠自由发挥）

1. 从 `tokens.motion.ascii3d` 读数值锚点；不要自创密度、阻尼或缓动函数。
2. 换画面只动 `SCENE` 段（形体、三态位姿表、编排表、图案配方）；`ENGINE`（投影/光栅/字符选择/run 绘制/spring）保持不动。
3. 新写场景必须实现 `grid(t)` 与 `draw(t)`，并继续用 `ASCII_ART.measure / difference / audit` 与 Gate 自检。
4. 调整阈值时同步 `LIMITS` / `SCENE_LIMITS` 与 `tokens.motion.ascii3d.gate`，`scripts/test_ascii_density.cjs` 会拦截漂移。
5. 改完 SCENE 或任何锁定文件后，必须走完整闭环：bump `package.json` 与 `component-registry.json` 版本 → `npm run relock`（重算 `style-lock.json`，禁止手改哈希）→ `npm run build:preview`（同时重建仓库页与选择器页）→ `npm test`。`test_shelf.cjs` 会拦截快照陈旧、注册资产未出现在仓库、元数据缺失或 ORPHAN 标签漂移。
6. 正例：当前 `SCENE DECK`；反例（已退役）：96×52 切片解构、立方体、折板。

```bash
node scripts/ascii-density-gate.cjs   # 单跑门禁
node scripts/test_ascii_density.cjs   # 密度 + 场景自检断言
npm test                              # 全套门禁
```
