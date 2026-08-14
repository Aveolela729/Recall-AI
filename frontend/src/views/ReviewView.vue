<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import RecIcon from '@/components/RecIcon.vue'
import RecTag from '@/components/RecTag.vue'
import RecButton from '@/components/RecButton.vue'
import { questions } from '@/stores/questions'
import { renderLatex } from '@/utils/latex'
import type { Question } from '@/types'

const router = useRouter()

// 待复习队列：复习次数少的优先
const queue = computed<Question[]>(() =>
  [...questions.value].sort((a, b) => a.reviewCount - b.reviewCount)
)

const index = ref(0)
const answer = ref('')
const showAnalysis = ref(false)
const correctCount = ref(0)
const wrongCount = ref(0)
const finished = ref(false)

const current = computed(() => queue.value[index.value] ?? null)
const total = computed(() => queue.value.length)
const accuracy = computed(() => {
  const done = correctCount.value + wrongCount.value
  return done ? Math.round((correctCount.value / done) * 100) : 0
})

function submit() {
  if (!answer.value.trim()) return
  showAnalysis.value = true
}

function judge(correct: boolean) {
  if (!current.value) return
  current.value.reviewCount += 1
  if (correct) correctCount.value++
  else wrongCount.value++
  if (index.value + 1 < total.value) {
    index.value++
    answer.value = ''
    showAnalysis.value = false
  } else {
    finished.value = true
  }
}

function restart() {
  index.value = 0
  answer.value = ''
  showAnalysis.value = false
  correctCount.value = 0
  wrongCount.value = 0
  finished.value = false
}
</script>

<template>
  <div class="h-full overflow-y-auto bg-page p-4 lg:p-6">
    <div class="mx-auto max-w-2xl">
      <!-- 顶部 -->
      <div class="mb-4 flex items-center gap-3">
        <button
          class="flex items-center gap-1 rounded-btn px-2 py-1 text-body text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
          @click="router.push('/')"
        >
          <RecIcon name="arrowDown" :size="16" class="rotate-90" />
          返回
        </button>
        <h1 class="text-h1 text-ink-primary">一键复习</h1>
      </div>

      <!-- 空状态 -->
      <div
        v-if="total === 0"
        class="flex flex-col items-center justify-center rounded-card border border-line bg-card py-20 text-center"
      >
        <div
          class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-ink-tertiary"
        >
          <RecIcon name="check" :size="28" />
        </div>
        <p class="text-body text-ink-secondary">暂无待复习的错题</p>
        <p class="mt-1 text-caption text-ink-tertiary">先去录入几道错题，再回来复习吧</p>
        <div class="mt-4">
          <RecButton variant="primary" @click="router.push('/')">去录入错题</RecButton>
        </div>
      </div>

      <!-- 完成页 -->
      <div
        v-else-if="finished"
        class="flex flex-col items-center justify-center rounded-card border border-line bg-card py-16 text-center"
      >
        <div
          class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-bg text-primary"
        >
          <RecIcon name="check" :size="30" />
        </div>
        <h2 class="mb-2 text-h2 text-ink-primary">复习完成</h2>
        <p class="text-body text-ink-secondary">本次共复习 {{ total }} 题</p>
        <div class="mt-4 flex gap-8">
          <div>
            <p class="text-caption text-ink-tertiary">答对</p>
            <p class="tabular text-h1 text-success">{{ correctCount }}</p>
          </div>
          <div>
            <p class="text-caption text-ink-tertiary">答错</p>
            <p class="tabular text-h1 text-error">{{ wrongCount }}</p>
          </div>
          <div>
            <p class="text-caption text-ink-tertiary">正确率</p>
            <p class="tabular text-h1 text-ink-primary">{{ accuracy }}%</p>
          </div>
        </div>
        <div class="mt-6 flex gap-2">
          <RecButton @click="restart">再复习一组</RecButton>
          <RecButton variant="primary" @click="router.push('/')">返回错题集</RecButton>
        </div>
      </div>

      <!-- 作答页 -->
      <template v-else-if="current">
        <!-- 进度 -->
        <div class="mb-4 rounded-card border border-line bg-card p-4">
          <div class="mb-2 flex items-center justify-between text-caption text-ink-secondary">
            <span>第 {{ index + 1 }} / {{ total }} 题</span>
            <span class="tabular">已完成 {{ correctCount + wrongCount }}</span>
          </div>
          <div class="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              class="h-full rounded-full bg-primary transition-all"
              :style="{ width: `${((correctCount + wrongCount) / total) * 100}%` }"
            ></div>
          </div>
        </div>

        <!-- 题目卡 -->
        <div class="rounded-card border border-line bg-card p-6">
          <div class="mb-4 flex items-center gap-2">
            <RecTag :subject="current.subject" />
            <span class="text-caption text-ink-tertiary">{{ current.knowledgePoint }}</span>
          </div>

          <div
            class="mb-6 whitespace-pre-wrap text-body leading-relaxed text-ink-primary"
            v-html="renderLatex(current.content)"
          ></div>

          <!-- 作答 -->
          <div v-if="!showAnalysis">
            <label class="mb-1.5 block text-caption font-medium text-ink-secondary">你的答案</label>
            <textarea
              v-model="answer"
              rows="3"
              class="w-full resize-none rounded-btn border border-line bg-card p-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
              placeholder="写下你的答案或解题思路…"
            ></textarea>
            <div class="mt-3 flex justify-end">
              <RecButton variant="primary" :disabled="!answer.trim()" @click="submit">
                提交并查看解析
              </RecButton>
            </div>
          </div>

          <!-- 解析 + 自评 -->
          <div v-else>
            <h3 class="mb-2 flex items-center gap-1.5 text-h3 text-solution">
              <RecIcon name="sparkle" :size="16" />
              AI 解析
            </h3>
            <div
              class="mb-4 rounded-btn border border-line bg-muted/40 p-4 text-body leading-relaxed text-ink-secondary"
              v-html="renderLatex(current.aiAnalysis)"
            ></div>
            <div class="flex items-center gap-3">
              <span class="text-caption text-ink-secondary">对照解析，你做对了吗？</span>
              <div class="ml-auto flex gap-2">
                <RecButton icon="close" @click="judge(false)">答错了</RecButton>
                <RecButton variant="primary" icon="check" @click="judge(true)">答对了</RecButton>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
