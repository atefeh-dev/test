import vue from '@vitejs/plugin-vue'
import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const DEFAULT_PRODUCT = 'doclast'
const VITE_MODES = ['development', 'production', 'test']

const src = (path = '') => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

const products = readdirSync(src('products'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

export default defineConfig(({ mode }) => {
  if (!products.includes(mode) && !VITE_MODES.includes(mode)) {
    throw new Error(`Unknown product "${mode}". Available products: ${products.join(', ')}`)
  }

  const product = products.includes(mode) ? mode : DEFAULT_PRODUCT

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@product': src(`products/${product}`),
        '@': src(),
      },
    },
    publicDir: src(`products/${product}/public`),
    build: { outDir: `dist/${product}`, emptyOutDir: true },
  }
})
