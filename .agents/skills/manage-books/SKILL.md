---
name: manage-books
description: 在本个人站（EmptySet Software）中快速新建书籍（Books）或为已有书籍新增、调整章节，自动生成规范的 book.yaml 与 Markdown 章节文件，并正确配置免费试看（free）与付费解锁（paid）。触发场景：用户说"新增一本书"、"创建一本新书"、"给某本书加一章"、"把某章改成试看/付费"、"管理 Books"。
---

# Manage Books（个人站书籍与章节管理）

本 Skill 用于在 `content/books/` 中标准化地创建新书、追加章节、调整试看权限与定价。

## 数据模型约定

每本书位于 `content/books/<book-slug>/`（`book-slug` 仅用小写英文、数字、连字符）：

- `book.yaml`：书的元信息与定价
  - `title`（必填）：书名
  - `subtitle`（可选）：副标题
  - `description`（必填）：简介
  - `cover`（可选）：封面路径，放在 `public/covers/books/<book-slug>.jpg`，写 `/covers/books/<book-slug>.jpg`
  - `status`：`draft` | `serialized`（连载中）| `published`（已完结）
  - `publishedAt`：`YYYY-MM-DD`
  - `pricing`：
    - `currency`：如 `USD`、`CNY`
    - `amountCents`：整数分（`0` 表示整本免费，`1990` 表示 `$19.90`）
    - `stripePriceId`：可选；留空时结账接口会按 `currency` + `amountCents` 动态创建价格
- `NN-<chapter-slug>.md`：章节 Markdown 文件（按 `order` 升序排列）
  - `title`（必填）：章节标题
  - `part`（可选）：分卷名，用于在目录中分组
  - `order`（可选）：数字序号，默认取文件名前缀
  - `access`：`free`（整章免费试看）或 `paid`（需购书解锁）
  - `summary`（可选）：本章提要（付费章节未解锁时展示给读者）
  - `status`：`draft`（草稿不上线）或 `published`

## 常用操作步骤

### 1. 新增一本书

运行内置脚本（在仓库根目录执行）：

```bash
pnpm new:book <book-slug> "<书名>" --subtitle "<副标题>" --description "<简介>" --price <分> --currency USD --status serialized
```

示例（创建一本 `$19.90` 的连载书）：

```bash
pnpm new:book system-design-notes "系统设计实战笔记" --subtitle "高可用架构拆解" --description "从零拆解真实生产系统的取舍与演进。" --price 1990 --currency USD --status serialized
```

脚本会自动生成 `content/books/<book-slug>/book.yaml` 和默认试看第一章 `01-preface.md`。

### 2. 给已有书籍新增章节

运行内置脚本（自动递增两位数序号）：

```bash
# 新增免费试看章
pnpm new:chapter <book-slug> <chapter-slug> "<章节标题>" --free --part "<分卷名>" --summary "<本章提要>"

# 新增付费章（默认 --paid）
pnpm new:chapter <book-slug> <chapter-slug> "<章节标题>" --paid --part "<分卷名>" --summary "<本章提要>"
```

若仍在写作中不想上线，附加 `--draft`。

### 3. 修改试看范围、定价或顺序

- **试看 / 付费切换**：直接修改对应章节 `.md` 文首的 `access: free` 或 `access: paid`。
- **调整顺序**：修改 `order` 数字（推荐同步重命名文件前缀 `01-`、`02-` 保持目录直观）。
- **修改价格**：修改 `book.yaml` 的 `pricing.amountCents`（或填 `pricing.stripePriceId`）。

### 4. 修改后验证

每次增改书或章节后，执行：

```bash
pnpm test
```

确保 `lib/books.ts` 解析校验无报错。
