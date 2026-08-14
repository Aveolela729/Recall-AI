import { ref } from 'vue'

export interface ModelConfig {
  provider: string
  apiKey: string
  baseUrl: string
  model: string
}

export interface ProviderPreset {
  id: string
  label: string
  baseUrl: string
  model: string
}

// OpenAI 兼容的模型提供商预设
export const PROVIDERS: ProviderPreset[] = [
  { id: 'deepseek', label: 'DeepSeek', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
  { id: 'openai', label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { id: 'moonshot', label: 'Moonshot（Kimi）', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { id: 'qwen', label: '通义千问', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { id: 'custom', label: '自定义（OpenAI 兼容）', baseUrl: '', model: '' }
]

const DEFAULT_CONFIG: ModelConfig = {
  provider: 'deepseek',
  apiKey: '',
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-chat'
}

const STORAGE_KEY = 'recall_model_config'

function load(): ModelConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_CONFIG }
}

export const modelConfig = ref<ModelConfig>(load())

export function saveModelConfig(cfg: ModelConfig): void {
  modelConfig.value = { ...cfg }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  } catch {
    /* ignore */
  }
}

export function providerLabel(id: string): string {
  return PROVIDERS.find((p) => p.id === id)?.label ?? '自定义'
}

export function providerPreset(id: string): ProviderPreset | undefined {
  return PROVIDERS.find((p) => p.id === id)
}

/** 当前接入模型的显示名，如「DeepSeek · deepseek-chat」 */
export function currentModelLabel(): string {
  return `${providerLabel(modelConfig.value.provider)} · ${modelConfig.value.model || '未设置'}`
}
