import { ref, watch } from 'vue'
import { questions as baseQuestions } from '@/data/mock'
import type { Question } from '@/types'

const STORAGE_KEY = 'recall_questions_v2'

function load(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Question[]
  } catch {
    /* ignore */
  }
  return baseQuestions.map((q) => ({ ...q }))
}

function save(val: Question[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  } catch {
    /* ignore */
  }
}

// 全局错题 store：用户录入 / 删除的错题 + 持久化
export const questions = ref<Question[]>(load())

watch(questions, save, { deep: true })

export function resetQuestionsStore() {
  questions.value = baseQuestions.map((q) => ({ ...q }))
}