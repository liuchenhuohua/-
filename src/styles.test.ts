import { describe, expect, it } from 'vitest'

declare const process: {
  getBuiltinModule(name: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string }
}

function luminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)!.map((value) => Number.parseInt(value, 16) / 255)
  const [red, green, blue] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(foreground: string, background: string) {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe('critical control colors', () => {
  it('keeps primary button text at WCAG AA contrast', () => {
    const css = process.getBuiltinModule('node:fs').readFileSync('src/styles.css', 'utf8')
    const coral = css.match(/--coral:\s*(#[a-f\d]{6})/i)?.[1]
    expect(coral).toBeDefined()
    expect(contrast('#ffffff', coral!)).toBeGreaterThanOrEqual(4.5)
  })
})
