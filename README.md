# Recall · AI 智能错题本

面向学生的 AI 错题管理平台，用 AI 打通「**拍照录入 → 自动识别 → 结构化归档 → 科学复习 → 导出**」的完整闭环，让学生把精力从"整理错题"转移到"真正学会"。

## 项目简介

Recall 解决学生整理错题的三大痛点：

- **录入成本高**：手抄题干费时费力 → 拍照 / 截图 / 文本 / 对话四种方式一键录入；
- **整理无结构**：错题散落各处 → AI 自动识别学科、知识点、错因并归档；
- **复习靠感觉**：凭主观判断复习节奏 → SM-2 遗忘曲线算法生成每日 / 周度 / 考前复习计划。

### 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Vue 3 + TypeScript + Vite + Tailwind CSS |
| 后端 | FastAPI + Uvicorn |
| 数据库 | SQLite（SQLAlchemy 2.0） |
| 向量库 | ChromaDB（错题相似题检索） |
| 大模型 | DeepSeek API（OpenAI 兼容，可切换硅基流动 / Moonshot / 通义千问等） |
| OCR | PaddleOCR-VL |
| PDF 导出 | ReportLab |
| 公式渲染 | KaTeX（支持行内 / 块级 / Unicode 希腊字母归一化） |

## 特性列表

- **多方式错题录入**：拍照 / 截图 / 文本粘贴 / AI 对话转入，图片支持预览与 5MB 大小校验
- **AI 自动解析**：自动识别学科、知识点、错因，生成考点定位 + 解题思路 + 易错点
- **错题本管理**：九大学科（语文/数学/英语/物理/化学/生物/地理/历史/政治）自动分类，支持自定义错题本
- **错题列表与详情**：关键字搜索、学科/来源筛选、卡片网格、详情页（含 LaTeX 公式渲染）
- **一键复习**：逐题作答 → AI 解析对照 → 自评对错 → 复习次数累加 → 正确率总结
- **复习计划**：基于 SM-2 算法生成计划，复习次数少的优先
- **AI 答疑**：流式回答、LaTeX 渲染、一键加入错题本、对话历史（增删查、持久化）
- **数据看板**：错题总数 / 复习进度 / 学科分布 / 薄弱知识点 / 复习趋势
- **导出**：PDF（打印另存）与 Markdown
- **模型接入**：支持 DeepSeek / OpenAI / Moonshot / 通义千问 / 自定义，一键测试连接
- **通知中心**：复习提醒、AI 解析完成、系统通知，未读红点
- **本地优先**：前端 localStorage 持久化，可**不依赖后端**独立演示

## 安装步骤

### 方式一：单文件演示（无需任何依赖）

直接双击打开仓库根目录的 `Recall.html`，即可体验完整前端交互（数据存浏览器 localStorage）。AI 能力需配合后端使用。

### 方式二：完整前后端

**1. 后端**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # 填入 DEEPSEEK_API_KEY（不填也能跑，AI 降级为示例解析）
uvicorn app.main:app --reload
```

- API 文档：<http://127.0.0.1:8000/docs>
- 健康检查：<http://127.0.0.1:8000/api/health>

**2. 前端**

```bash
cd frontend
npm install
npm run dev
```

浏览器打开 <http://localhost:5173>。

**3. 生产构建**

```bash
cd frontend
npm run build                # 产物输出到 dist/
```

## 代码示例

### 前端调用后端（AI 答疑）

```ts
import { chat } from '@/api'

const history = [
  { role: 'user', content: '已知函数 f(x)=2sin(2x+π/3)，求最小正周期。' }
]
const { reply } = await chat(history)
console.log(reply) // AI 返回解析
```

### 后端路由（FastAPI）

```python
# backend/app/routers/chat.py
@router.post("", response_model=ChatResponse)
async def chat(req: ChatRequest):
    reply = await deepseek.chat(req.messages)  # 未配置 Key 时自动降级
    return {"reply": reply}
```

### 前端组件（错题卡片）

```vue
<script setup lang="ts">
import QuestionCard from '@/components/QuestionCard.vue'
</script>

<template>
  <QuestionCard
    v-for="q in questions"
    :key="q.id"
    :question="q"
    @open="openDetail"
    @edit="openEdit"
    @delete="askDelete"
    @review="handleReview"
  />
</template>
```

## 配置说明

### 后端环境变量（`.env`）

| 变量 | 默认值 | 说明 |
|---|---|---|
| `DEEPSEEK_API_KEY` | 空 | AI 解析 / 对话所需；留空则降级为示例回复 |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | 兼容 OpenAI 的任意服务（如硅基流动 `https://api.siliconflow.cn/v1`） |
| `DEEPSEEK_MODEL` | `deepseek-chat` | 模型名 |
| `DATABASE_URL` | `sqlite:///./recall.db` | SQLite 连接串 |
| `CHROMA_DIR` | `./chroma_data` | 向量库目录 |
| `PORT` | `8000` | 服务端口 |

### 前端模型接入

前端「模型接入」弹窗支持**运行时切换**提供商与 Key（保存到 localStorage），无需改代码。测试连接优先走后端代理，后端未启动时降级为前端直连。

### 可选依赖

- **ChromaDB**：未安装时相似题检索降级为内存检索；
- **PaddleOCR-VL**：未安装时图片录入降级为手动文本录入。

## 贡献指引

欢迎提交 Issue 与 Pull Request。贡献前请：

1. Fork 本仓库并创建特性分支 `feat/xxx`；
2. 遵循现有代码风格（前端 `Rec` 组件前缀、后端 snake_case 字段、camelCase ↔ snake_case 在 HTTP 边界统一转换）；
3. 前端改动后运行 `npm run build` 确保类型检查通过；
4. 提交信息格式：`type(scope): subject`（如 `feat(review): 新增一键复习作答页`）。

## 许可证信息

本项目采用 [MIT License](LICENSE) 开源，可自由使用、修改与分发。

---

## 目录结构

```
Recall/
├── frontend/              # Vue 3 前端
│   ├── src/
│   │   ├── views/         # 错题集 / AI 答疑 / 复习 / 数据看板 / 详情 / 帮助
│   │   ├── components/    # Header / Sidebar / Card / Tag / Button / Modal 等
│   │   ├── stores/        # 全局状态（chat / questions / model / notifications）
│   │   ├── api/           # HTTP 封装 + 接口
│   │   ├── utils/         # LaTeX 渲染等工具
│   │   └── data/          # Mock 数据（九学科 51 题）
│   └── inline.js          # 单文件 HTML 内联脚本
├── backend/               # FastAPI 后端
│   └── app/
│       ├── routers/       # questions / chat / review / export / settings
│       ├── services/      # deepseek / ocr / vector_store / pdf_export
│       ├── models.py      # SQLite ORM
│       └── schemas.py     # Pydantic 模型
├── docs/                  # PRD / 开发规划 / 测试报告 / 测试用例
├── Recall.html            # 单文件可运行产物（双击即开）
└── Recall-UI-Design-System.html  # UI/UX 设计系统
```
