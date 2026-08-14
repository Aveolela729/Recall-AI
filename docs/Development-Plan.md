# Recall · AI 智能错题本 — 开发规划文档

| 项目 | 内容 |
|---|---|
| 项目名称 | Recall · AI 智能错题本 |
| 文档版本 | v1.0 |
| 关联文档 | PRD.md（产品需求）、Recall-UI-Design-System.html（UI/UX 设计） |
| 更新日期 | 2026-08-13 |

> 本文档是 PRD 与 UI Design System 到工程实现的桥梁：明确"做什么、怎么做、按什么顺序做、有哪些坑"。

---

## 1. 开发总纲

### 1.1 项目概述

Recall 面向学生，打通「错题录入 → AI 结构化 → 归档 → 复习 → 强化 → 数据反馈」闭环。MVP 落地 11 个功能模块（错题录入、错题本、列表、详情、一键复习、复习计划、数据看板、导出、AI 对话、帮助、通知）。

### 1.2 技术栈

| 层 | 技术 | 职责 |
|---|---|---|
| 前端 | Vue 3 + TypeScript + Vite + Tailwind CSS | 组件化 SPA，路由懒加载 |
| 后端 | FastAPI + Uvicorn | RESTful API，OpenAPI 文档 |
| 数据库 | SQLite（SQLAlchemy 2.0） | 结构化数据持久化 |
| 向量库 | ChromaDB | 相似题检索 / 知识图谱 |
| 大模型 | DeepSeek API（OpenAI 兼容） | AI 解析 / 变体题 / 对话 |
| OCR | PaddleOCR-VL | 图片文字识别 |
| 导出 | ReportLab | PDF 生成 |

### 1.3 架构分层

```mermaid
flowchart TB
    subgraph FE["前端 Vue3"]
        V["Views 视图层"] --> C["Components 组件层"]
        V --> S["Stores 状态层"]
        C --> U["Utils 工具层"]
        S --> L["localStorage 持久化"]
        C --> A["api 接口层"]
    end
    A -->|"HTTP /api"| R["FastAPI Routers"]
    subgraph BE["后端 FastAPI"]
        R --> SRV["Services 服务层"]
        SRV --> DEEP["DeepSeek"]
        SRV --> OCR["PaddleOCR"]
        SRV --> VEC["ChromaDB"]
        SRV --> PDF["ReportLab"]
        R --> ORM["SQLAlchemy ORM"]
        ORM --> DB[("SQLite")]
    end
```

### 1.4 核心设计原则（对齐 UI Design System）

1. **设计令牌唯一来源**：颜色 / 字体 / 间距 / 圆角全部引用 CSS 变量（`--color-primary`、`--space-lg` 等），前端通过 Tailwind 主题扩展映射，禁止硬编码。
2. **无阴影分层**：层级靠「灰底 #F5F5F7 → 白卡 #FFFFFF → 1px 边框 #E5E5EA」；唯一例外是输入框 focus 的 3px 主色光晕。
3. **8px 栅格**：所有尺寸、间距、圆角为 4 的倍数。
4. **本地优先**：MVP 数据本地存储（SQLite + localStorage），降低部署门槛。
5. **无 Key 降级**：未配置 AI Key 时功能可降级演示，不崩溃。

### 1.5 仓库结构

```
Recall/
├── frontend/          # Vue 3 前端
│   └── src/
│       ├── views/     # 页面（Home/Chat/Detail/Dashboard/Help）
│       ├── components/# 通用组件 + 弹窗
│       ├── stores/    # 全局状态（chat/questions/model/notifications）
│       ├── utils/     # latex 渲染等工具
│       ├── api/       # http 封装 + 接口
│       └── types/     # TS 类型定义
├── backend/           # FastAPI 后端
│   └── app/
│       ├── routers/   # questions/chat/review/export/settings
│       ├── services/  # deepseek/ocr/vector_store/pdf_export
│       ├── models.py  # ORM 模型
│       └── schemas.py # Pydantic 模型
└── docs/              # PRD / 开发规划
```

---

## 2. 里程碑与任务分解

### 2.1 里程碑总览

