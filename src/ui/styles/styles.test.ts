import { describe, expect, it } from 'vitest'
import * as sass from 'sass-embedded'
import { resolve } from 'node:path'

const styles = resolve(process.cwd(), 'src/ui/styles')

// Every stylesheet of the design system, the demos and the playground, as raw text.
const sources = import.meta.glob<string>(
  ['/src/ui/**/*.{vue,scss}', '/src/dev/**/*.vue', '/src/products/**/*.scss'],
  { query: '?raw', import: 'default', eager: true },
)

// Only what is inside <style> blocks, without comments.
function css(path: string, text: string): string {
  const body = path.endsWith('.scss')
    ? text
    : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1] ?? '').join('\n')
  return body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
}

const compiled = sass.compileString(`@use 'main';`, { loadPaths: [styles] }).css

describe('design tokens', () => {
  it('uses only tokens that are defined', () => {
    const defined = new Set(compiled.match(/--ui-[a-z0-9-]+(?=\s*:)/g))
    const assigned = new Set<string>()
    const used: [string, string][] = []
    for (const [path, text] of Object.entries(sources)) {
      const code = css(path, text)
      for (const m of code.matchAll(/(--ui-[a-z0-9-]+)\s*:/g)) assigned.add(m[1] ?? '')
      for (const m of code.matchAll(/var\(\s*(--ui-[a-z0-9-]+)/g)) used.push([m[1] ?? '', path])
    }
    // Properties a component sets itself (inline or in another rule) are defined where they are set.
    // Some are set from a template, so those are found in the .vue and .ts sources.
    const setInTemplates = Object.values(
      import.meta.glob<string>('/src/ui/**/*.{vue,ts}', {
        query: '?raw',
        import: 'default',
        eager: true,
      }),
    ).join('\n')
    for (const m of setInTemplates.matchAll(/['"`](--ui-[a-z0-9-]+)/g)) assigned.add(m[1] ?? '')

    const undefinedTokens = used.filter(([name]) => !defined.has(name) && !assigned.has(name))
    expect(undefinedTokens).toEqual([])
  })

  it('never reads the color palette from a component', () => {
    const offenders = Object.entries(sources)
      .filter(([path]) => !path.includes('/styles/tokens/'))
      .filter(([path, text]) =>
        /var\(\s*--ui-color-(neutral|blue|orange|violet)-\d+/.test(css(path, text)),
      )
      .map(([path]) => path)
    expect(offenders).toEqual([])
  })
})

describe('px-to-rem', () => {
  const run = (expr: string) =>
    sass
      .compileString(`@use 'functions' as *; a { b: ${expr} }`, { loadPaths: [styles] })
      .css.match(/b: (.*);/)?.[1] ?? ''

  it('converts px to rem against a 16px root', () => {
    expect(run('px-to-rem(14)')).toBe('0.875rem')
    expect(run('px-to-rem(14px)')).toBe('0.875rem')
    expect(run('px-to-rem(-0.084)')).toBe('-0.00525rem')
  })

  it('leaves zero without a unit', () => {
    expect(run('px-to-rem(0)')).toBe('0')
  })

  it('rejects other units', () => {
    expect(() => run('px-to-rem(1rem)')).toThrow(/px-to-rem/)
  })
})

describe('units', () => {
  // Sizes go through px-to-rem() or a token. What stays in px is a hairline (a border, outline or
  // nudge of 2px or less), a shadow, and the pill radius.
  it('has no hard-coded px sizes in stylesheets', () => {
    const offenders: string[] = []
    for (const [path, text] of Object.entries(sources)) {
      for (const line of css(path, text).split('\n')) {
        if (/shadow|9999px|999px/.test(line)) continue
        for (const m of line.matchAll(/(?<![\w.#-])(-?\d*\.?\d+)px/g)) {
          if (Math.abs(Number(m[1])) > 2) offenders.push(`${path}: ${line.trim()}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })
})
