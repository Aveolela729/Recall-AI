<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import QuestionCard from '@/components/QuestionCard.vue'
import RecButton from '@/components/RecButton.vue'
import RecInput from '@/components/RecInput.vue'
import RecIcon from '@/components/RecIcon.vue'
import RecModal from '@/components/RecModal.vue'
import { SUBJECT_META } from '@/data/mock'
import { questions } from '@/stores/questions'
import type { Category, Question, SubjectKey } from '@/types'

// 根据真实数据动态构建分类列表，避免写死数字与实际错题数脱节
function buildCategories(questions: Question[]): Category[] {
  const subjects = Array.from(new Set(questions.map((q) => q.subject)))
  return [
    { id: 'all', name: '全部错题', subject: 'all', count: questions.length },
    ...subjects.map((s) => {
      const meta = SUBJECT_META[s as SubjectKey]
      return {
        id: s,
        name: `${meta?.label ?? s}错题本`,
        subject: s as SubjectKey,
        count: questions.filter((q) => q.subject === s).length
      }
    })
  ]
}

// ---- 数据 ----
const categories = ref<Category[]>(buildCategories(questions.value))

// 用户新建的分类从 localStorage 恢复
const CAT_KEY = 'recall_categories_v1'
try {
  const raw = localStorage.getItem(CAT_KEY)
  if (raw) {
    const userCustom = JSON.parse(raw) as Category[]
    const existingIds = new Set(categories.value.map((c) => c.id))
    for (const c of userCustom) if (!existingIds.has(c.id)) categories.value.push(c)
  }
} catch {
  /* ignore */
}

// 错题数量随 questions 实时更新（保留用户自定义分类）
watch(
  questions,
  () => {
    const derived = buildCategories(questions.value)
    const userCustom = categories.value.filter((c) => c.id.startsWith('cat'))
    categories.value = [...derived, ...userCustom]
  },
  { deep: true }
)

// 用户新建的分类持久化
watch(
  categories,
  (val) => {
    const userCustom = val.filter((c) => c.id.startsWith('cat'))
    try {
      localStorage.setItem(CAT_KEY, JSON.stringify(userCustom))
    } catch {
      /* ignore */
    }
  },
  { deep: true }
)

// 数据来自全局 stores/questions（用户录入/删除的错题 + 持久化）
const activeCat = ref('all')
const keyword = ref('')
const subjectFilter = ref<'all' | SubjectKey>('all')
const sourceFilter = ref('all')

const sources = computed(() => {
  const s = new Set(questions.value.map((q) => q.source))
  return ['all', ...Array.from(s)]
})

// ---- 过滤 ----
const filtered = computed(() => {
  return questions.value.filter((q) => {
    if (activeCat.value !== 'all' && q.subject !== activeCat.value) return false
    if (subjectFilter.value !== 'all' && q.subject !== subjectFilter.value) return false
    if (sourceFilter.value !== 'all' && q.source !== sourceFilter.value) return false
    if (keyword.value.trim()) {
      const kw = keyword.value.trim().toLowerCase()
      const hit =
        q.content.toLowerCase().includes(kw) ||
        q.knowledgePoint.toLowerCase().includes(kw) ||
        q.source.toLowerCase().includes(kw)
      if (!hit) return false
    }
    return true
  })
})

const subjectOptions = Object.entries(SUBJECT_META) as [SubjectKey, { label: string }][]

// ---- 录入 / 编辑 ----
const entryVisible = ref(false)
const entryMode = ref<'create' | 'edit'>('create')
const editingId = ref<string | null>(null)
const entryForm = reactive({
  content: '',
  subject: 'math' as SubjectKey,
  knowledgePoint: '',
  source: '',
  image: ''
})

const fileInput = ref<HTMLInputElement | null>(null)

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    toast('图片不能超过 5MB', 'error')
    if (fileInput.value) fileInput.value.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    entryForm.image = reader.result as string
  }
  reader.readAsDataURL(file)
}

function openCreate() {
  entryMode.value = 'create'
  editingId.value = null
  Object.assign(entryForm, {
    content: '',
    subject: 'math',
    knowledgePoint: '',
    source: '',
    image: ''
  })
  if (fileInput.value) fileInput.value.value = ''
  entryVisible.value = true
}

function openEdit(q: Question) {
  entryMode.value = 'edit'
  editingId.value = q.id
  Object.assign(entryForm, {
    content: q.content,
    subject: q.subject,
    knowledgePoint: q.knowledgePoint,
    source: q.source,
    image: q.image || ''
  })
  if (fileInput.value) fileInput.value.value = ''
  entryVisible.value = true
}

