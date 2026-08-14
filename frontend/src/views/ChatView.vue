<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import RecIcon from '@/components/RecIcon.vue'
import RecButton from '@/components/RecButton.vue'
import RecModal from '@/components/RecModal.vue'
import { chat as apiChat } from '@/api'
import { conversations, currentId, isResponding } from '@/stores/chat'
import { questions } from '@/stores/questions'
import { currentModelLabel, modelConfig } from '@/stores/model'
import { renderLatex } from '@/utils/latex'
import type { ChatMessage, Conversation, Question } from '@/types'

const input = ref('')
const listRef = ref<HTMLElement | null>(null)

const current = computed(
  () => conversations.value.find((c) => c.id === currentId.value) ?? null
)
const messages = computed(() => current.value?.messages ?? [])
const hasMessages = computed(() => messages.value.length > 0)

function now() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function newChat() {
  const c: Conversation = {
    id: 'c' + Date.now(),
    title: '新对话',
    preview: '',
    updatedAt: '刚刚',
    messages: []
  }
  conversations.value.unshift(c)
  currentId.value = c.id
  input.value = ''
}

function selectChat(id: string) {
  currentId.value = id
}

function scrollToBottom() {
  nextTick(() => {
    listRef.value?.scrollTo({ top: listRef.value.scrollHeight, behavior: 'smooth' })
  })
}

// ---- 加入错题本 ----
const toastMsg = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastMsg.value = ''), 2000)
}

// ---- 删除对话 ----
const deleteVisible = ref(false)
const deleteTarget = ref<Conversation | null>(null)

function askDelete(c: Conversation) {
  deleteTarget.value = c
  deleteVisible.value = true
}

function confirmDelete() {
  const target = deleteTarget.value
  if (!target) return
  const idx = conversations.value.findIndex((x) => x.id === target.id)
  if (idx >= 0) conversations.value.splice(idx, 1)
  if (currentId.value === target.id) {
    currentId.value = conversations.value[0]?.id ?? ''
  }
  deleteVisible.value = false
  deleteTarget.value = null
  showToast('对话已删除')
}

function addToNotebook(msg: ChatMessage) {
  const conv = current.value
  if (!conv) return
  const idx = conv.messages.findIndex((m) => m.id === msg.id)
  let questionContent = ''
  for (let i = idx - 1; i >= 0; i--) {
    if (conv.messages[i].role === 'user') {
      questionContent = conv.messages[i].content
      break
    }
  }
  if (!questionContent) questionContent = msg.content.slice(0, 80)

  const q: Question = {
    id: 'q' + Date.now(),
    content: questionContent,
    subject: 'math',
    knowledgePoint: 'AI 对话',
    source: 'AI 对话',
    aiAnalysis: msg.content,
    reviewCount: 0,
    createdAt: new Date().toISOString().slice(0, 10)
  }
  questions.value.unshift(q)
  showToast('已加入错题本')
}

function mockReply(text: string): string {
  if (/三角|函数|sin|cos|周期|最值/.test(text)) {
    return '这类三角函数问题，先看目标：求周期用 T=2π/ω；求最值先化成 y=Asin(ωx+φ)+k 的标准形式，A>0 时最大值为 A+k。你把具体题目发我，我一步步带你拆。'
  }
  if (/英语|定语|从句|时态|语法|which|that/.test(text)) {
    return '英语语法题建议先锁定考点：如果是定语从句，注意先行词是人是物、有无介词、是否必须用 that。可以把你做错的选项一起贴出来，我帮你对比排除。'
  }
  if (/物理|受力|斜面|摩擦|加速度/.test(text)) {
    return '受力分析的核心是「先整体后隔离、按重力→弹力→摩擦力顺序」列平衡方程或牛顿第二定律。斜面问题常错在把 mg 直接当压力，记得正交分解成 mgcosθ 和 mgsinθ。'
  }
  if (/化学|配平|离子|方程式|氧化/.test(text)) {
    return '化学方程式配平，氧化还原反应建议用「化合价升降守恒」法：先标变价元素，算升降总数，取最小公倍数定系数，最后用观察法补 H、O 和 H₂O。'
  }
  if (/生物|细胞|呼吸|光合|遗传/.test(text)) {
    return '生物大题抓「关键词定位」：看到细胞呼吸，先判断有氧/无氧、三个阶段分别的场所和产物。把你错的那一问发出来，我针对性地讲。'
  }
  return '收到！我已经理解你的问题。可以再补充一下：这是哪一科的题目、卡在哪一步？给我更多上下文，我能给出更精准的解析和同类题拓展。'
}

