import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const documents = [
  'README.md',
  'src/ui/README.md',
  ...readdirSync(join(root, 'docs')).map((file) => `docs/${file}`),
]

const text = (file: string) => readFileSync(join(root, file), 'utf8')
const folders = (path: string) =>
  readdirSync(join(root, path), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)

const PATH = /`((?:src|docs|scripts)\/[^`\s*<>{}…]+)`/g

describe('documentation', () => {
  it.each(documents)('%s only mentions files and folders that exist', (file) => {
    const missing = [...text(file).matchAll(PATH)]
      .map((match) => match[1]!.replace(/[:,.]+$/, ''))
      .filter((path) => !existsSync(join(root, path)))

    expect(missing).toEqual([])
  })

  it('lists every module in the module inventory', () => {
    const inventory = text('docs/modules.md')
    const unlisted = folders('src/modules').filter(
      (id) => !new RegExp(String.raw`^\|\s*\`${id}\`\s*\|`, 'm').test(inventory),
    )

    expect(unlisted).toEqual([])
  })

  it('mentions every product folder', () => {
    const products = text('docs/products.md').toLowerCase()

    expect(folders('src/products').filter((id) => !products.includes(id))).toEqual([])
  })
})
