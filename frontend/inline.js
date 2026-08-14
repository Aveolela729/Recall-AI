// 将 dist 产物内联为单文件 HTML（可直接双击打开）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(__dirname, 'dist')
const outFile = path.join(__dirname, '..', 'Recall.html')

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

// 内联 CSS
html = html.replace(/<link[^>]*href="([^"]+)"[^>]*>/g, (m, href) => {
  const p = path.join(dist, href.replace(/^\//, ''))
  const css = fs.readFileSync(p, 'utf8')
  return `<style>${css}</style>`
})

// 内联 JS
html = html.replace(/<script[^>]*src="([^"]+)"[^>]*>\s*<\/script>/g, (m, src) => {
  const p = path.join(dist, src.replace(/^\//, ''))
  const js = fs.readFileSync(p, 'utf8')
  return `<script type="module">${js}</script>`
})

fs.writeFileSync(outFile, html)
console.log('已生成单文件:', outFile)
console.log('大小:', (html.length / 1024 / 1024).toFixed(2), 'MB')