async function send() {
  const text = input.value.trim()
  if (!text || isResponding.value) return
  const conv = current.value
  if (!conv) return

  const userMsg: ChatMessage = { id: 'm' + Date.now(), role: 'user', content: text, time: now() }
  conv.messages.push(userMsg)
  conv.preview = text
  conv.updatedAt = '刚刚'
  // 更新标题：取第一句
  if (conv.title === '新对话') {
    conv.title = text.slice(0, 14) + (text.length > 14 ? '…' : '')
  }
  input.value = ''
  isResponding.value = true
  scrollToBottom()

  const pushReply = (content: string) => {
    conv.messages.push({ id: 'm' + Date.now(), role: 'assistant', content, time: now() })
  }

  // 已配置 API Key：优先走真实后端
  if (modelConfig.value.apiKey) {
    try {
      const history = conv.messages.slice(-12).map((m) => ({ role: m.role, content: m.content }))
      const r = await apiChat(history)
      pushReply(r.reply)
      isResponding.value = false
      scrollToBottom()
      return
    } catch {
      // 后端未启动，降级为本地 mock
    }
  }

  // 本地 mock 兜底
  setTimeout(() => {
    pushReply(mockReply(text))
    isResponding.value = false
    scrollToBottom()
  }, 700)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    send()
  }
}
</script>

<template>
  <div class="flex h-full">
    <!-- 左侧：历史对话 -->
    <aside class="flex w-72 shrink-0 flex-col border-r border-line bg-card">
      <div class="border-b border-line p-3">
        <button
          class="flex h-10 w-full items-center justify-center gap-1.5 rounded-btn bg-primary text-body font-medium text-white transition-colors hover:bg-primary-hover"
          @click="newChat"
        >
          <RecIcon name="plus" :size="16" />
          <span>新建对话</span>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto p-2">
        <div
          v-for="c in conversations"
          :key="c.id"
          class="group relative mb-1 flex items-center gap-1"
        >
          <button
            class="flex flex-1 flex-col gap-0.5 rounded-btn px-3 py-2.5 text-left transition-colors"
            :class="
              c.id === currentId
                ? 'bg-primary-bg'
                : 'hover:bg-muted'
            "
            @click="selectChat(c.id)"
          >
            <span
              class="truncate text-body font-medium"
              :class="c.id === currentId ? 'text-primary' : 'text-ink-primary'"
            >
              {{ c.title }}
            </span>
            <span class="truncate text-caption text-ink-tertiary">{{ c.preview || '暂无消息' }}</span>
            <span class="text-caption text-ink-tertiary">{{ c.updatedAt }}</span>
          </button>
          <button
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-btn text-ink-tertiary opacity-0 transition-all hover:bg-error-bg hover:text-error group-hover:opacity-100"
            title="删除对话"
            @click.stop="askDelete(c)"
          >
            <RecIcon name="delete" :size="14" />
          </button>
        </div>
      </div>
    </aside>

    <!-- 右侧：聊天窗口 -->
    <section class="flex min-w-0 flex-1 flex-col">
      <!-- 顶部 -->
      <div class="flex items-center gap-3 border-b border-line bg-card px-4 py-3 lg:px-6">
        <div
          class="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white"
        >
          <RecIcon name="sparkle" :size="18" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-body font-semibold text-ink-primary">
            {{ current?.title ?? 'AI 智能错题助手' }}
          </p>
          <p class="text-caption text-success">在线 · {{ currentModelLabel() }}</p>
        </div>
      </div>

      <!-- 消息区 -->
      <div ref="listRef" class="flex-1 overflow-y-auto bg-page">
        <!-- 欢迎语 -->
        <div v-if="!hasMessages" class="mx-auto flex max-w-2xl flex-col items-center px-6 py-20 text-center">
          <div
            class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white"
          >
            <RecIcon name="sparkle" :size="30" />
          </div>
          <h2 class="mb-2 text-h2 text-ink-primary">你好，我是 Recall AI 错题助手</h2>
          <p class="mb-8 max-w-md text-body text-ink-secondary">
            把错题丢给我，从解题思路、考点剖析到同类题拓展，一站式帮你把每道错题吃透。
          </p>
          <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              v-for="q in ['帮我讲解一道三角函数错题', '英语定语从句怎么区分', '如何高效整理错题']"
              :key="q"
              class="rounded-card border border-line bg-card px-4 py-3 text-left text-body text-ink-secondary transition-colors hover:border-primary hover:text-primary"
              @click="input = q"
            >
              {{ q }}
            </button>
          </div>
        </div>

        <!-- 消息气泡 -->
        <div v-else class="mx-auto max-w-3xl px-4 py-6 lg:px-6">
          <div
            v-for="m in messages"
            :key="m.id"
            class="mb-4 flex items-start gap-2.5"
            :class="m.role === 'user' ? 'flex-row-reverse' : ''"
          >
            <!-- 头像 -->
            <div
              v-if="m.role === 'assistant'"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white"
            >
              <RecIcon name="sparkle" :size="15" />
            </div>
            <div
              v-else
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-ink-secondary"
            >
              <RecIcon name="user" :size="15" />
            </div>
            <!-- 气泡 -->
            <div class="max-w-[75%] min-w-0">
              <div
                class="msg-body rounded-card px-4 py-2.5 text-body leading-relaxed"
                :class="
                  m.role === 'user'
                    ? 'bg-primary text-white'
                    : 'border border-line bg-card text-ink-primary'
                "
                v-html="renderLatex(m.content)"
              ></div>
              <span
                class="mt-1 block text-caption text-ink-tertiary"
                :class="m.role === 'user' ? 'text-right' : ''"
              >
                {{ m.time }}
              </span>
              <button
                v-if="m.role === 'assistant'"
                class="mt-1 flex items-center gap-1 text-caption text-ink-tertiary transition-colors hover:text-primary"
                @click="addToNotebook(m)"
              >
                <RecIcon name="plus" :size="12" />
                加入错题本
              </button>
            </div>
          </div>

          <!-- 正在输入 -->
          <div v-if="isResponding" class="mb-4 flex items-start gap-2.5">
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white"
            >
              <RecIcon name="sparkle" :size="15" />
            </div>
            <div class="flex items-center gap-1 rounded-card border border-line bg-card px-4 py-3">
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-tertiary"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-tertiary [animation-delay:0.15s]"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-tertiary [animation-delay:0.3s]"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区 -->
      <div class="border-t border-line bg-card p-3 lg:p-4">
