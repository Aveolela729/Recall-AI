<script setup lang="ts">
import { ref } from 'vue'
import type { Question } from '@/types'
import RecTag from './RecTag.vue'
import RecIcon from './RecIcon.vue'

defineProps<{ question: Question }>()

defineEmits<{
  (e: 'edit', q: Question): void
  (e: 'delete', q: Question): void
  (e: 'review', q: Question): void
  (e: 'open', q: Question): void
}>()

const showAnalysis = ref(true)
</script>

<template>
  <article
    class="group flex cursor-pointer flex-col rounded-card border border-line bg-card p-4 transition-colors hover:border-line-strong lg:p-5"
    @click="$emit('open', question)"
  >
    <!-- 头部：学科 + 来源 + 操作 -->
    <div class="mb-2 flex items-center gap-2">
      <RecTag :subject="question.subject" />
      <span class="text-caption text-ink-tertiary">{{ question.source }}</span>
      <div class="ml-auto flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          class="flex h-7 w-7 items-center justify-center rounded-btn text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
          title="编辑"
          @click.stop="$emit('edit', question)"
        >
          <RecIcon name="edit" :size="15" />
        </button>
        <button
          class="flex h-7 w-7 items-center justify-center rounded-btn text-ink-secondary transition-colors hover:bg-error-bg hover:text-error"
          title="删除"
          @click.stop="$emit('delete', question)"
        >
          <RecIcon name="delete" :size="15" />
        </button>
      </div>
    </div>

    <!-- 题干 -->
    <p class="mb-3 line-clamp-2 text-body text-ink-primary">{{ question.content }}</p>

    <!-- 知识点 -->
    <div class="mb-3 flex items-center gap-1.5">
      <span class="text-caption text-ink-tertiary">知识点</span>
      <span
        class="inline-flex items-center rounded-tag bg-muted px-2 py-0.5 text-caption text-ink-secondary"
      >
        {{ question.knowledgePoint }}
      </span>
    </div>

    <!-- AI 解析 -->
    <div class="rounded-btn border border-line bg-muted/60 p-3">
      <button
        class="flex w-full items-center gap-1.5 text-caption font-medium text-solution"
        @click.stop="showAnalysis = !showAnalysis"
      >
        <RecIcon name="sparkle" :size="14" />
        <span>AI 解析</span>
        <RecIcon
          name="arrowDown"
          :size="14"
          class="ml-auto text-ink-tertiary transition-transform"
          :class="showAnalysis ? '' : '-rotate-90'"
        />
      </button>
      <p v-if="showAnalysis" class="mt-2 text-caption leading-relaxed text-ink-secondary">
        {{ question.aiAnalysis }}
      </p>
    </div>

    <!-- 底部 -->
    <div class="mt-3 flex items-center justify-between">
      <button
        class="flex items-center gap-1 text-caption text-ink-tertiary transition-colors hover:text-primary"
        @click.stop="$emit('review', question)"
      >
        <RecIcon name="refresh" :size="14" />
        <span class="tabular">已复习 {{ question.reviewCount }} 次</span>
      </button>
      <span class="text-caption text-ink-tertiary">{{ question.createdAt }}</span>
    </div>
  </article>
</template>
