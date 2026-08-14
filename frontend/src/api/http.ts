// 轻量 HTTP 封装（原生 fetch，无第三方依赖）
// 自动在边界做 camelCase ↔ snake_case 转换，保持前端 TS 习惯与后端 Python 习惯互通。

// dev 走 vite 代理 /api；构建产物（单文件/部署）直连后端绝对地址
const BASE = import.meta.env.DEV ? '/api' : 'http://127.0.0.1:8000/api'

export interface ApiResult<T> {
  data: T
  message?: string
}

function snakeCase(str: string): string {
  return str.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase())
}

function camelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => (c as string).toUpperCase())
}

function camelToSnake(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(camelToSnake)
  if (obj && typeof obj === 'object' && obj.constructor === Object) {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([k, v]) => [
        snakeCase(k),
        camelToSnake(v)
      ])
    )
  }
  return obj
}

function snakeToCamel(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(snakeToCamel)
  if (obj && typeof obj === 'object' && obj.constructor === Object) {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([k, v]) => [
        camelCase(k),
        snakeToCamel(v)
      ])
    )
  }
  return obj
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const opts: RequestInit = { headers: { 'Content-Type': 'application/json' }, ...options }
  if (opts.body && typeof opts.body === 'string') {
    try {
      opts.body = JSON.stringify(camelToSnake(JSON.parse(opts.body)))
    } catch {
      /* 非 JSON 字符串（如上传流）原样透传 */
    }
  }
  const res = await fetch(`${BASE}${path}`, opts)
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`请求失败 ${res.status}: ${body}`)
  }
  const data = await res.json()
  return snakeToCamel(data) as T
}

export const http = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(data) }),
  put: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(data) }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' })
}