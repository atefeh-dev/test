const env = import.meta.env

export const config = {
  apiUrl: env.VITE_API,
  routerMode: env.VITE_ROUTER_MODE === 'history' ? 'history' : 'hash',
} as const
