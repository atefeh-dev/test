/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API: string
  readonly VITE_ROUTER_MODE?: string
  /** Set by `npm run dev:mock`: the app answers its own requests, with no backend. */
  readonly VITE_MOCK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
