<script setup lang="ts">
import type { Category } from '@/types'
import RecIcon from './RecIcon.vue'
import RecTag from './RecTag.vue'

defineProps<{
  categories: Category[]
  activeId: string
}>()

defineEmits<{
  (e: 'select', id: string): void
  (e: 'create'): void
}>()
</script>

<template>
  <aside class="flex w-60 shrink-0 flex-col border-r border-line bg-card">
    <div class="px-4 pb-2 pt-4">
      <p class="text-caption font-medium uppercase tracking-wide text-ink-tertiary">
        错题分类
      </p>
    </div>

    <nav class="flex-1 overflow-y-auto px-2">
      <button
        v-for="c in categories"
        :key="c.id"
        class="mb-1 flex w-full items-center gap-2 rounded-btn px-3 py-2 text-left text-body transition-colors"
        :class="
          c.id === activeId
            ? 'bg-primary-bg text-primary'
            : 'text-ink-secondary hover:bg-muted hover:text-ink-primary'
        "
        @click="$emit('select', c.id)"
      >
        <RecTag v-if="c.subject !== 'all'" :subject="c.subject" />
        <RecIcon v-else name="book" :size="16" class="text-ink-secondary" />
        <span class="flex-1 truncate">{{ c.name }}</span>
        <span class="tabular text-caption text-ink-tertiary">{{ c.count }}</span>
      </button>
    </nav>

    <div class="border-t border-line p-3">
      <button
        class="flex h-9 w-full items-center justify-center gap-1.5 rounded-btn border border-dashed border-line-strong text-body text-ink-secondary transition-colors hover:border-primary hover:text-primary"
        @click="$emit('create')"
      >
        <RecIcon name="plus" :size="16" />
        <span>新建错题本</span>
      </button>
    </div>
  </aside>
</template>
