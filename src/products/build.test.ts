// @vitest-environment node
import { execFile } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, describe, expect, it } from 'vitest'
import type { ProductDefinition } from '@/core/module'

const run = promisify(execFile)

const manifests = import.meta.glob<{ default: ProductDefinition }>('/src/products/*/product.ts', {
  eager: true,
})

const unique = (values: string[], pattern: RegExp) =>
  [...new Set(values.flatMap((value) => value.match(pattern)?.[1] ?? []))].sort()

const outputs: string[] = []

afterAll(() => Promise.all(outputs.map((dir) => rm(dir, { recursive: true, force: true }))))

describe.each(Object.entries(manifests))(
  'production bundle of %s',
  (path, { default: product }) => {
    it('contains exactly the modules the product declares and nothing else', async () => {
      const outDir = await mkdtemp(join(tmpdir(), `build-${product.id}-`))
      outputs.push(outDir)

      await run(
        process.execPath,
        [
          'node_modules/vite/bin/vite.js',
          'build',
          '--mode',
          product.id,
          '--outDir',
          outDir,
          '--sourcemap',
        ],
        { cwd: process.cwd(), env: { ...process.env, NODE_ENV: 'production' } },
      )

      const assets = await readdir(join(outDir, 'assets'))
      const sources = (
        await Promise.all(
          assets
            .filter((file) => file.endsWith('.map'))
            .map(async (file) => {
              const map = JSON.parse(await readFile(join(outDir, 'assets', file), 'utf8'))
              return map.sources as string[]
            }),
        )
      )
        .flat()
        .map((source) => source.replaceAll('\\', '/'))

      expect(unique(sources, /src\/modules\/([^/]+)\//)).toEqual(
        product.modules.map((module) => module.id).sort(),
      )
      expect(unique(sources, /src\/products\/([^/]+)\//)).toEqual([path.split('/')[3]])
      expect(
        sources.filter((source) => source.includes('src/dev/') || source.includes('.demo.vue')),
      ).toEqual([])
    }, 120_000)
  },
)
