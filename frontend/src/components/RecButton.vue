<script setup lang="ts">
import { computed } from 'vue'
import RecIcon from './RecIcon.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'default' | 'danger' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    icon?: string
    disabled?: boolean
  }>(),
  { variant: 'default', size: 'md', disabled: false }
)

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-btn font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50'
  const sizeMap = {
    sm: 'h-8 px-3 text-caption',
    md: 'h-9 px-4 text-body',
    lg: 'h-11 px-5 text-body'
  }
  const variantMap = {
    primary: 'bg-primary text-white hover:bg-primary-hover active:bg-primary-active',
    default:
      'bg-card text-ink-primary border border-line hover:border-line-strong active:bg-muted',
    danger: 'bg-error text-white hover:opacity-90 active:opacity-80',
    ghost: 'text-ink-secondary hover:bg-muted hover:text-ink-primary'
  }
  return `${base} ${sizeMap[props.size]} ${variantMap[props.variant]}`
})
</script>

<template>
  <button :class="classes" :disabled="disabled">
    <RecIcon v-if="icon" :name="icon" :size="size === 'sm' ? 14 : 16" />
    <slot />
  </button>
</template>
