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

/**
 * Where a main item sits in the sidebar, top to bottom: the entry points (Start Here, Notifications),
 * the product's pages, the pinned row, and the lists (a section of records, binders, ...).
 */
export type NavSection = 'primary' | 'product' | 'pinned' | 'lists'

export type NavBadgeTone = 'neutral' | 'info' | 'faded' | 'limited'

/** A small label beside an item: a count, "New", "Limited". Its caption is `text` or a `label`. */
export type NavBadge = NavText & {
  tone?: NavBadgeTone
  shape?: 'rounded' | 'pill'
  icon?: IconName
  /** Sits right after the item's label. Otherwise it is pushed to the end of the row. */
  inline?: boolean
}

interface NavItemBase {
  id: string
  placement: NavPlacement
  /** Shown beside the label, and alone when the sidebar is collapsed. */
  icon: IconName
  /** The section the page belongs to; the page navigation shows it between the product and the page. */
  group?: { label: string; icon: IconName }
  order?: number
  /** Defaults to `product`. Only items placed in `main` have a section. */
  section?: NavSection
  /** The brand color, for the entry point the product wants noticed. */
  tone?: 'brand'
  /** A row that only opens the sidebar (it has no page of its own), drawn with a caret. */
  list?: boolean
  /** A dot beside the row, for something new in it. */
  dot?: () => boolean
  /** Evaluated on every render, so a count follows its data. `null` shows none. */
  badge?: () => NavBadge | null
  to?: () => RouteLocationRaw | null
  action?: (context: { router: Router }) => void
  visible?: () => boolean
}

/** A caption is a translation key (`label`) or literal text (`text`), never both. */
export type NavText = { label: string; text?: never } | { text: string; label?: never }

export type NavItem = NavItemBase & NavText

export type NavSource = NavItem | (() => NavItem[])

/** What the shell shows about the session. A caption that is a `role` is a translation key. */
export interface Identity {
  user?: { name: string; avatar?: string; role?: string }
  workspace?: { name: string; logo?: string }
}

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
  /** Who is signed in and in which workspace, for the shell's profile and page navigation. */
  identity?: () => Identity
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
