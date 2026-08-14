<script setup lang="ts">
import { markAllRead, notifications, typeMeta, unreadCount } from '@/stores/notifications'
import RecIcon from './RecIcon.vue'
import RecModal from './RecModal.vue'
import RecButton from './RecButton.vue'

const modelValue = defineModel<boolean>({ default: false })

function close() {
  modelValue.value = false
}
</script>

<template>
  <RecModal v-model="modelValue" title="通知" :width="'440px'">
    <div v-if="notifications.length" class="-mx-5 -mb-4 max-h-[60vh] overflow-y-auto">
      <button
        v-for="n in notifications"
        :key="n.id"
        class="flex w-full gap-3 border-b border-line px-5 py-3.5 text-left transition-colors hover:bg-muted"
        :class="!n.read && 'bg-primary-bg/40'"
        @click="close"
      >
        <div
          class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card"
          :class="typeMeta(n.type).color"
        >
          <RecIcon :name="typeMeta(n.type).icon" :size="15" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="truncate text-body font-medium text-ink-primary">{{ n.title }}</span>
            <span v-if="!n.read" class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"></span>
          </div>
          <p class="mt-0.5 line-clamp-2 text-caption text-ink-secondary">{{ n.content }}</p>
          <span class="mt-1 block text-caption text-ink-tertiary">{{ n.time }}</span>
        </div>
      </button>
    </div>

    <div
      v-else
      class="flex flex-col items-center justify-center py-10 text-center"
    >
      <div
        class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-ink-tertiary"
      >
        <RecIcon name="bell" :size="22" />
      </div>
      <p class="text-body text-ink-secondary">暂无通知</p>
    </div>

    <template v-if="notifications.length" #footer>
      <span class="mr-auto text-caption text-ink-tertiary">
        {{ unreadCount }} 条未读
      </span>
      <RecButton :disabled="unreadCount === 0" @click="markAllRead">全部标记为已读</RecButton>
    </template>
  </RecModal>
</template>