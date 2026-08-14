<script setup lang="ts">
import { computed } from 'vue'
import { SUBJECT_META } from '@/data/mock'
import type { SubjectKey } from '@/types'

const props = withDefaults(
  defineProps<{
    subject?: SubjectKey
    label?: string
    color?: string
  }>(),
  {}
)

const TAG_STYLES: Record<string, { color: string; bg: string }> = {
  blue: { color: '#007AFF', bg: 'rgba(0,122,255,0.08)' },
  green: { color: '#34C759', bg: 'rgba(52,199,89,0.08)' },
  orange: { color: '#FF9500', bg: 'rgba(255,149,0,0.10)' },
  purple: { color: '#AF52DE', bg: 'rgba(175,82,222,0.08)' },
  pink: { color: '#FF2D55', bg: 'rgba(255,45,85,0.08)' },
  cyan: { color: '#0A84FF', bg: 'rgba(90,200,250,0.12)' },
  amber: { color: '#8A6D00', bg: 'rgba(255,204,0,0.14)' },
  indigo: { color: '#5856D6', bg: 'rgba(88,86,214,0.08)' },
  red: { color: '#E5452B', bg: 'rgba(229,69,43,0.08)' }
}

const style = computed(() => {
  if (props.subject) {
    const meta = SUBJECT_META[props.subject]
    return TAG_STYLES[meta.tag]
  }
  return { color: props.color ?? '#007AFF', bg: 'rgba(0,122,255,0.08)' }
})

const text = computed(() => {
  if (props.subject) return SUBJECT_META[props.subject].label
  return props.label ?? ''
})
</script>

<template>
  <span
    class="inline-flex items-center whitespace-nowrap rounded-tag px-2 text-caption font-normal"
    :style="{ background: style.bg, color: style.color }"
  >
    {{ text }}
  </span>
</template>
