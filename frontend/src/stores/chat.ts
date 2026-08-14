import { ref, watch } from 'vue'
import { conversations as baseConversations } from '@/data/mock'
import type { Conversation } from '@/types'

const STORAGE_KEY = 'recall_chat_v1'

interface PersistShape {
  conversations: Conversation[]
  currentId: string
}

function loadFromStorage(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw) as PersistShape
      if (Array.isArray(data.conversations) && data.conversations.length) return data
    }
  } catch {
    /* ignore */
  }
  return {
    conversations: baseConversations.map((c) => ({ ...c, messages: [...c.messages] })),
    currentId: baseConversations[0]?.id ?? ''
  }
}

function persist(val: PersistShape) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  } catch {
    /* 容量溢出等异常忽略 */
  }
}

const initial = loadFromStorage()

// 全局对话 store：路由切换 + 浏览器刷新都保持
export const conversations = ref<Conversation[]>(initial.conversations)
export const currentId = ref(initial.currentId)

// 当前是否有正在进行的 AI 回复：切路由不丢 loading 状态
export const isResponding = ref(false)

watch(
  [conversations, currentId],
  ([cs, id]) => persist({ conversations: cs, currentId: id }),
  { deep: true }
)

export function resetChatStore() {
  conversations.value = baseConversations.map((c) => ({ ...c, messages: [...c.messages] }))
  currentId.value = baseConversations[0]?.id ?? ''
}