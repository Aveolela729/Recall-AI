<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SUBJECT_META } from '@/data/mock'
import { questions } from '@/stores/questions'
import RecTag from '@/components/RecTag.vue'
import RecIcon from '@/components/RecIcon.vue'
import { renderLatex } from '@/utils/latex'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id as string)
// 从全局错题 store 查找（用户录入的错题在 stores/questions，不在 mock）
const question = computed(() => questions.value.find((q) => q.id === id.value) ?? null)
</script>

<template>
  <div class="h-full overflow-y-auto bg-page p-4 lg:p-6">
    <div class="mx-auto max-w-3xl">
      <button
        class="mb-4 flex items-center gap-1 rounded-btn px-2 py-1 text-body text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
        @click="router.push('/')"
      >
        <RecIcon name="arrowDown" :size="16" class="rotate-90" />
        返回错题集
      </button>

      <template v-if="question">
        <article class="rounded-card border border-line bg-card p-6 lg:p-8">
          <!-- 头部：学科 + 来源 + 复习次数 -->
          <div class="mb-5 flex flex-wrap items-center gap-2">
            <RecTag :subject="question.subject" />
            <span class="text-caption text-ink-tertiary">{{ question.source }}</span>
            <span class="ml-auto flex items-center gap-1 text-caption text-ink-tertiary">
              <RecIcon name="refresh" :size="14" />
              <span class="tabular">已复习 {{ question.reviewCount }} 次</span>
            </span>
          </div>

          <!-- 题干 -->
          <h2 class="mb-3 text-h2 text-ink-primary">题目</h2>
          <div
            class="mb-6 whitespace-pre-wrap text-body leading-relaxed text-ink-primary"
            v-html="renderLatex(question.content)"
          ></div>

          <!-- 知识点 -->
          <h3 class="mb-2 text-h3 text-ink-primary">知识点</h3>
          <div
            class="mb-6 inline-flex items-center rounded-tag bg-muted px-2.5 py-1 text-body text-ink-secondary"
          >
            {{ question.knowledgePoint }}
          </div>

          <!-- AI 解析 -->
          <h3 class="mb-2 flex items-center gap-1.5 text-h3 text-solution">
            <RecIcon name="sparkle" :size="16" />
            AI 解析
          </h3>
          <div
            class="rounded-btn border border-line bg-muted/40 p-4 text-body leading-relaxed text-ink-secondary"
            v-html="renderLatex(question.aiAnalysis)"
          ></div>

          <!-- 底部 -->
          <div class="mt-6 flex items-center justify-between text-caption text-ink-tertiary">
            <span>创建于 {{ question.createdAt }}</span>
            <span>科目：{{ SUBJECT_META[question.subject]?.label ?? question.subject }}</span>
          </div>
        </article>
      </template>

      <template v-else>
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <div
            class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-ink-tertiary"
          >
            <RecIcon name="help" :size="28" />
          </div>
          <p class="text-body text-ink-secondary">未找到该错题</p>
          <p class="mt-1 text-caption text-ink-tertiary">可能已被删除或链接错误</p>
        </div>
      </template>
    </div>
  </div>
</template>