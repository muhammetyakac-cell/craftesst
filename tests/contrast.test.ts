import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// --- WCAG 2.2 AA Relative Luminance & Contrast ---

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const v = h.length === 3
    ? h.split('').map(c => c + c).join('')
    : h
  return [
    parseInt(v.slice(0, 2), 16),
    parseInt(v.slice(2, 4), 16),
    parseInt(v.slice(4, 6), 16),
  ]
}

function channelLin(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * channelLin(r) + 0.7152 * channelLin(g) + 0.0722 * channelLin(b)
}

function contrastRatio(fg: string, bg: string): number {
  const L1 = relativeLuminance(fg)
  const L2 = relativeLuminance(bg)
  const lighter = Math.max(L1, L2)
  const darker = Math.min(L1, L2)
  return (lighter + 0.05) / (darker + 0.05)
}

// --- globals.css Token Extraction ---

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const cssPath = resolve(__dirname, '../src/app/globals.css')
const css = readFileSync(cssPath, 'utf-8')

function extractTokens(block: string): Record<string, string> {
  const re = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})/g
  const out: Record<string, string> = {}
  let m: RegExpExecArray | null
  while ((m = re.exec(block)) !== null) {
    out[m[1]] = m[2]
  }
  return out
}

const lightBlock = css.match(/:root\s*{([\s\S]*?)}/)?.[1] ?? ''
const darkBlock = css.match(/\.dark\s*{([\s\S]*?)}/)?.[1] ?? ''

const lightTokens = extractTokens(lightBlock)
const darkTokens = extractTokens(darkBlock)

const COLOR_PAIRS: Array<{ name: string; fg: string; bg: string; required: 3 | 4.5 | 7 }> = [
  { name: 'foreground on background', fg: 'foreground', bg: 'background', required: 4.5 },
  { name: 'card-foreground on card', fg: 'card-foreground', bg: 'card', required: 4.5 },
  { name: 'popover-foreground on popover', fg: 'popover-foreground', bg: 'popover', required: 4.5 },
  { name: 'foreground on card', fg: 'foreground', bg: 'card', required: 4.5 },
  { name: 'foreground on popover', fg: 'foreground', bg: 'popover', required: 4.5 },
  { name: 'primary-foreground on primary', fg: 'primary-foreground', bg: 'primary', required: 4.5 },
  { name: 'accent-foreground on accent', fg: 'accent-foreground', bg: 'accent', required: 4.5 },
  { name: 'secondary-foreground on secondary', fg: 'secondary-foreground', bg: 'secondary', required: 4.5 },
  { name: 'muted-foreground on muted', fg: 'muted-foreground', bg: 'muted', required: 4.5 },
  { name: 'muted-foreground on background', fg: 'muted-foreground', bg: 'background', required: 4.5 },
  { name: 'primary on background', fg: 'primary', bg: 'background', required: 4.5 },
  { name: 'accent on background', fg: 'accent', bg: 'background', required: 4.5 },
  { name: 'destructive on background', fg: 'destructive', bg: 'background', required: 4.5 },
]

describe('Design Tokens - WCAG 2.2 AA Contrast (Light Mode)', () => {
  for (const { name, fg, bg, required } of COLOR_PAIRS) {
    it(`${name} (>= ${required}:1)`, () => {
      const fgHex = lightTokens[fg]
      const bgHex = lightTokens[bg]
      expect(fgHex, `${fg} token missing`).toBeDefined()
      expect(bgHex, `${bg} token missing`).toBeDefined()
      const ratio = contrastRatio(fgHex!, bgHex!)
      expect(ratio, `${name}: ${fgHex} on ${bgHex} = ${ratio.toFixed(2)}:1 (required ${required}:1)`).toBeGreaterThanOrEqual(required)
    })
  }
})

describe('Design Tokens - WCAG 2.2 AA Contrast (Dark Mode)', () => {
  for (const { name, fg, bg, required } of COLOR_PAIRS) {
    it(`${name} (>= ${required}:1)`, () => {
      const fgHex = darkTokens[fg] ?? lightTokens[fg]
      const bgHex = darkTokens[bg] ?? lightTokens[bg]
      expect(fgHex, `${fg} token missing in dark`).toBeDefined()
      expect(bgHex, `${bg} token missing in dark`).toBeDefined()
      const ratio = contrastRatio(fgHex!, bgHex!)
      expect(ratio, `[dark] ${name}: ${fgHex} on ${bgHex} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(required)
    })
  }
})

describe('Category Card Colors (page.tsx) - AA Normal Text', () => {
  const CATEGORY_COLORS: Array<{ name: string; bg: string; fg: string }> = [
    { name: 'electrician (amber-100/900)', bg: '#fef3c7', fg: '#78350f' }, // manually updated hex colors for the fixed electrician tag
    { name: 'plumber (blue-100/700)', bg: '#dbeafe', fg: '#1d4ed8' },
    { name: 'painter (pink-100/700)', bg: '#fce7f3', fg: '#be185d' },
    { name: 'carpenter (orange-100/700)', bg: '#ffedd5', fg: '#c2410c' },
    { name: 'locksmith (emerald-100/700)', bg: '#d1fae5', fg: '#047857' },
    { name: 'hvac (red-100/700)', bg: '#fee2e2', fg: '#b91c1c' },
    { name: 'cleaning (cyan-100/700)', bg: '#cffafe', fg: '#0e7490' },
    { name: 'renovation (violet-100/700)', bg: '#ede9fe', fg: '#6d28d9' },
  ]
  for (const { name, bg, fg } of CATEGORY_COLORS) {
    it(`${name} >= 4.5:1 (normal text)`, () => {
      const ratio = contrastRatio(fg, bg)
      expect(ratio, `${name} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5)
    })
  }
})

describe('Hardcoded Text Color Audit', () => {
  const FORBIDDEN_CLASSES = [
    'text-gray-400',
    'text-gray-300',
    'text-gray-200',
    'text-slate-400',
  ]
  const SCAN_PATHS = [
    resolve(__dirname, '../src/app'),
    resolve(__dirname, '../src/components'),
  ]

  function getFiles(dir: string, filesList: string[] = []): string[] {
    const fs = require('fs')
    const path = require('path')
    if (!fs.existsSync(dir)) return filesList;
    const files = fs.readdirSync(dir)
    for (const file of files) {
      const fullPath = path.join(dir, file)
      if (fs.statSync(fullPath).isDirectory()) {
        getFiles(fullPath, filesList)
      } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
        filesList.push(fullPath)
      }
    }
    return filesList
  }

  const allFiles = SCAN_PATHS.flatMap(p => getFiles(p))

  for (const cls of FORBIDDEN_CLASSES) {
    it(`does NOT use '${cls}' in production code (low contrast)`, () => {
      const fs = require('fs')
      const violations: string[] = []
      
      for (const file of allFiles) {
        const content = fs.readFileSync(file, 'utf-8')
        if (content.includes(cls)) {
          const lines = content.split('\n')
          lines.forEach((line: string, idx: number) => {
            if (line.includes(cls)) {
              violations.push(`${file}:${idx + 1}`)
            }
          })
        }
      }
      
      expect(violations, `Found forbidden class '${cls}' in:\n${violations.join('\n')}`).toEqual([])
    })
  }
})
