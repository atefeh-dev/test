import { readdirSync } from 'node:fs'
import { build } from 'vite'

const products = readdirSync('src/products', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

for (const mode of products) {
  console.log(`\nBuilding product: ${mode}`)
  await build({ mode })
}
