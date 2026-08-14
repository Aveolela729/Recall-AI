<script setup lang="ts">
import { computed } from 'vue'
import RecIcon from '@/components/RecIcon.vue'
import { SUBJECT_META } from '@/data/mock'
import { questions } from '@/stores/questions'
import type { SubjectKey } from '@/types'

const avgReview = computed(() =>
  questions.value.length
    ? (questions.value.reduce((s, q) => s + q.reviewCount, 0) / questions.value.length).toFixed(1)
    : '0'
)

const stats = computed(() => [
  { label: '错题总数', value: questions.value.length, icon: 'book', color: '#007AFF' },
  {
    label: '已复习',
    value: questions.value.filter((q) => q.reviewCount > 0).length,
    icon: 'check',
    color: '#34C759'
  },
  {
    label: '待复习',
    value: questions.value.filter((q) => q.reviewCount === 0).length,
    icon: 'clock',
    color: '#FF9500'
  },
  { label: '平均复习次数', value: avgReview.value, icon: 'refresh', color: '#AF52DE' }
])

const subjectDist = computed(() => {
  const entries = Object.entries(SUBJECT_META) as [SubjectKey, { label: string; tag: string }][]
  return entries
    .map(([key, meta]) => ({
      label: meta.label,
      tag: meta.tag,
      count: questions.value.filter((q) => q.subject === key).length
    }))
    .filter((d) => d.count > 0)
})

const maxCount = computed(() => Math.max(1, ...subjectDist.value.map((d) => d.count)))

const TAG_COLORS: Record<string, string> = {
  blue: '#007AFF', green: '#34C759', orange: '#FF9500', purple: '#AF52DE',
  pink: '#FF2D55', cyan: '#5AC8FA', amber: '#FFCC00', indigo: '#5856D6',
  red: '#E5452B'
}

// 复习趋势（近 7 天，SVG 折线）
const trend = [2, 5, 3, 8, 6, 10, 7]
const trendMax = Math.max(...trend)
const points = trend
  .map((v, i) => `${(i / (trend.length - 1)) * 100},${40 - (v / trendMax) * 36}`)
  .join(' ')

const weakPoints = [
  { name: '三角函数单调区间', subject: 'math' as SubjectKey, rate: 72 },
  { name: '非谓语动词', subject: 'english' as SubjectKey, rate: 65 },
  { name: '斜面受力分析', subject: 'physics' as SubjectKey, rate: 58 },
  { name: '氧化还原配平', subject: 'chemistry' as SubjectKey, rate: 44 }
]
</script>

<template>
  <div class="h-full overflow-y-auto p-4 lg:p-6">
    <h1 class="mb-5 text-h1 text-ink-primary">数据看板</h1>

    <div
      v-if="questions.length === 0"
      class="mb-5 flex items-center gap-2 rounded-card border border-line bg-card px-4 py-3 text-body text-ink-secondary"
    >
      <RecIcon name="help" :size="16" class="text-ink-tertiary" />
      暂无错题数据，去错题集录入后这里会展示学习趋势
    </div>

    <!-- 统计卡 -->
    <div class="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
      <div
        v-for="s in stats"
        :key="s.label"
        class="rounded-card border border-line bg-card p-4"
      >
        <div class="mb-3 flex items-center justify-between">
          <span class="text-caption text-ink-secondary">{{ s.label }}</span>
          <span
            class="flex h-8 w-8 items-center justify-center rounded-btn"
            :style="{ background: s.color + '14', color: s.color }"
          >
            <RecIcon :name="s.icon" :size="16" />
          </span>
        </div>
        <p class="tabular text-h1 text-ink-primary">{{ s.value }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <!-- 学科分布 -->
      <div class="rounded-card border border-line bg-card p-5 xl:col-span-2">
        <h3 class="mb-4 text-h3 text-ink-primary">各学科错题分布</h3>
        <div class="flex h-48 items-end gap-6 px-2">
          <div
            v-for="d in subjectDist"
            :key="d.label"
            class="flex flex-1 flex-col items-center gap-2"
          >
            <span class="tabular text-caption text-ink-secondary">{{ d.count }}</span>
            <div
              class="w-full rounded-t-btn transition-all"
              :style="{
                height: `${(d.count / maxCount) * 140}px`,
                background: TAG_COLORS[d.tag]
              }"
            ></div>
            <span class="text-caption text-ink-tertiary">{{ d.label }}</span>
          </div>
        </div>
      </div>

      <!-- 薄弱知识点 -->
      <div class="rounded-card border border-line bg-card p-5">
        <h3 class="mb-4 text-h3 text-ink-primary">薄弱知识点</h3>
        <div class="space-y-3">
          <div v-for="w in weakPoints" :key="w.name">
            <div class="mb-1 flex items-center justify-between">
              <span class="text-body text-ink-primary">{{ w.name }}</span>
              <span class="tabular text-caption text-error">{{ w.rate }}%</span>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-line">
              <div
                class="h-full rounded-full bg-error"
                :style="{ width: w.rate + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 复习趋势 -->
    <div class="mt-4 rounded-card border border-line bg-card p-5">
      <h3 class="mb-4 text-h3 text-ink-primary">近 7 天复习趋势</h3>
      <svg viewBox="0 0 100 44" class="h-40 w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#007AFF" stop-opacity="0.16" />
            <stop offset="100%" stop-color="#007AFF" stop-opacity="0" />
          </linearGradient>
        </defs>
        <polyline
          :points="points"
          fill="none"
          stroke="#007AFF"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <polygon :points="`0,44 ${points} 100,44`" fill="url(#area)" />
        <circle
          v-for="(v, i) in trend"
          :key="i"
          :cx="(i / (trend.length - 1)) * 100"
          :cy="40 - (v / trendMax) * 36"
          r="1.6"
          fill="#007AFF"
        />
      </svg>
    </div>
  </div>
</template>
