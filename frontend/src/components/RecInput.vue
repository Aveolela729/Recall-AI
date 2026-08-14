<script setup lang="ts">
import RecIcon from './RecIcon.vue'

withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    type?: string
    icon?: string
    error?: boolean
  }>(),
  { modelValue: '', placeholder: '', type: 'text', error: false }
)

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>

<template>
  <div
    class="flex h-9 items-center gap-2 rounded-btn border bg-card px-3 transition-colors"
    :class="
      error
        ? 'border-error'
        : 'border-line focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/10'
    "
  >
    <RecIcon v-if="icon" :name="icon" :size="16" class="shrink-0 text-ink-tertiary" />
    <input
      class="h-full w-full bg-transparent text-body text-ink-primary outline-none placeholder:text-ink-tertiary"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      @input="onInput"
    />
    <slot name="suffix" />
  </div>
</template>