function submitEntry() {
  if (!entryForm.content.trim()) {
    toast('请填写题目内容', 'error')
    return
  }
  if (entryMode.value === 'edit' && editingId.value) {
    const q = questions.value.find((x) => x.id === editingId.value)
    if (q) Object.assign(q, entryForm)
    toast('错题已更新')
  } else {
    const id = 'q' + Date.now()
    questions.value.unshift({
      id,
      content: entryForm.content.trim(),
      subject: entryForm.subject,
      knowledgePoint: entryForm.knowledgePoint.trim() || '未分类',
      source: entryForm.source.trim() || '手动录入',
      image: entryForm.image || undefined,
      aiAnalysis: 'AI 正在解析中，稍后自动补充解析结果…',
      reviewCount: 0,
      createdAt: new Date().toISOString().slice(0, 10)
    })
    refreshCount()
    toast('录入成功，AI 已开始解析')
  }
  entryVisible.value = false
}

function refreshCount() {
  categories.value = categories.value.map((c) => {
    const n = questions.value.filter((q) => c.subject === 'all' || q.subject === c.subject).length
    return { ...c, count: c.subject === 'all' ? questions.value.length : n }
  })
}

// ---- 删除 ----
const deleteTarget = ref<Question | null>(null)
const deleteVisible = ref(false)
function askDelete(q: Question) {
  deleteTarget.value = q
  deleteVisible.value = true
}
function confirmDelete() {
  if (deleteTarget.value) {
    questions.value = questions.value.filter((x) => x.id !== deleteTarget.value!.id)
    refreshCount()
    toast('已删除该错题')
  }
  deleteTarget.value = null
  deleteVisible.value = false
}

// ---- 复习 ----
function handleReview(q: Question) {
  q.reviewCount += 1
  toast('已记录一次复习')
}

// ---- 新建分类 ----
const createCatVisible = ref(false)
const newCatName = ref('')
const newCatSubject = ref<SubjectKey>('math')
function submitCategory() {
  if (!newCatName.value.trim()) {
    toast('请输入错题本名称', 'error')
    return
  }
  const id = 'cat' + Date.now()
  categories.value.push({
    id,
    name: newCatName.value.trim(),
    subject: newCatSubject.value,
    count: 0
  })
  newCatName.value = ''
  createCatVisible.value = false
  toast('错题本已创建')
}

// ---- 导出 ----
const exportVisible = ref(false)

function doExport() {
  if (!filtered.value.length) {
    toast('当前没有可导出的错题', 'error')
    return
  }
  exportVisible.value = true
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string))
}

