import { defineModule, type NavItem } from '@/core/module'
import { atLeast, type MockAccountType } from './account'

// Stand-ins for the sidebar entries the design has but no module builds yet (Notifications,
// Forms, Automation, Pinned, Binders...). They exist only in the mocked app, so the real shell can
// be seen in every state the design shows. Each is gated by the plan the design gives it, and a
// module that builds the feature replaces its entry here.

/** What "Assigned to me" counts, from the design. */
const TASKS = 16

export const PREVIEW_ROUTE = 'dev.preview'

const gate = (from: MockAccountType) => () => atLeast(from)
const administrator = () => atLeast('administrator')

const entry = (
  slug: string,
  text: string,
  icon: NavItem['icon'],
  from: MockAccountType,
  rest: Partial<NavItem>,
): NavItem =>
  ({
    id: `preview.${slug}`,
    text,
    placement: 'main',
    icon,
    visible: gate(from),
    to: () => ({ name: PREVIEW_ROUTE, params: { slug } }),
    ...rest,
  }) as NavItem

const navigation: NavItem[] = [
  entry('assigned', 'Assigned to me', 'tray', 'business', {
    section: 'primary',
    order: 6,
    badge: () => ({ text: String(TASKS), tone: 'faded', shape: 'pill', icon: 'list-bullets' }),
  }),
  entry('notifications', 'Notifications', 'bell', 'lite', { section: 'primary', order: 7 }),
  entry('forms', 'Forms', 'clipboard-text', 'pro', {
    order: 35,
    badge: () => (administrator() ? { text: '6 New', tone: 'info' } : null),
  }),
  entry('automation', 'Automation', 'queue', 'lite', {
    order: 45,
    badge: () => {
      if (administrator()) return { text: '12 New' }
      return atLeast('lite') && !atLeast('pro')
        ? { text: 'Limited', tone: 'limited', shape: 'pill', inline: true }
        : null
    },
  }),
  entry('workflows', 'Workflows', 'shuffle', 'business', { order: 46 }),
  entry('insights', 'Insights', 'chart-line-up', 'pro', { order: 47 }),
  entry('settings', 'Settings', 'sliders-horizontal', 'free', { order: 48 }),
  // Rows that only open the sidebar, with no page of their own.
  entry('pinned', 'Pinned', 'push-pin', 'free', {
    section: 'pinned',
    list: true,
    to: undefined,
    order: 1,
  }),
  entry('binders', 'Binders', 'books', 'free', {
    section: 'lists',
    list: true,
    to: undefined,
    dot: () => true,
    order: 60,
  }),
  entry('financials', 'Financials Documents', 'invoice', 'free', {
    section: 'lists',
    list: true,
    to: undefined,
    order: 70,
  }),
]

// The administration submenu of the design: three sections, each with its pages. Only an
// administrator has it. A section is the `group` of its pages, as a module would give it.
const SECTIONS = {
  accounts: { label: 'nav.accounts', icon: 'user-square' },
  product: { label: 'nav.product', icon: 'package' },
  system: { label: 'nav.system', icon: 'gear' },
} as const

const ADMIN_PAGES: Record<keyof typeof SECTIONS, [text: string, icon: NavItem['icon']][]> = {
  accounts: [
    ['Users', 'user-square'],
    ['Workspaces', 'building-office'],
    ['Plans', 'squares-four'],
    ['Subscriptions', 'repeat'],
    ['Billing', 'credit-card'],
    ['Support', 'headphones'],
  ],
  product: [
    ['Forms', 'clipboard'],
    ['Templates', 'stack'],
    ['Records', 'database'],
    ['Insights', 'chart-line'],
    ['Automation', 'queue'],
    ['Workflows', 'shuffle'],
    ['Features', 'toggle-left'],
  ],
  system: [
    ['General', 'gear'],
    ['Access Control', 'shield-check'],
    ['Localization', 'translate'],
    ['Communications', 'envelope-simple'],
    ['Integrations', 'puzzle-piece'],
    ['System Health', 'pulse'],
    ['Audit Logs', 'scroll'],
  ],
}

const adminNavigation: NavItem[] = (
  Object.keys(ADMIN_PAGES) as (keyof typeof ADMIN_PAGES)[]
).flatMap((section, block) =>
  ADMIN_PAGES[section].map(([text, icon], index) =>
    entry(
      `admin.${section}.${text.toLowerCase().replace(/\s+/g, '-')}`,
      text,
      icon,
      'administrator',
      { placement: 'admin', group: SECTIONS[section], order: 20 + block * 10 + index },
    ),
  ),
)

export const previewModule = defineModule({
  id: 'dev-preview',
  navigation: [...navigation, ...adminNavigation],
  routes: {
    panel: [
      {
        path: '/_dev/preview/:slug',
        name: PREVIEW_ROUTE,
        component: () => import('./PreviewPlaceholder.vue'),
      },
    ],
  },
})