```mermaid
gantt
    title Recall 开发里程碑
    dateFormat  YYYY-MM-DD
    section M1 基础闭环
    项目脚手架        :m1a, 2026-08-13, 2d
    错题 CRUD 后端    :m1b, after m1a, 3d
    错题集主页前端    :m1c, after m1a, 3d
    错题详情页        :m1d, after m1c, 2d
    section M2 AI 能力
    AI 对话           :m2a, after m1d, 3d
    模型接入配置      :m2b, after m2a, 2d
    公式渲染          :m2c, after m2a, 1d
    section M3 复习闭环
    一键复习          :m3a, after m2b, 4d
    SM-2 复习计划     :m3b, after m3a, 2d
    变体题 + 批改     :m3c, after m3a, 3d
    section M4 洞察与导出
    数据看板          :m4a, after m3b, 3d
    知识图谱          :m4b, after m4a, 2d
    PDF/MD 导出       :m4c, after m4a, 2d
    通知中心          :m4d, after m4c, 1d
```

### 2.2 M1 — 基础闭环（错题录入 / 归档 / 浏览）

| 任务 | 描述 | 依赖 | 优先级 | 估时 |
|---|---|---|---|---|
| T1.1 前端脚手架 | Vue3+TS+Vite+Tailwind 初始化，设计令牌映射 | - | P0 | 2d |
| T1.2 后端骨架 | FastAPI + SQLite + SQLAlchemy，健康检查 | - | P0 | 1d |
| T1.3 错题 CRUD API | questions 增删改查 + 复习计数 | T1.2 | P0 | 2d |
| T1.4 错题集主页 | 左侧分类 + 操作栏 + 卡片网格 + 搜索筛选 | T1.1 | P0 | 3d |
| T1.5 错题录入弹窗 | 文本录入 + 图片上传预览 | T1.4 | P0 | 1d |
| T1.6 错题详情页 | 完整题干 + AI 解析 + 返回 | T1.4 | P0 | 2d |
| T1.7 分类动态化 | 分类数量与数据实时一致 | T1.4 | P0 | 0.5d |

### 2.3 M2 — AI 能力（对话 / 模型接入 / 公式）

| 任务 | 描述 | 依赖 | 优先级 | 估时 |
|---|---|---|---|---|
| T2.1 DeepSeek 服务 | OpenAI 兼容客户端 + 无 Key 降级 | T1.2 | P0 | 1d |
| T2.2 AI 对话页 | 历史对话 + 聊天窗口 + 流式回答 | T2.1 | P0 | 3d |
| T2.3 模型接入配置 | 提供商切换 + API Key + 测试连接 | T2.1 | P1 | 2d |
| T2.4 LaTeX 渲染 | KaTeX + 多语法 + Unicode 归一化 | T2.2 | P1 | 1d |
| T2.5 对话持久化 | store + localStorage，路由切换不丢 | T2.2 | P0 | 0.5d |

### 2.4 M3 — 复习闭环（一键复习 / SM-2 / 变体题）

| 任务 | 描述 | 依赖 | 优先级 | 估时 |
|---|---|---|---|---|
| T3.1 SM-2 算法实现 | 间隔 / 难度 / 熟练度计算 | T1.3 | P1 | 2d |
| T3.2 复习计划 API | 按遗忘曲线生成每日/周度计划 | T3.1 | P1 | 1d |
| T3.3 一键复习页 | 逐题作答 + 进度条 + 判分反馈 | T3.1 | P1 | 4d |
| T3.4 AI 变体题生成 | 同考点换参数 | T2.1 | P1 | 2d |
| T3.5 AI 批改评分 | 答案对比 + 评分 | T3.4 | P1 | 1d |

### 2.5 M4 — 洞察与导出（看板 / 图谱 / 导出 / 通知）

| 任务 | 描述 | 依赖 | 优先级 | 估时 |
|---|---|---|---|---|
| T4.1 数据看板 | 统计卡 + 学科分布 + 复习趋势 | T1.3 | P1 | 3d |
| T4.2 知识图谱 | 知识点关系可视化 | T4.1 | P2 | 2d |
| T4.3 PDF/MD 导出 | ReportLab + Markdown | T1.3 | P1 | 2d |
| T4.4 通知中心 | 铃铛 + 未读红点 + 通知列表 | T1.1 | P2 | 1d |

---