function buildPrintHTML(items: Question[]): string {
  const rows = items
    .map(
      (q, i) => `
      <div class="q">
        <div class="q-head">
          <span class="q-no">${i + 1}</span>
          <span class="q-subject">${SUBJECT_META[q.subject].label}</span>
          <span class="q-kp">${escapeHtml(q.knowledgePoint)}</span>
        </div>
        <div class="q-content">${escapeHtml(q.content)}</div>
        <div class="q-answer">【解析】${escapeHtml(q.aiAnalysis)}</div>
        <div class="q-meta">来源：${escapeHtml(q.source)}　·　复习 ${q.reviewCount} 次</div>
      </div>`
    )
    .join('')

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Recall 错题导出</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:"PingFang SC","Microsoft YaHei",sans-serif;color:#1d1d1f;padding:40px;line-height:1.7;font-size:14px}
    h1{font-size:22px;margin-bottom:4px}
    .sub{font-size:12px;color:#888;margin-bottom:24px}
    .q{border:1px solid #e5e5ea;border-radius:8px;padding:14px 16px;margin-bottom:14px;page-break-inside:avoid}
    .q-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}
    .q-no{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:6px;background:#007aff;color:#fff;font-size:12px}
    .q-subject{font-size:12px;color:#007aff;font-weight:600}
    .q-kp{font-size:12px;color:#666;background:#f5f5f7;padding:2px 8px;border-radius:4px}
    .q-content{font-size:14px;margin-bottom:8px}
    .q-answer{font-size:13px;color:#333;background:#f5f5f7;border-radius:6px;padding:10px 12px}
    .q-meta{font-size:12px;color:#999;margin-top:8px}
    @media print{body{padding:0}}
  </style>
  </head><body>
  <h1>Recall 错题导出</h1>
  <p class="sub">共 ${items.length} 道错题 · 导出时间 ${new Date().toLocaleString('zh-CN')}</p>
  ${rows}
  </body></html>`
}

function exportPDF() {
  const w = window.open('', '_blank')
  if (!w) {
    toast('请允许浏览器弹出窗口以导出 PDF', 'error')
    return
  }
  w.document.write(buildPrintHTML(filtered.value))
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 400)
  exportVisible.value = false
}

function exportMarkdown() {
  const data = filtered.value
  const md = [
    '# Recall 错题导出',
    '',
    `> 共 ${data.length} 道 · ${new Date().toLocaleString('zh-CN')}`,
    '',
    ...data.map(
      (q, i) =>
        `## ${i + 1}. ${q.content}\n\n- 学科：${SUBJECT_META[q.subject].label}\n- 知识点：${q.knowledgePoint}\n- 来源：${q.source}\n- AI 解析：${q.aiAnalysis}\n`
    )
  ].join('\n')

  const blob = new Blob(['\ufeff' + md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Recall错题导出_${new Date().toISOString().slice(0, 10)}.md`
  a.click()
  URL.revokeObjectURL(url)
  toast(`已导出 ${data.length} 道错题（Markdown）`)
  exportVisible.value = false
}

// ---- 开始复习 ----
function startReview() {
  router.push('/review')
}

// ---- Toast ----
interface Toast { msg: string; type: 'success' | 'error' }
const toastState = ref<Toast | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null
function toast(msg: string, type: 'success' | 'error' = 'success') {
  toastState.value = { msg, type }
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => (toastState.value = null), 2200)
}

function selectCat(id: string) {
  activeCat.value = id
}

const router = useRouter()

function openDetail(q: Question) {
  router.push(`/questions/${q.id}`)
}
</script>

<template>
  <div class="flex h-full">
    <AppSidebar
      :categories="categories"
      :active-id="activeCat"
      @select="selectCat"
      @create="createCatVisible = true"
    />

    <div class="flex min-w-0 flex-1 flex-col">
      <!-- 操作栏 -->
      <div class="flex flex-wrap items-center gap-2 border-b border-line bg-card px-4 py-3 lg:px-6">
        <!-- 左：搜索 + 筛选 -->
        <div class="flex flex-wrap items-center gap-2">
          <div class="w-56">
            <RecInput v-model="keyword" icon="search" placeholder="搜索题目 / 知识点 / 来源…" />
          </div>
          <select
            v-model="subjectFilter"
            class="h-9 rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none transition-colors focus:border-primary"
          >
            <option value="all">全部学科</option>
            <option v-for="[k, m] in subjectOptions" :key="k" :value="k">{{ m.label }}</option>
          </select>
          <select
            v-model="sourceFilter"
            class="h-9 rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none transition-colors focus:border-primary"
          >
            <option value="all">全部来源</option>
            <option v-for="s in sources" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>

        <!-- 右：开始复习 → 录入 → 导出 -->
        <div class="ml-auto flex flex-wrap items-center gap-2">
          <RecButton variant="primary" icon="play" @click="startReview">开始复习</RecButton>
          <RecButton icon="upload" @click="openCreate">录入错题</RecButton>
          <RecButton icon="export" @click="doExport">导出</RecButton>
        </div>
      </div>

      <!-- 卡片列表 -->
      <div class="flex-1 overflow-y-auto p-4 lg:p-6">
        <div class="mb-4 flex items-center gap-2">
          <h2 class="text-h2 text-ink-primary">
            {{
              categories.find((c) => c.id === activeCat)?.name ?? '全部错题'
            }}
          </h2>
          <span class="tabular text-caption text-ink-tertiary">共 {{ filtered.length }} 道</span>
        </div>

        <div
          v-if="filtered.length"
          class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          <QuestionCard
            v-for="q in filtered"
            :key="q.id"
            :question="q"
            @edit="openEdit"
            @delete="askDelete"
            @review="handleReview"
            @open="openDetail"
          />
        </div>

        <div v-else class="flex flex-col items-center justify-center py-24 text-center">
          <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-ink-tertiary">
            <RecIcon name="book" :size="28" />
          </div>
          <p class="text-body text-ink-secondary">没有符合条件的错题</p>
          <p class="mt-1 text-caption text-ink-tertiary">试试调整筛选条件，或录入新的错题</p>
        </div>
      </div>
    </div>

    <!-- 录入 / 编辑弹窗 -->
    <RecModal
      v-model="entryVisible"
      :title="entryMode === 'create' ? '录入错题' : '编辑错题'"
    >
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-caption font-medium text-ink-secondary">题目内容</label>
          <textarea
            v-model="entryForm.content"
            rows="4"
            class="w-full resize-none rounded-btn border border-line bg-card p-3 text-body text-ink-primary outline-none transition-colors placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
            placeholder="粘贴或输入题目内容，支持拍照/截图上传…"
          ></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="mb-1.5 block text-caption font-medium text-ink-secondary">学科</label>
            <select
              v-model="entryForm.subject"
              class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none focus:border-primary"
            >
              <option v-for="[k, m] in subjectOptions" :key="k" :value="k">{{ m.label }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-caption font-medium text-ink-secondary">知识点</label>
            <input
              v-model="entryForm.knowledgePoint"
              class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
              placeholder="如：三角函数"
            />
          </div>
        </div>
        <div>
          <label class="mb-1.5 block text-caption font-medium text-ink-secondary">来源</label>
          <input
            v-model="entryForm.source"
            class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
            placeholder="如：2024 高考真题"
          />
        </div>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        />
        <button
          v-if="!entryForm.image"
          type="button"
          class="flex w-full flex-col items-center justify-center gap-1 rounded-card border border-dashed border-line-strong py-6 text-body text-ink-secondary transition-colors hover:border-primary hover:text-primary"
          @click="fileInput?.click()"
        >
          <RecIcon name="camera" :size="24" />
          <span>拍照 / 上传错题图片，AI 自动识别</span>
        </button>
        <div v-else class="relative rounded-card border border-line bg-muted/40 p-3">
          <img
            :src="entryForm.image"
            class="mx-auto max-h-48 rounded-btn object-contain"
            alt="错题预览"
          />
          <button
            type="button"
            class="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-btn bg-card text-ink-secondary transition-colors hover:text-error"
            title="移除图片"
            @click="entryForm.image = ''; if (fileInput) fileInput.value = ''"
          >
            <RecIcon name="close" :size="14" />
          </button>
        </div>
      </div>
      <template #footer>
        <RecButton @click="entryVisible = false">取消</RecButton>
        <RecButton variant="primary" @click="submitEntry">
          {{ entryMode === 'create' ? '保存并解析' : '保存修改' }}
        </RecButton>
      </template>
    </RecModal>

    <!-- 删除确认 -->
    <RecModal v-model="deleteVisible" title="删除错题" :width="'360px'">
      <p class="text-body text-ink-secondary">
        确定要删除这道错题吗？删除后无法恢复，其 AI 解析记录也将一并清除。
      </p>
      <template #footer>
        <RecButton @click="deleteVisible = false">取消</RecButton>
        <RecButton variant="danger" icon="delete" @click="confirmDelete">删除</RecButton>
      </template>
    </RecModal>

    <!-- 新建分类 -->
    <RecModal v-model="createCatVisible" title="新建错题本" :width="'380px'">
      <div class="space-y-4">
        <div>
          <label class="mb-1.5 block text-caption font-medium text-ink-secondary">错题本名称</label>
          <input
            v-model="newCatName"
            class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
            placeholder="如：数学错题本"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-caption font-medium text-ink-secondary">关联学科</label>
          <select
            v-model="newCatSubject"
            class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none focus:border-primary"
          >
            <option v-for="[k, m] in subjectOptions" :key="k" :value="k">{{ m.label }}</option>
          </select>
        </div>
      </div>
      <template #footer>
        <RecButton @click="createCatVisible = false">取消</RecButton>
        <RecButton variant="primary" icon="plus" @click="submitCategory">创建</RecButton>
      </template>
    </RecModal>

    <!-- 导出弹窗 -->
    <RecModal v-model="exportVisible" title="导出错题" :width="'400px'">
      <div class="space-y-3">
        <p class="text-caption text-ink-secondary">
          将当前筛选结果中的 {{ filtered.length }} 道错题导出为：
        </p>
        <button
          class="flex w-full items-center gap-3 rounded-card border border-line bg-card p-4 text-left transition-colors hover:border-primary"
          @click="exportPDF"
        >
          <span class="flex h-9 w-9 items-center justify-center rounded-btn bg-primary text-white">
            <RecIcon name="export" :size="16" />
          </span>
          <span>
            <span class="block text-body font-medium text-ink-primary">导出 PDF</span>
            <span class="block text-caption text-ink-tertiary">打印预览中另存为 PDF，适合打印复习</span>
          </span>
        </button>
        <button
          class="flex w-full items-center gap-3 rounded-card border border-line bg-card p-4 text-left transition-colors hover:border-primary"
          @click="exportMarkdown"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-btn bg-muted text-ink-secondary"
          >
            <RecIcon name="doc" :size="16" />
          </span>
          <span>
            <span class="block text-body font-medium text-ink-primary">导出 Markdown</span>
            <span class="block text-caption text-ink-tertiary">.md 文件，方便迁移到其他工具</span>
          </span>
        </button>
      </div>
      <template #footer>
        <RecButton @click="exportVisible = false">取消</RecButton>
      </template>
    </RecModal>

    <!-- Toast -->
    <Transition name="fade">
      <div
        v-if="toastState"
        class="fixed left-1/2 top-16 z-[60] -translate-x-1/2"
      >
        <div
          class="flex items-center gap-2 rounded-btn px-4 py-2 text-body text-white"
          :class="toastState.type === 'error' ? 'bg-error' : 'bg-ink-primary'"
        >
          <RecIcon :name="toastState.type === 'error' ? 'close' : 'check'" :size="15" />
          {{ toastState.msg }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
