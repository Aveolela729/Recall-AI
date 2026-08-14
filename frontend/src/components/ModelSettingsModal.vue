<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import RecModal from './RecModal.vue'
import RecButton from './RecButton.vue'
import RecIcon from './RecIcon.vue'
import {
  PROVIDERS,
  modelConfig,
  providerPreset,
  saveModelConfig,
  type ModelConfig
} from '@/stores/model'
import { testModelConnection, updateModelSettings } from '@/api'

const modelValue = defineModel<boolean>({ default: false })

const form = reactive<ModelConfig>({ ...modelConfig.value })
const showKey = ref(false)
const testing = ref(false)
const testResult = ref<{ ok: boolean; msg: string } | null>(null)

watch(modelValue, (v) => {
  if (v) {
    Object.assign(form, modelConfig.value)
    testResult.value = null
    showKey.value = false
  }
})

function onProviderChange() {
  const preset = providerPreset(form.provider)
  if (preset && preset.id !== 'custom') {
    form.baseUrl = preset.baseUrl
    form.model = preset.model
  }
}

async function test() {
  if (!form.apiKey.trim()) {
    testResult.value = { ok: false, msg: '请先填写 API Key' }
    return
  }
  testing.value = true
  testResult.value = null
  try {
    const r = await testModelConnection({
      provider: form.provider,
      apiKey: form.apiKey,
      baseUrl: form.baseUrl,
      model: form.model
    })
    testResult.value = { ok: r.ok, msg: r.message }
  } catch {
    testResult.value = { ok: false, msg: '后端未启动，无法在线测试；可先保存到本地' }
  } finally {
    testing.value = false
  }
}

async function save() {
  saveModelConfig({ ...form })
  try {
    await updateModelSettings({
      provider: form.provider,
      apiKey: form.apiKey,
      baseUrl: form.baseUrl,
      model: form.model
    })
  } catch {
    /* 后端未启动时仅本地保存 */
  }
  modelValue.value = false
}
</script>

<template>
  <RecModal v-model="modelValue" title="模型接入" :width="'480px'">
    <div class="space-y-4">
      <p class="text-caption text-ink-tertiary">
        接入 OpenAI 兼容的大模型，AI 解析与答疑将使用你配置的模型。
      </p>

      <!-- 提供商 -->
      <div>
        <label class="mb-1.5 block text-caption font-medium text-ink-secondary">模型提供商</label>
        <select
          v-model="form.provider"
          class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none focus:border-primary"
          @change="onProviderChange"
        >
          <option v-for="p in PROVIDERS" :key="p.id" :value="p.id">{{ p.label }}</option>
        </select>
      </div>

      <!-- API Key -->
      <div>
        <label class="mb-1.5 block text-caption font-medium text-ink-secondary">API Key</label>
        <div
          class="flex h-9 items-center gap-2 rounded-btn border border-line bg-card px-3 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/10"
        >
          <RecIcon name="key" :size="16" class="shrink-0 text-ink-tertiary" />
          <input
            v-model="form.apiKey"
            :type="showKey ? 'text' : 'password'"
            class="h-full w-full bg-transparent text-body text-ink-primary outline-none placeholder:text-ink-tertiary"
            placeholder="sk-..."
          />
          <button
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded text-ink-tertiary transition-colors hover:text-ink-primary"
            type="button"
            @click="showKey = !showKey"
          >
            <RecIcon :name="showKey ? 'eyeOff' : 'eye'" :size="16" />
          </button>
        </div>
      </div>

      <!-- Base URL -->
      <div>
        <label class="mb-1.5 block text-caption font-medium text-ink-secondary">
          Base URL（接口地址）
        </label>
        <input
          v-model="form.baseUrl"
          class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
          placeholder="https://api.deepseek.com"
        />
      </div>

      <!-- 模型名称 -->
      <div>
        <label class="mb-1.5 block text-caption font-medium text-ink-secondary">模型名称</label>
        <input
          v-model="form.model"
          class="h-9 w-full rounded-btn border border-line bg-card px-3 text-body text-ink-primary outline-none placeholder:text-ink-tertiary focus:border-primary focus:ring-[3px] focus:ring-primary/10"
          placeholder="deepseek-chat"
        />
      </div>

      <!-- 测试 -->
      <div class="flex items-center gap-3">
        <RecButton :disabled="testing" @click="test">
          <RecIcon v-if="testing" name="refresh" :size="15" class="animate-spin" />
          {{ testing ? '测试中…' : '测试连接' }}
        </RecButton>
        <span
          v-if="testResult"
          class="text-caption"
          :class="testResult.ok ? 'text-success' : 'text-error'"
        >
          {{ testResult.msg }}
        </span>
      </div>
    </div>

    <template #footer>
      <RecButton @click="modelValue = false">取消</RecButton>
      <RecButton variant="primary" icon="check" @click="save">保存</RecButton>
    </template>
  </RecModal>
</template>