## 3. 组件 / 模块依赖树

### 3.1 前端组件依赖

```mermaid
flowchart TD
    APP["App.vue"] --> H["AppHeader"]
    APP --> HOME["HomeView"]
    APP --> CHAT["ChatView"]
    APP --> DETAIL["QuestionDetailView"]
    APP --> DASH["DashboardView"]
    APP --> HELP["HelpView"]

    H --> MSM["ModelSettingsModal"]
    H --> NM["NotificationsModal"]
    H --> ICON["RecIcon"]

    HOME --> SIDEBAR["AppSidebar"]
    HOME --> QCARD["QuestionCard"]
    HOME --> RB["RecButton"]
    HOME --> RI["RecInput"]
    HOME --> RM["RecModal"]
    HOME --> QS["stores/questions"]

    QCARD --> RT["RecTag"]
    QCARD --> ICON

    CHAT --> ICON
    CHAT --> CS["stores/chat"]
    CHAT --> MS["stores/model"]
    CHAT --> LATEX["utils/latex"]

    DETAIL --> RT
    DETAIL --> LATEX

    RB --> ICON
    RI --> ICON
    MSM --> RM
    NM --> RM
    MSM --> MS
    NM --> NS["stores/notifications"]
```

**依赖说明**：
- `RecIcon` 是**最底层基础组件**（内联 SVG 图标库），被所有组件依赖，修改需回归测试全站；
- `RecModal` 是弹窗基座，`ModelSettingsModal` / `NotificationsModal` 依赖它；
- `stores/*` 是全局状态，跨页面共享，配合 localStorage 持久化。

### 3.2 后端模块依赖

```mermaid
flowchart TD
    MAIN["main.py"] --> Q["routers/questions"]
    MAIN --> C["routers/chat"]
    MAIN --> RV["routers/review"]
    MAIN --> EX["routers/export"]
    MAIN --> ST["routers/settings"]

    Q --> DS["services/deepseek"]
    Q --> OC["services/ocr"]
    Q --> VS["services/vector_store"]

    C --> DS
    ST --> DS
    EX --> PDF["services/pdf_export"]

    Q --> ORM["models.py"]
    C --> ORM
    RV --> ORM
    EX --> ORM
    ST --> ORM

    ORM --> DB["database.py"]
    ORM --> SC["schemas.py"]
```

---

## 4. API 契约

> 统一前缀 `/api`；请求体字段为 **snake_case**（后端 Pydantic），前端 HTTP 层自动做 camelCase ↔ snake_case 转换。响应统一 JSON。

### 4.1 错题 questions

| 方法 | 路径 | 说明 | 请求 | 响应 |
|---|---|---|---|---|
| GET | `/api/questions` | 错题列表 | `?subject=&keyword=` | `QuestionOut[]` |
| POST | `/api/questions` | 创建错题 | `QuestionCreate` | `QuestionOut` |
| POST | `/api/questions/ocr` | 图片 OCR 录入 | multipart `file` + `subject` | `QuestionOut` |
| GET | `/api/questions/{id}` | 错题详情 | - | `QuestionOut` |
| PUT | `/api/questions/{id}` | 更新错题 | `QuestionUpdate` | `QuestionOut` |
| DELETE | `/api/questions/{id}` | 删除错题 | - | `{id, deleted}` |
| POST | `/api/questions/{id}/review` | 复习计数 +1 | - | `QuestionOut` |
| GET | `/api/questions/{id}/similar` | 相似题检索 | - | `QuestionOut[]` |

**QuestionOut schema**：

```json
{
  "id": "string",
  "content": "string",
  "subject": "math | english | physics | chemistry | biology | geography | history | politics",
  "knowledge_point": "string",
  "source": "string",
  "ai_analysis": "string",
  "review_count": 0,
  "created_at": "datetime"
}
```

### 4.2 AI 对话 chat

| 方法 | 路径 | 说明 | 请求 | 响应 |
|---|---|---|---|---|
| POST | `/api/chat` | 对话（含流式） | `{messages:[{role,content}]}` | `{reply}` |
| GET | `/api/conversations` | 对话历史 | - | `Conversation[]` |
| POST | `/api/conversations` | 新建对话 | - | `{id,title,messages}` |

### 4.3 复习 review

