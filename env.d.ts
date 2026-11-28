/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API: string
  readonly VITE_ROUTER_MODE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
