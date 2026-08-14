import { computed, ref } from 'vue'

export type NotificationType = 'review' | 'ai' | 'system'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  content: string
  time: string
  read: boolean
}

const seed: Notification[] = [
  {
    id: 'n1',
    type: 'review',
    title: '今天有 3 道错题待复习',
    content: '「三角函数」「受力分析」「细胞呼吸」已到达遗忘曲线节点，建议优先复习。',
    time: '刚刚',
    read: false
  },
  {
    id: 'n2',
    type: 'ai',
    title: 'AI 解析已生成',
    content: '你刚录入的「地理错题」AI 已完成考点定位与解题思路，可在错题集查看。',
    time: '10 分钟前',
    read: false
  },
  {
    id: 'n3',
    type: 'system',
    title: '新增「数据看板」功能',
    content: '现在可以在看板里查看学科分布、复习趋势与薄弱知识点。',
    time: '昨天 18:42',
    read: true
  },
  {
    id: 'n4',
    type: 'review',
    title: '昨日复习完成',
    content: '已完成 5 道错题复习，掌握率 80%，继续保持。',
    time: '昨天 20:15',
    read: true
  }
]

export const notifications = ref<Notification[]>([...seed])

export const unreadCount = computed(
  () => notifications.value.filter((n) => !n.read).length
)

export function markAsRead(id: string) {
  const n = notifications.value.find((x) => x.id === id)
  if (n) n.read = true
}

export function markAllRead() {
  notifications.value.forEach((n) => (n.read = true))
}

export function typeMeta(t: NotificationType) {
  return {
    review: { icon: 'refresh', color: 'text-warning' },
    ai: { icon: 'sparkle', color: 'text-solution' },
    system: { icon: 'bell', color: 'text-primary' }
  }[t]
}