| 方法 | 路径 | 说明 | 请求 | 响应 |
|---|---|---|---|---|
| GET | `/api/review/plan` | 复习计划 | - | `{total, estimated_minutes, items[]}` |

### 4.4 导出 export

| 方法 | 路径 | 说明 | 请求 | 响应 |
|---|---|---|---|---|
| POST | `/api/export` | 生成 PDF | `{ids[]}` | `{url, filename}` |
| GET | `/api/export/file/{filename}` | 下载 PDF | - | `application/pdf` |

### 4.5 模型配置 settings

| 方法 | 路径 | 说明 | 请求 | 响应 |
|---|---|---|---|---|
| GET | `/api/settings/model` | 读取模型配置 | - | `{provider, api_key(脱敏), has_key, base_url, model}` |
| PUT | `/api/settings/model` | 更新模型配置 | `{provider, api_key?, base_url, model}` | `ModelSettingsOut` |
| POST | `/api/settings/model/test` | 测试连接 | `{provider, api_key, base_url, model}` | `{ok, message}` |

### 4.6 错误码约定

| HTTP | 含义 | 场景 |
|---|---|---|
| 200 | 成功 | 正常返回 |
| 401 | 认证失败 | DeepSeek Key 无效（透传上游） |
| 404 | 资源不存在 | 错题/对话不存在 |
| 422 | 参数校验失败 | 字段缺失 / 类型错误 |
| 500 | 服务异常 | 未捕获异常 |

---

## 5. 开发规范

### 5.1 前端规范

| 类别 | 规范 |
|---|---|
| 组件命名 | 通用组件 `Rec` 前缀（RecButton / RecTag / RecIcon），页面 `XxxView`，弹窗 `XxxModal` |
| 类名 | BEM（`.rec-btn--primary`、`.rec-card__title`）+ Tailwind 原子类 |
| 设计令牌 | 颜色/间距/圆角/字号一律走 Tailwind 主题扩展或 CSS 变量，禁止硬编码 |
| 交互态 | 每个可交互元素补齐 hover / active / focus / disabled |
| 状态管理 | 跨页共享状态放 `stores/*`，配合 localStorage 持久化；页面私有状态用局部 ref |
| 图标 | 内联 SVG 线框（stroke-width 1.5），新增图标加到 RecIcon 字典，禁用 emoji |
| 公式 | 走 `utils/latex` 的 `renderLatex`，禁止手写 LaTeX 字符串 |

### 5.2 后端规范

| 类别 | 规范 |
|---|---|
| 分层 | router（路由）→ service（业务/外部调用）→ model（ORM），router 不直接调外部 API |
| 命名 | 字段 snake_case（Pydantic），函数小写蛇形，类 PascalCase |
| 依赖注入 | DB 会话用 FastAPI `Depends(get_db)` |
| 外部降级 | DeepSeek / ChromaDB / OCR 未配置时优雅降级，不抛 500 |
| 配置 | 环境变量走 `.env`（pydantic-settings），敏感信息不入库不入日志 |

### 5.3 数据持久化约定

- 后端：错题、对话、模型配置 → SQLite；
- 前端：对话、错题列表、模型配置、自定义分类 → localStorage（`recall_*_v1`）；
- 跨层字段：前端 camelCase，后端 snake_case，HTTP 层双向转换。

### 5.4 Git 规范

- 分支：`main`（稳定）+ `feat/*`（功能）+ `fix/*`（修复）；
- Commit 信息：`type(scope): subject`（feat/fix/docs/style/refactor）；
- 每个里程碑结束打 tag（`v0.1.0` …）。

---

## 6. 风险矩阵

