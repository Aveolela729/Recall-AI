import katex from 'katex'

/**
 * 把包含 LaTeX 的纯文本渲染为安全 HTML：
 * - 块级公式 \[...\] / $$...$$ 居中独占一行
 * - 行内公式 \(...\) / $...$ 嵌入文字流
 * - markdown 加粗 **...** 包裹的公式（启发式：含数学特征）
 * - Unicode 希腊字母 / 常见数学符号自动转 LaTeX 命令（兼容未转义的模型输出）
 * - 公式以外的内容做 HTML 转义，防止 XSS
 */

// Unicode 数学符号 → LaTeX 命令映射
const MATH_MAP: Record<string, string> = {
  α: '\\alpha ',
  β: '\\beta ',
  γ: '\\gamma ',
  δ: '\\delta ',
  ε: '\\varepsilon ',
  ζ: '\\zeta ',
  η: '\\eta ',
  θ: '\\theta ',
  ι: '\\iota ',
  κ: '\\kappa ',
  λ: '\\lambda ',
  μ: '\\mu ',
  ν: '\\nu ',
  ξ: '\\xi ',
  π: '\\pi ',
  ρ: '\\rho ',
  ς: '\\varsigma ',
  σ: '\\sigma ',
  τ: '\\tau ',
  υ: '\\upsilon ',
  φ: '\\varphi ',
  χ: '\\chi ',
  ψ: '\\psi ',
  ω: '\\omega ',
  '∞': '\\infty ',
  '≤': '\\le ',
  '≥': '\\ge ',
  '≠': '\\ne ',
  '≈': '\\approx ',
  '×': '\\times ',
  '÷': '\\div ',
  '±': '\\pm ',
  '√': '\\sqrt ',
  '∂': '\\partial ',
  '∫': '\\int ',
  '∑': '\\sum ',
  '∏': '\\prod ',
  '→': '\\to ',
  '∈': '\\in '
}

const MATH_RE = new RegExp('[' + Object.keys(MATH_MAP).join('') + ']', 'g')

function normalizeMath(s: string): string {
  return s.replace(MATH_RE, (ch) => MATH_MAP[ch] ?? ch)
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
  )
}

export function renderLatex(text: string): string {
  const blocks: string[] = []
  let t = text

  // 块级 \[...\]（DeepSeek 习惯写法）
  t = t.replace(/\\\[([\s\S]*?)\\\]/g, (_, formula: string) => {
    blocks.push(katex.renderToString(normalizeMath(formula), { displayMode: true, throwOnError: false }))
    return `\u0001${blocks.length - 1}\u0001`
  })

  // 行内 \(...\)
  t = t.replace(/\\\(([\s\S]*?)\\\)/g, (_, formula: string) => {
    blocks.push(katex.renderToString(normalizeMath(formula), { displayMode: false, throwOnError: false }))
    return `\u0001${blocks.length - 1}\u0001`
  })

  // 块级 $$...$$（markdown 风格）
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (_, formula: string) => {
    blocks.push(katex.renderToString(normalizeMath(formula), { displayMode: true, throwOnError: false }))
    return `\u0001${blocks.length - 1}\u0001`
  })

  // 行内 $...$（markdown 风格，避免匹配 $$）
  t = t.replace(/(^|[^$])\$([^$\n]+?)\$/g, (_, prefix: string, formula: string) => {
    blocks.push(katex.renderToString(normalizeMath(formula), { displayMode: false, throwOnError: false }))
    return `${prefix}\u0001${blocks.length - 1}\u0001`
  })

  // markdown 加粗包裹的公式（启发式：含 = / ^ / _ / LaTeX 命令 / 希腊字母 → 视为公式）
  t = t.replace(/\*\*([^*\n]{1,300})\*\*/g, (match, content: string) => {
    const trimmed = content.trim()
    const isMath = /[=^_]/.test(trimmed) || /\\[a-zA-Z]+/.test(trimmed) || MATH_RE.test(trimmed)
    if (isMath) {
      blocks.push(
        katex.renderToString(normalizeMath(trimmed), { displayMode: false, throwOnError: false })
      )
      return `\u0001${blocks.length - 1}\u0001`
    }
    return match
  })

  // 公式以外的内容做 HTML 转义
  let html = escapeHtml(t)

  // 把占位符还原为渲染好的公式 HTML
  html = html.replace(/\u0001(\d+)\u0001/g, (_, idx: string) => blocks[parseInt(idx, 10)])

  // 保留换行
  html = html.replace(/\n/g, '<br>')

  return html
}