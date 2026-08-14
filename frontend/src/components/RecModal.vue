<script setup lang="ts">
import { watch } from 'vue'
import RecIcon from './RecIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    width?: string
  }>(),
  { title: '', width: '440px' }
)

const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

function close() {
  emit('update:modelValue', false)
}

watch(
  () => props.modelValue,
  (v) => {
    document.body.style.overflow = v ? 'hidden' : ''
  }
)
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
        @click.self="close"
      >
        <div
          class="w-full rounded-card border border-line bg-card"
          :style="{ maxWidth: width }"
        >
          <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 class="text-h3 text-ink-primary">{{ title }}</h3>
            <button
              class="flex h-8 w-8 items-center justify-center rounded-btn text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
              @click="close"
            >
              <RecIcon name="close" :size="16" />
            </button>
          </div>
          <div class="px-5 py-4">
            <slot />
          </div>
          <div v-if="$slots.footer" class="flex justify-end gap-2 border-t border-line px-5 py-4">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