<div class="mx-auto flex max-w-3xl items-center gap-2">
        <button
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn border border-line text-ink-secondary transition-colors hover:border-primary hover:text-primary"
          title="拍照提问"
        >
          <RecIcon name="camera" :size="20" />
        </button>
        <div
          class="flex min-h-[40px] flex-1 items-center rounded-card border border-line bg-card px-3 py-1.5 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/10"
        >
          <textarea
            v-model="input"
            rows="1"
            class="max-h-32 w-full resize-none bg-transparent text-body leading-6 text-ink-primary outline-none placeholder:text-ink-tertiary"
            placeholder="输入你想问的错题或知识点…（Enter 发送，Shift+Enter 换行）"
            @keydown="onKeydown"
          ></textarea>
        </div>
        <button
          class="flex h-10 shrink-0 items-center gap-1.5 rounded-btn bg-primary px-4 text-body font-medium text-white transition-colors hover:bg-primary-hover active:bg-primary-active disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-tertiary disabled:hover:bg-line"
          :disabled="!input.trim() || isResponding"
          @click="send"
        >
          <RecIcon name="send" :size="15" />
          <span>发送</span>
        </button>
      </div>
        <p class="mx-auto mt-2 max-w-3xl text-center text-caption text-ink-tertiary">
          AI 生成内容仅供参考，请结合教材与老师讲解核对
        </p>
      </div>
    </section>

    <RecModal v-model="deleteVisible" title="删除对话" :width="'360px'">
      <p class="text-body text-ink-secondary">
        确定要删除对话
        <span class="font-medium text-ink-primary">「{{ deleteTarget?.title }}」</span>
        吗？该操作无法恢复。
      </p>
      <template #footer>
        <RecButton @click="deleteVisible = false">取消</RecButton>
        <RecButton variant="primary" @click="confirmDelete">删除</RecButton>
      </template>
    </RecModal>

    <Transition name="fade">
      <div v-if="toastMsg" class="fixed left-1/2 top-16 z-[60] -translate-x-1/2">
        <div class="flex items-center gap-2 rounded-btn bg-ink-primary px-4 py-2 text-body text-white">
          <RecIcon name="check" :size="15" />
          {{ toastMsg }}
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

/* 消息气泡：长段落自动换行，KaTeX 公式横向滚动而非溢出撑破布局 */
.msg-body {
  overflow-wrap: break-word;
  word-break: break-word;
}
.msg-body :deep(.katex-display) {
  overflow-x: auto;
  max-width: 100%;
  padding-bottom: 4px;
}
.msg-body :deep(.katex) {
  display: inline-block;
  max-width: 100%;
  overflow-x: auto;
  vertical-align: middle;
}
.msg-body :deep(pre) {
  overflow-x: auto;
  max-width: 100%;
}
</style>
