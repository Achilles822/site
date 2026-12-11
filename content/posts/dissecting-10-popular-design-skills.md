---
title: 我拆了 10 个爆火设计 Skills 源码，发现好 UI 根本不是靠 Prompt 写出来的
date: 2026-12-11
description: 拆解 GitHub 和 X 上 10 个热门前端设计 Skills 源码，浓缩为 4 条工程分水岭、可直接复用的“反 AI 味”硬指标，以及 4 套不打架的实战组合。
cover: /covers/dissecting-10-popular-design-skills.jpg
---

这几天把 GitHub 和 X 上最火的 10 个前端设计 Skills 翻了一遍源码（5 个中文/华人作者 + 5 个国际/官方项目）。

看完有个很直接的感受：做得稳的几个仓库，底层都不是“把审美形容词写得更高级”，而是一套**带按需路由、带脚本计算、带真机验收的小型前端工程脚手架**。

下面把长文压干，只留最核心的分类、4 条工程分水岭和一套能直接抄走的硬指标。

## 一、10 个热门设计 Skills 速览（按路数分 4 类）

**1. 完整工作流 + 脚本验收派（真实交付最稳）**

- **huashu-design**（花叔 `@alchaincyf`）：风格样张库先给 3 方向挑选 + Playwright 校验与导出脚本，擅长交互原型、可编辑 PPTX 和小红书图文。
- **oil-ui + oil-motion-effect**（Oil `@I_am_oil_oil`）：轻路径按需加载 + 3 方向对比页 + 视觉减法 + Chrome 截图与逐帧动效体检，适合真实 Web/App/后台与精细动效。
- **guizang-social-card-skill**（归藏 `@op7418`）：锁死瑞士网格与杂志骨架、禁用自由配色，脚本查溢出再出 PNG，专打小红书卡片与公众号封面。

**2. 知识库 / 设计系统合同派（锁死全站一致性）**

- **ui-ux-pro-max-skill**（`nextlevelbuilder`）：10 张 CSV 知识库 + 纯 Python BM25 本地查表，按行业拼出 `MASTER.md`，适合从 0 搭设计系统。
- **awesome-design-md**（VoltAgent）：逆向 Stripe、Linear、Vercel、Apple 等成熟品牌的纯文本 `DESIGN.md` 合集，拿来直接对齐大厂视觉。
- **impeccable**（Paul Bakaus）：`/audit → /normalize → /polish` 三步质检流，强制 OKLCH、禁纯黑纯白，擅长存量项目 UI 翻新。

**3. 轻量画布 / 演示交付派（单文件 HTML，开箱即用）**

- **baoyu-design**（宝玉 `@JimLiu`）：探测宿主后按页面配方路由，产出单文件 HTML 原型、落地页和看板。
- **frontend-slides**（Zara `@zarazhangrui`）：先可视化预览挑风格，再零依赖产出高动效单文件网页 PPT（支持 PPTX 转换）。

**4. 纯规则 / 反 AI 味约束派（零脚本依赖，门槛最低）**

- **frontend-design**（Anthropic 官方）：单文件规则鼻祖，写代码前先定鲜明审美流派，适合最低成本兜底。
- **taste-skill**（`Leonxlnx`）：用 3 个 1–10 旋钮量化构图、动效和密度，连 AI 味文案与假数据一起封杀，做营销落地页很炸。

## 二、源码里藏着的 4 个工程分水岭

![头部设计 Skills 的 4 层工程架构](/images/posts/dissecting-10-popular-design-skills/fig1-architecture.jpg)

### 1. 上下文按需加载，不再硬塞万字 Prompt

规则写太长，模型注意力必然稀释。头部项目基本走了两条路：

- **渐进式披露**：像 `oil-ui`、`baoyu-design`，主文件只管路由，真遇到动效、生图或窄屏适配才按需读对应的 `references/*.md`。
- **本地查表**：`ui-ux-pro-max-skill` 直接把风格、色板、字体、UX 规范拆进 CSV，用零依赖 Python BM25 脚本按行业检索，拼成 `MASTER.md` 再写代码。

### 2. 确定性全交给脚本（Scripts Over Prose）

大模型擅长审美取舍，但不擅长像素计算和格式转换。

`huashu-design` 把导出 PPTX/视频和 Playwright 校验全甩给 `scripts/`；归藏用脚本硬扫文字溢出和页脚碰撞；`oil-motion-effect` 连弹簧曲线都不让 AI 手写，直接跑 `spring.mjs` 按技术栈现算物理参数。**能用代码卡死的，绝不靠嘴提醒。**

### 3. 收窄自由度，比放开发挥更稳