| 风险 | 类别 | 概率 | 影响 | 缓解措施 |
|---|---|---|---|---|
| OCR 识别准确率低 | 技术 | 高 | 高 | 提供文本/对话兜底录入；识别失败提示手动编辑；后续接更优 OCR 模型 |
| AI 回答延迟长 | 技术 | 高 | 中 | 流式输出；loading 状态提升到 store（切路由不断）；设置超时降级 |
| DeepSeek API 不稳定 | 外部依赖 | 中 | 高 | 无 Key 降级示例；重试 + 错误提示；支持多模型可插拔 |
| ChromaDB 依赖过重 | 技术 | 中 | 中 | 未安装时降级内存检索；相似题功能延后 |
| localStorage 容量（5MB） | 技术 | 中 | 中 | 图片 base64 转存后端/IndexedDB；超限提示清理 |
| SM-2 算法效果难验证 | 业务 | 中 | 中 | 用 A/B 或埋点观察复习完成率；参数可调 |
| 单人开发进度风险 | 进度 | 高 | 高 | 里程碑切分小粒度；P2 功能（知识图谱/通知）后置 |
| 设计系统与实现漂移 | 规范 | 中 | 中 | 设计令牌唯一来源；CI 检查硬编码颜色 |

---

## 7. 验收标准

### 7.1 功能验收（对齐 PRD 7.1）

- [ ] 四种方式录入错题（拍照/截图/文本/对话），AI 识别学科、知识点、错因并归档；
- [ ] 错题本分类管理，数量与数据实时一致；
- [ ] 列表搜索、学科/来源筛选、排序；卡片点击进详情；
- [ ] 一键复习逐题作答 + AI 批改评分；
- [ ] SM-2 生成复习计划并支持开始复习；
- [ ] 数据看板展示学科分布、复习趋势、薄弱知识点；
- [ ] PDF / Markdown 导出；
- [ ] AI 对话流式回答 + LaTeX 渲染 + 一键加入错题本；
- [ ] 对话与错题数据路由切换 / 刷新不丢失；
- [ ] 模型接入配置 + 测试连接；
- [ ] 通知中心查看消息。

### 7.2 性能验收

- [ ] API P95 < 500ms；
- [ ] AI 流式首字 < 2s；
- [ ] OCR < 10s；
- [ ] 首屏 < 2s。

### 7.3 设计规范验收（对齐 Design System）

- [ ] 全部颜色引用设计令牌，无硬编码；
- [ ] 无阴影滥用（仅 focus 光晕）；
- [ ] 间距均为 4 的倍数；
- [ ] 4 个响应式断点均有规则；
- [ ] 交互态（hover/active/focus/disabled）齐全。

### 7.4 兼容验收

- [ ] Chrome / Edge / Safari / Firefox 正常；
- [ ] 桌面与移动端响应式正常。

---

## 8. 开发节奏建议

### 8.1 冲刺节奏（4 个 Sprint，每 Sprint 2 周）

| Sprint | 范围 | 目标产出 |
|---|---|---|
| Sprint 1（M1） | 脚手架 + 错题 CRUD + 错题集主页/详情 | 可录入、归档、浏览的可用闭环 |
| Sprint 2（M2） | AI 对话 + 模型接入 + 公式渲染 | 可对话、配置模型、公式可视化 |
| Sprint 3（M3） | SM-2 + 一键复习 + 变体题批改 | 可复习、批改、生成计划 |
| Sprint 4（M4） | 数据看板 + 图谱 + 导出 + 通知 | 可洞察、导出、收通知 |

### 8.2 每日节奏（单人开发）

1. **上午**：后端优先——完成当天的 API / 服务逻辑，并用 `/docs` 或 curl 自测通过；
2. **下午**：前端对接——实现页面与交互，跑通前后端联调；
3. **收尾**：`npm run build` 类型检查 + 后端 `compileall`，更新开发日志，标记任务完成。

### 8.3 关键协作建议

- **先接口后页面**：每模块先定 API 契约（本文档第 4 节），前后端并行开发；
- **先闭环后打磨**：优先跑通主流程（录入→复习），再补 P1/P2 功能；
- **数据一致性优先**：分类数量、对话持久化等易踩坑点，M1/M2 就要用动态计算 + localStorage 兜底；
- **设计令牌守门**：代码评审重点查硬编码颜色、非 4 倍数间距；
- **每 Sprint 演示**：Sprint 结束做 15 分钟可交互演示，验证 PRD 验收项。

### 8.4 技术债预留

- [ ] 图片 base64 迁移到后端存储 / IndexedDB；
- [ ] 流式回答改用 SSE（当前为整段返回）；
- [ ] ChromaDB 正式接入（当前降级内存检索）；
- [ ] 单元测试 + E2E 测试补齐；
- [ ] Alembic 数据库迁移（当前 create_all）。
