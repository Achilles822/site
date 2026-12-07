# AGENTS.md

这个仓库是中文个人站点。改代码前先读 `docs/superpowers/specs/2026-11-25-personal-site-design.md`。

## 内容

- 文章：`content/posts/<slug>.md`。slug 是文件名，用英文或拼音。
- 书籍：`content/books/<book-slug>/`（含 `book.yaml` 与 `NN-<chapter-slug>.md`）。可使用项目 Skill `manage-books` 或 `pnpm new:book` / `pnpm new:chapter` 快速创建。
- 关于我：`content/about.md`。
- 封面文件放在 `public/covers/`（书籍封面放 `public/covers/books/`）。文首写 `cover: /covers/<file>`。
- 文章文首字段：`title`（必填字符串）、`date`（必填，`YYYY-MM-DD`）、`description`（可省略，省略后摘要为空）、`cover`（可省略）、`pinned`（可省略，只有布尔 `true` 才置顶）。
- 书籍章节文首字段：`title`（必填）、`part`（可选）、`order`（可选）、`access`（`free` | `paid`）、`summary`（可选）、`status`（`draft` | `published`）。
- 关于我文首只有必填的 `title`。
- 正文用 Markdown 直接渲染。不要引入 MDX，不要在正文里嵌 React 组件。

## 排序与页面

- 置顶在最前。置顶之间、未置顶之间都按日期从新到旧。日期相同按 slug 升序。
- `※` 只出现在首页卡片的日期前面。
- 日期显示为 `2026年11月25日` 这种不补零的中文格式。
- 站名常量是 `EmptySet Software`，放在 `lib/site.ts` 的 `siteName`。顶栏和浏览器标题都用它。页脚英文名为 `siteNameEn`（EmptySet Software）。

## 字体

不要下载或内联佳士得网站上的 ABC Arizona 文件。那是授权给佳士得的商业字体。

- 标题：Source Serif 4 + Noto Serif SC，字重 300，行高 1.2。顶栏站名 24px，卡片标题 24px，文章和关于我标题 40px。
- 日期、顶栏链接、置顶记号：Source Sans 3 + Noto Sans SC，14px，字重 300，行高 1.2。
- 卡片摘要：16px，字重 400，行高 1.5。
- 正文：18px，字重 400，行高 1.7，行宽 38em。
- 纸色 `#ffffff`，字色 `#222222`。

## 认证、数据库与付费墙

- 登录使用 Better Auth（Google / GitHub OAuth + 邮箱密码），挂载于 `/api/auth/[...all]`。
- 书籍支付使用 Stripe Checkout（`/api/books/checkout`）与 Webhook（`/api/webhooks/stripe`），权益存储在 Neon Postgres（`book_orders`、`book_entitlements`）。
- 没有配置 `DATABASE_URL` / `STRIPE_SECRET_KEY` 时，首页、文章、关于我、Books 列表与免费试看章节必须仍能正常打开。

## 托管

由 Vercel 进行服务端渲染与部署（私有仓库即可）。本地开发通过 `pnpm dev` 启动。
