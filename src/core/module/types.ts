import type { Component } from 'vue'
import type { RouteLocationRaw, RouteMeta, RouteRecordRaw, Router } from 'vue-router'
import type { Calendar, IconName } from '@/ui'
import type { Locale } from '../i18n/locale'
import type { Theme } from '../settings/types'

export type Messages = Record<string, unknown>
export type LocaleMessages = Partial<Record<Locale, Messages>>

export interface AreaDefinition {
  path: string
  parent?: string
  component?: () => Promise<{ default: Component }>
  meta?: RouteMeta
  flat?: boolean
}

export type NavPlacement = 'main' | 'admin' | 'account'

interface NavItemBase {
  id: string
  placement: NavPlacement
  /** Shown beside the label, and alone when the sidebar is collapsed. */
  icon: IconName
  /** The section the page belongs to; the page navigation shows it between the product and the page. */
  group?: { label: string; icon: IconName }
  order?: number
  to?: () => RouteLocationRaw | null
  action?: (context: { router: Router }) => void
  visible?: () => boolean
}

/** A caption is a translation key (`label`) or literal text (`text`), never both. */
export type NavText = { label: string; text?: never } | { text: string; label?: never }

export type NavItem = NavItemBase & NavText

export type NavSource = NavItem | (() => NavItem[])

export interface ProductInfo {
  id: string
  defaults: ProductDefaults
}

export interface ModuleContext {
  router: Router
  product: ProductInfo
}

export interface ModuleDefinition {
  id: string
  requires?: readonly string[]
  areas?: Record<string, AreaDefinition>
  areaMeta?: Record<string, RouteMeta>
  routes?: Record<string, RouteRecordRaw[]>
  navigation?: NavSource[]
  locales?: LocaleMessages
  setup?: (context: ModuleContext) => void
}

export interface ProductDefaults {
  locale: Locale
  calendar: Calendar
  theme: Theme
}

export interface ProductDefinition {
  id: string
  name: Record<Locale, string>
  defaults: ProductDefaults
  modules: ModuleDefinition[]
  locales?: LocaleMessages
}
