# 同类产品调研：稍后读 / 收藏 / 消化系统

> 调研日期：2026-08-05
> 范围：开源自托管为主，商业产品（Cubox）作参照

## 一、核心结论

1. "收藏 + 提醒"赛道在开源世界有大量成熟项目，但**几乎没有人做"待读队列清零 + 手动消化 + 间隔复习"的完整状态机**。多数产品停留在"存进来 + 标注 + 搜索"，这正是知识流的差异化空间。
2. 与知识流最接近的三个优秀参考：
   - **Readeck**（内容不可变归档 + 轻量 + 高亮/合集）
   - **Karakeep**（AI 自动整理 + 列表结构 + 全页归档）
   - **Lektr**（active recall：高亮汇总 + 每日间隔复习，验证了"笔记 + 复习"闭环）
3. 行业共识的能力基线：一键保存入口（扩展/分享面板）、全文搜索、内容快照/防死链、标签 + 列表/合集、PWA/离线。这些大多对应知识流 PRD 的 P1/P2。

## 二、项目对比

| 项目 | 定位 | 技术栈 | 归档/快照 | 标注/高亮 | 分类方式 | 复习 | 移动端 | 许可 |
|---|---|---|---|---|---|---|---|---|
| [Karakeep](https://github.com/karakeep-app/karakeep) | 存一切 + AI 整理（原 Hoarder） | Next.js + Drizzle + tRPC + Meilisearch + Puppeteer | 全页归档（monolith）+ 视频 | 高亮 | 列表 + LLM 自动标签 | 无 | iOS/Android + 扩展 | AGPL-3.0 |
| [Wallabag](https://github.com/wallabag/wallabag) | 经典稍后读（2013 起） | PHP/Symfony + PostgreSQL + Redis | 文章正文入库 | 注释（网页端） | 标签 + 自动规则 | 无 | 原生 iOS/Android | MIT |
| [Readeck](https://codeberg.org/readeck/readeck) | 轻量稍后读 + 阅读器 | Go 单二进制 + SQLite | 每篇不可变 ZIP（文本+图片） | 高亮 | 标签 + 合集 | 无 | PWA | AGPL-3.0 |
| [Shiori](https://github.com/go-shiori/shiori) | 极简 Pocket 克隆 | Go + SQLite | 文章快照 | 无 | 标签 | 无 | 无（Web） | MIT |
| [Linkwarden](https://github.com/linkwarden/linkwarden) | 协作书签 + 归档 | Next.js + PostgreSQL | 截图 + PDF + 单文件 HTML + Wayback | 阅读标注 | 合集/子合集 + 多标签 | 无 | 原生 iOS/Android | AGPL-3.0 |
| [Linkding](https://github.com/sissbruecker/linkding) | 极简书签管理 | Django + SQLite | 无（仅链接） | 无 | 标签 + 全文搜索 | 无 | 无（Web） | MIT |
| [Omnivore](https://github.com/omnivore-app/omnivore) | 稍后读（云服务已停，转自托管） | TypeScript + Next.js + GraphQL + Postgres + Readability | 正文提取 | 高亮 + 笔记 | 标签（Labels） | 无 | 原生 + PWA + 扩展 | AGPL-3.0 |
| [Lektr](https://github.com/lektr/lektr) | 个人知识库 + active recall | 本地优先，早期开发 | 高亮汇总 | 高亮 | 来源/标签 | **每日间隔复习（FSRS）** | Web | 开源 |
| [Polar Bookshelf](https://github.com/flaw/polar-bookshelf) | 增量阅读 + 记忆 | Electron + PDF.js | 文档本地 | 高亮 + 标注 | 文件夹/标签 | **间隔重复 + Anki 导出**（已停更） | 桌面 | AGPL-3.0 |
| Cubox（商业参照） | AI 稍后读（中文用户最熟） | 商业闭源 | 正文快照 | 高亮/标注 | 分类 + 标签 | 有限回顾 | 全端 | 商业 |

## 三、关键启示（按可借鉴程度排序）

### 1. 内容快照是"防收藏失效"的行业标配

Readeck 把每篇文章存为不可变 ZIP（文本 + 图片）；Linkwarden 存截图 + PDF + 单文件 HTML 并可送 Wayback Machine；Karakeep 用 monolith 全页归档。

→ 知识流 PRD 的 `snapshot` 字段方向正确，v0.5（F-08）应优先实现：保存正文/图片到本地，链接失效仍可读。

### 2. 复习闭环被验证：Lektr / Polar

Lektr 的核心价值主张与知识流几乎同构："把读过的内容通过每日间隔复习内化"。它做的是高亮汇总复习；知识流做的是"一行笔记 + 到期复习"。**两者都证明了"先看自己的笔记/高亮，再回原文"是正确的复习交互。**

→ 知识流当前的"到期复习区：先显示 digest 再给原文链接"设计有据可依，可进一步借鉴 Lektr 的"每日复习卡片 + 完成即更新下次间隔"交互。

### 3. 分类形态：标签 + 列表/合集是主流，自动标签是趋势

- 多数项目用"标签 + 列表/合集"两级：Readeck（labels + collections）、Linkwarden（collection/sub-collection + tags）、Karakeep（lists + LLM auto-tagging）。
- 知识流目前的"意图 + 状态 + 标签"与它们不冲突，但缺一层**可手动组织的合集**（PRD P2）。
- Karakeep 的 LLM 自动标签证明"保存零成本 + 自动分类"可行，是"想读/参考/素材"之外的第三种演进方向（P2 AI）。

### 4. 一键保存入口是行业基线，不是加分项

所有成熟项目都有浏览器扩展/移动端分享面板。知识流 v0.5（F-09）应把扩展/分享面板提到与队列同等重要的位置。

### 5. 全文搜索

Karakeep 用 Meilisearch、Omnivore/Linkwarden 用全文检索。知识流当前是前端内存过滤，帖子过千后应升级（P1/P2）。

### 6. 状态机：我们的差异化没有被任何人做全

| 能力 | Karakeep | Wallabag | Readeck | Omnivore | Lektr | 知识流 |
|---|---|---|---|---|---|---|
| 待读队列 + 清零 | 无 | 无 | 无 | 无 | 无 | ✅（今日队列） |
| 手动"已消化"状态 | 无 | 无 | 无 | 无 | 无 | ✅ |
| 到期间隔复习 | 无 | 无 | 无 | 无 | ✅（高亮） | ✅（笔记 + 原文） |
| 意图分类（想读/参考/素材） | 无 | 无 | 无 | 无 | 无 | ✅ |
| 内容快照 | ✅ | 正文 | ✅ ZIP | 正文 | 无 | P1 |
| 站内阅读器/高亮 | 部分 | 无 | ✅ | ✅ | 无 | P2 |

## 四、落地建议（对照 PRD 优先级）

1. **P1 必做（有行业验证）**：内容快照（F-08）、一键保存入口（F-09）、全文搜索升级。
2. **P2 可借鉴**：站内阅读器 + 高亮（F-12，参考 Readeck/Omnivore 的 Readability 提取）、合集（参考 Linkwarden 的 collection/sub-collection）、AI 自动标签（参考 Karakeep，本地模型优先）。
3. **复习交互微调**：参考 Lektr，复习卡片上强化"上一次复习时间/间隔进度"，让用户看到记忆曲线。
4. **不盲目跟风**：多用户协作（Linkwarden/Karakeep 主打）不是个人知识流的目标；多端离线（Wallabag/Omnivore 的原生 App）用 PWA 替代即可。

## 五、参考来源

- https://github.com/karakeep-app/karakeep
- https://github.com/omnivore-app/omnivore
- https://github.com/linkwarden/linkwarden
- https://github.com/lektr/lektr
- https://github.com/flaw/polar-bookshelf
- https://selfhosting.sh/compare/readeck-vs-wallabag/
- https://selfhosting.sh/best/bookmarks/
- https://apps.apple.com/cn/app/cubox-ai-%E7%A8%8D%E5%90%8E%E9%98%85%E8%AF%BB%E5%8A%A9%E6%89%8B/id1113361350
