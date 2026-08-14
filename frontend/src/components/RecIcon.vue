<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    name: string
    size?: number
    strokeWidth?: number
  }>(),
  { size: 20, strokeWidth: 1.5 }
)

// 图标库：线框风格，stroke=currentColor
const paths: Record<string, string> = {
  logo: 'M9 12.5 13.2 16.8 22.5 8.5 M9 20.5l3.4-3.4',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  chat:
    'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z',
  chart: 'M4 20V10M10 20V4M16 20v-6M22 20H2',
  help:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.2 9a2.8 2.8 0 1 1 3.9 2.6c-.7.3-1.1.9-1.1 1.6V14 M12 17.5h.01',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35',
  filter: 'M3 5h18M7 12h10M10 19h4',
  export:
    'M12 3v12M7 10l5 5 5-5M4 21h16',
  upload:
    'M12 16V4M7 9l5-5 5 5M4 20h16',
  play: 'M8 5.5v13l11-6.5z',
  edit: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z M14.5 6.5l3 3',
  delete:
    'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  sparkle:
    'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z',
  plus: 'M12 5v14M5 12h14',
  camera:
    'M4 8h3l2-2h6l2 2h3v11H4z M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  send: 'M4 12 20 4l-4 16-4-6-8-2z M20 4l-8 8',
  bell: 'M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z M10 20a2 2 0 0 0 4 0',
  refresh:
    'M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4',
  arrowDown: 'M6 9l6 6 6-6',
  book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z M4 19a2 2 0 0 1 2-2h14',
  check: 'M5 12l5 5L20 7',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  user: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M5.5 19a7 7 0 0 1 13 0',
  close: 'M6 6l12 12M18 6L6 18',
  folder: 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  doc: 'M6 3h8l4 4v14H6z M14 3v4h4',
  settings: 'M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4',
  eye: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff:
    'M2 2l20 20 M6.6 6.6A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 1 0 4.2 4.2M10.7 5.1A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-1.7 2.7',
  key: 'M21 2l-2 2M15.5 7.5l3 3L22 7l-3-3M15.5 7.5L19 4M7.6 13.4a5.5 5.5 0 1 0 7.8 7.8 5.5 5.5 0 0 0-7.8-7.8z'
}

const d = computed(() => paths[props.name] ?? paths.help)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="d" />
  </svg>
</template>
