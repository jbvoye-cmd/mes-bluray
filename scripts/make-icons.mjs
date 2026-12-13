// Génère les icônes PNG de la PWA à partir de scripts/icon.svg (node scripts/make-icons.mjs)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'node:fs'
const svg = readFileSync(new URL('./icon.svg', import.meta.url), 'utf8')
const out = new URL('../public/icons/', import.meta.url).pathname
const browser = await chromium.launch()
const page = await browser.newPage()
async function shot(size, file, pad = 0) {
  await page.setViewportSize({ width: size, height: size })
  const inner = size * (1 - pad * 2)
  await page.setContent(`<html><body style="margin:0;background:#08080a;display:grid;place-items:center;width:${size}px;height:${size}px">
    <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`)
  await page.screenshot({ path: out + file })
}
await shot(192, 'icon-192.png')
await shot(512, 'icon-512.png')
await shot(180, 'apple-touch-icon.png')
await shot(512, 'icon-maskable-512.png', 0.1)
await browser.close()
