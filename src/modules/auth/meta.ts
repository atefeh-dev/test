declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresMaster?: boolean
    guestOnly?: boolean
  }
}

export {}
