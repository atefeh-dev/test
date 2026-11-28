import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router'
import { config } from '@/core/config/env'

export const createAppRouter = (routes: RouteRecordRaw[]) =>
  createRouter({
    history:
      config.routerMode === 'history'
        ? createWebHistory(import.meta.env.BASE_URL)
        : createWebHashHistory(import.meta.env.BASE_URL),
    routes,
  })