让 AI “自由发挥一个高级页面”，十次有八次落回平均模板。做得好的库都在主动锁死选项：

- 归藏封死自由取色，只能用预设主题和固定网格槽位；
- `oil-ui` 规定工具/后台页第一屏必须直接出工作区或第一排数据，严禁在顶部硬塞营销口号和自我介绍；
- `impeccable` 规定写不出具体的暗环境使用场景，就不许开暗黑模式。

### 4. 隔离上下文 + 真机看图验收

让同一个 Agent 写完代码再自己夸两句，基本等于没验收。

`oil-ui` 要求主 Agent 截图自查后，另起隔离上下文打分评审，UX 走查时甚至不给预期路径，逼它只看真实页面猜怎么操作；`oil-motion-effect` 会模拟点击、悬停和疯狂连点，慢放导出逐帧图亲眼看手感；`impeccable` 把审计、归一和精修拆成三步，防止顾此失彼。

## 三、直接能抄走的“反 AI 味”硬指标

![去“AI 味”核心参数前后对照](/images/posts/dissecting-10-popular-design-skills/fig2-anti-slop.jpg)

就算不装 Skill，把下面这几条塞进项目规则（`DESIGN.md` / `.cursor/rules`）也立刻见效：

- **色彩**：禁用纯黑 `#000` 与纯白 `#fff`；用 `oklch()` 声明色阶，中性灰往品牌主色相带一点极低彩度（`0.005–0.01`）；正文对比度不低于 `4.5:1`，禁止彩色底铺灰字。
- **版式**：拉黑居中 Hero + 暗黑网格 + `BETA` 标签 + 三栏等宽图标卡；禁止卡片里套卡片；工具后台首屏直接进内容区；移动端热区不小于 `44×44px`。
- **动效**：
  - 禁 `transition: all .3s ease`，只动 `transform`、`opacity`、`clip-path`；
  - 弹窗从触发点 `0.95–0.97` 起步展开，禁 `scale(0)` 居中炸开；
  - 悬停上浮 `2–4px`、放大 `≤ 1.03`，按下立刻微缩到 `0.97` 回弹；
  - 进慢出快（离开时长为进入的 `60%–70%`），首屏总出场压在 `800ms` 内，状态切换必须可打断并响应 `prefers-reduced-motion`。
- **文案与落地**：删掉 `elevate / seamless`、“赋能 / 一站式”和 `99.99%`、`Jane Doe`，换成带零头的真实业务样本；HTML 原型进业务库必须用现有组件和 Token 重写，不直接拷样式或嵌 iframe。

## 四、3 个避坑 & 4 套组合

![4 套不打架的设计 Skill 实战组合](/images/posts/dissecting-10-popular-design-skills/fig3-combos.jpg)

**上手先避开 3 个坑：**

1. **别同时开四五个设计 Skill**——审美哲学互相打架，产出的页面反而四不像。
2. **装完看一眼 `scripts/` 和 `references/` 在不在**——旧版 CLI 偶发只拉单文件 `SKILL.md`，不放心直接 `git clone`。
3. **重验收类 Skill 必须配看图与本机浏览器**——缺渲染环境时，质检环节会退化成纯文本盲写。

**4 套不打架的精简组合：**

- **Web 产品 / App / 后台**：`oil-ui` + `oil-motion-effect`（需要对齐品牌风格再加 `awesome-design-md`）
- **存量项目 UI 翻新**：`impeccable` + 项目 `DESIGN.md`
- **原型 / 宣发 / 可编辑 PPT**：`huashu-design` 或 `baoyu-design`
- **中文社媒图文 / 网页演讲**：`guizang-social-card-skill` + `frontend-slides`

## 附：10 个仓库地址

1. `huashu-design`（花叔）：https://github.com/alchaincyf/huashu-design
2. `oil-ui` & `oil-motion-effect`（Oil）：https://github.com/oil-oil/oil-ui
3. `baoyu-design`（宝玉）：https://github.com/JimLiu/baoyu-design
4. `frontend-slides`（Zara）：https://github.com/zarazhangrui/frontend-slides
5. `guizang-social-card-skill`（归藏）：https://github.com/op7418/guizang-social-card-skill
6. `frontend-design`（Anthropic）：https://github.com/anthropics/skills/tree/main/skills/frontend-design
7. `ui-ux-pro-max-skill`：https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
8. `impeccable`（Paul Bakaus）：https://github.com/pbakaus/impeccable
9. `taste-skill`：https://github.com/Leonxlnx/taste-skill
10. `awesome-design-md`（VoltAgent）：https://github.com/VoltAgent/awesome-design-md
