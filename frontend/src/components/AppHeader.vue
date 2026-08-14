<script setup lang="ts">
import { ref } from 'vue'
import RecIcon from './RecIcon.vue'
import ModelSettingsModal from './ModelSettingsModal.vue'
import NotificationsModal from './NotificationsModal.vue'
import { unreadCount } from '@/stores/notifications'

const navs = [
  { path: '/', label: '错题集', icon: 'grid' },
  { path: '/chat', label: 'AI 答疑', icon: 'chat' },
  { path: '/dashboard', label: '数据看板', icon: 'chart' },
  { path: '/help', label: '帮助', icon: 'help' }
]

const showModelSettings = ref(false)
const showNotifications = ref(false)
</script>

<template>
  <header
    class="sticky top-0 z-40 flex h-14 items-center gap-8 border-b border-line bg-card px-4 lg:px-6"
  >
    <!-- Logo -->
    <router-link to="/" class="flex shrink-0 items-center gap-2">
      <span
        class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white"
      >
        <RecIcon name="logo" :size="18" :stroke-width="2.2" />
      </span>
      <span class="text-[17px] font-semibold tracking-tight text-ink-primary">
        Recall
      </span>
    </router-link>

    <!-- 导航 -->
    <nav class="flex flex-1 items-center gap-1">
      <router-link
        v-for="n in navs"
        :key="n.path"
        :to="n.path"
        class="flex items-center gap-1.5 rounded-btn px-3 py-2 text-body font-medium text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
        active-class="!bg-primary-bg !text-primary"
      >
        <RecIcon :name="n.icon" :size="18" />
        <span>{{ n.label }}</span>
      </router-link>
    </nav>

    <!-- 右侧 -->
    <div class="flex shrink-0 items-center gap-3">
      <button
        class="flex h-9 items-center gap-1.5 rounded-btn px-2.5 text-body text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
        title="模型接入"
        @click="showModelSettings = true"
      >
        <RecIcon name="settings" :size="18" />
        <span class="hidden lg:inline">模型接入</span>
      </button>
      <button
        class="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
        title="通知"
        @click="showNotifications = true"
      >
        <RecIcon name="bell" :size="20" />
        <span
          v-if="unreadCount > 0"
          class="absolute right-2 top-2 h-2 w-2 rounded-full bg-error"
        ></span>
      </button>
      <button
        class="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-ink-secondary transition-colors hover:text-ink-primary"
        title="个人中心"
      >
        <RecIcon name="user" :size="20" />
      </button>
    </div>

    <ModelSettingsModal v-model="showModelSettings" />
    <NotificationsModal v-model="showNotifications" />
  </header>
</template>
