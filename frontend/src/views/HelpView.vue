<script setup lang="ts">
import RecIcon from '@/components/RecIcon.vue'

const faqs = [
  { q: '如何录入错题？', a: '点击首页「录入错题」按钮，可手动粘贴题目，或拍照 / 上传图片，由 AI 自动识别并结构化。' },
  { q: 'AI 解析是怎么生成的？', a: '错题保存后，系统调用大模型对题干进行考点定位、解题思路和易错点分析，生成结构化解析。' },
  { q: '如何开始一次复习？', a: '在错题集选择分类后，点击「开始复习」，系统会按遗忘曲线为你生成当次复习计划。' },
  { q: '错题可以导出吗？', a: '可以。在操作栏点击「导出」，可将当前筛选结果导出为可打印的错题清单（PDF）。' }
]

const guides = [
  { step: '1', title: '录入错题', desc: '拍照 / 粘贴题目，AI 自动识别题干、学科与知识点' },
  { step: '2', title: 'AI 解析', desc: '生成解题思路、考点与易错点，一键收藏进错题本' },
  { step: '3', title: '分类整理', desc: '按学科、知识点、来源自动归类，支持自定义错题本' },
  { step: '4', title: '智能复习', desc: '按遗忘曲线推送复习，随时向 AI 提问答疑' }
]
</script>

<template>
  <div class="h-full overflow-y-auto p-4 lg:p-6">
    <div class="mx-auto max-w-4xl">
      <h1 class="mb-1 text-h1 text-ink-primary">帮助中心</h1>
      <p class="mb-6 text-body text-ink-secondary">快速上手 Recall，用好 AI 把每道错题都吃透。</p>

      <!-- 使用步骤 -->
      <section class="mb-6 rounded-card border border-line bg-card p-5">
        <h2 class="mb-4 text-h2 text-ink-primary">快速上手</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="g in guides" :key="g.step" class="flex flex-col gap-2">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-bg text-body font-semibold text-primary"
            >
              {{ g.step }}
            </span>
            <h3 class="text-h3 text-ink-primary">{{ g.title }}</h3>
            <p class="text-caption text-ink-secondary">{{ g.desc }}</p>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="rounded-card border border-line bg-card p-5">
        <h2 class="mb-4 text-h2 text-ink-primary">常见问题</h2>
        <div class="divide-y divide-line">
          <div v-for="f in faqs" :key="f.q" class="flex gap-3 py-4">
            <RecIcon name="help" :size="18" class="mt-0.5 shrink-0 text-primary" />
            <div>
              <h3 class="mb-1 text-h3 text-ink-primary">{{ f.q }}</h3>
              <p class="text-body text-ink-secondary">{{ f.a }}</p>
            </div>
          </div>
        </div>
      </section>

      <p class="mt-6 text-center text-caption text-ink-tertiary">
        Recall v0.1.0 · AI 智能错题本 · 有问题可随时在 AI 答疑页向助手提问
      </p>
    </div>
  </div>
</template>
