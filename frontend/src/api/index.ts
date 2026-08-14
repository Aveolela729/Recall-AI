import { http } from './http'
import type { Question, Conversation, SubjectKey } from '@/types'

// 错题接口
export function fetchQuestions(params?: { subject?: SubjectKey | 'all'; keyword?: string }) {
  const qs = new URLSearchParams()
  if (params?.subject && params.subject !== 'all') qs.set('subject', params.subject)
  if (params?.keyword) qs.set('keyword', params.keyword)
  const query = qs.toString() ? `?${qs.toString()}` : ''
  return http.get<Question[]>(`/questions${query}`)
}

export function createQuestion(payload: Partial<Question>) {
  return http.post<Question>('/questions', payload)
}

export function deleteQuestion(id: string) {
  return http.del<{ id: string }>(`/questions/${id}`)
}

export function reviewQuestion(id: string) {
  return http.post<Question>(`/questions/${id}/review`)
}

// AI 答疑接口
export function chat(messages: { role: string; content: string }[]) {
  return http.post<{ reply: string }>('/chat', { messages })
}

export function fetchConversations() {
  return http.get<Conversation[]>('/conversations')
}

// 导出接口
export function exportQuestions(ids: string[]) {
  return http.post<{ url: string }>('/export', { ids })
}

// ---- 模型接入 ----
export interface ModelSettingsPayload {
  provider: string
  apiKey?: string
  baseUrl: string
  model: string
}

export function fetchModelSettings() {
  return http.get<{
    provider: string
    apiKey: string
    hasKey: boolean
    baseUrl: string
    model: string
  }>('/settings/model')
}

export function updateModelSettings(payload: ModelSettingsPayload) {
  return http.put('/settings/model', payload)
}

export async function testModelConnection(payload: {
  provider: string
  apiKey: string
  baseUrl: string
  model: string
}): Promise<{ ok: boolean; message: string }> {
  // 优先走后端代理（服务端请求 AI，无 CORS 限制）
  try {
    return await http.post<{ ok: boolean; message: string }>('/settings/model/test', payload)
  } catch {
    // 后端未启动，降级为前端直连（可能受目标服务 CORS 限制）
    return directTest(payload)
  }
}

async function directTest(payload: {
  provider: string
  apiKey: string
  baseUrl: string
  model: string
}): Promise<{ ok: boolean; message: string }> {
  if (!payload.apiKey.trim()) {
    return { ok: false, message: '请先填写 API Key' }
  }
  const base = payload.baseUrl.replace(/\/+$/, '')
  const url = `${base}/chat/completions`
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${payload.apiKey}`
      },
      body: JSON.stringify({
        model: payload.model,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 8
      })
    })
    if (!resp.ok) {
      const body = await resp.text().catch(() => '')
      return {
        ok: false,
        message: `连接失败：HTTP ${resp.status}（${body.slice(0, 200) || '无响应体'}）`
      }
    }
    const data = await resp.json().catch(() => null)
    const text = data?.choices?.[0]?.message?.content ?? ''
    return { ok: true, message: `连接成功：${text.slice(0, 40) || '模型已响应'}` }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (/Failed to fetch|NetworkError|CORS/i.test(msg)) {
      return {
        ok: false,
        message: `连接失败：浏览器跨域（CORS）。请启动后端走代理，或更换支持浏览器直连的服务`
      }
    }
    return { ok: false, message: `连接失败：${msg}` }
  }
}
