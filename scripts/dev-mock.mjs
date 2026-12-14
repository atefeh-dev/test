import { createServer } from 'vite'

// `npm run dev` with the API mocked (see src/dev/mock): no backend and no .env file are needed.
process.env.VITE_MOCK = 'true'

// Ali Hariri's account type, picked by `?plan=` in the address (src/dev/mock/account.ts).
const PLANS = ['free', 'lite', 'pro', 'business', 'administrator']

const server = await createServer({ mode: 'doclast' })

await server.listen()
server.printUrls()

const [local] = server.resolvedUrls?.local ?? []

if (local) {
  console.log('\n  Start Here, as each account type (administrator is the default):\n')
  for (const plan of PLANS) {
    console.log(`  ➜  ${plan.padEnd(14)} ${local}?plan=${plan}#/workspace/adobe/start`)
  }
  console.log()
}

server.bindCLIShortcuts({ print: true })
