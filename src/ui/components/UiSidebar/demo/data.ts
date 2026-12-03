import type { IconName } from '../../UiIcon'

// Content of the Figma frames "Sidebar - Doclast", written out as plain demo data.
// The real labels will come from the modules and the product, never from src/ui.

export const MODES = ['free', 'lite', 'pro', 'business', 'administrator'] as const
export type Mode = (typeof MODES)[number]

export const PRODUCT_ITEMS: {
  id: string
  label: string
  icon: IconName
  from: Mode
}[] = [
  { id: 'documents', label: 'Documents', icon: 'files', from: 'free' },
  { id: 'forms', label: 'Forms', icon: 'clipboard-text', from: 'pro' },
  { id: 'templates', label: 'Templates', icon: 'stack', from: 'free' },
  { id: 'automation', label: 'Automation', icon: 'queue', from: 'lite' },
  { id: 'workflows', label: 'Workflows', icon: 'shuffle', from: 'business' },
  { id: 'insights', label: 'Insights', icon: 'chart-line-up', from: 'pro' },
  { id: 'settings', label: 'Settings', icon: 'sliders-horizontal', from: 'free' },
]

// Figma draws some item icons in the darker `strong` color and others in `sub`, per state.
export const STRONG_ICONS: Record<Mode, string[]> = {
  free: ['documents'],
  lite: ['documents', 'templates'],
  pro: ['documents', 'templates'],
  business: ['documents', 'templates', 'insights', 'automation'],
  administrator: ['insights', 'workflows'],
}

export const RECORDS: Record<Mode, { label: string; icon: IconName }[]> = {
  free: [
    { label: 'People', icon: 'address-book-tabs' },
    { label: 'Company', icon: 'building-office' },
  ],
  lite: [
    { label: 'People', icon: 'address-book-tabs' },
    { label: 'Company', icon: 'building-office' },
    { label: 'Product', icon: 'package' },
    { label: 'Service', icon: 'briefcase' },
  ],
  pro: [
    { label: 'People', icon: 'address-book-tabs' },
    { label: 'Company', icon: 'building-office' },
    { label: 'Product', icon: 'package' },
    { label: 'Service', icon: 'briefcase' },
    { label: 'Government List', icon: 'list-bullets' },
  ],
  business: [
    { label: 'People', icon: 'address-book-tabs' },
    { label: 'Company', icon: 'building-office' },
    { label: 'Product', icon: 'package' },
    { label: 'Service', icon: 'briefcase' },
    { label: 'Government List', icon: 'list-bullets' },
  ],
  administrator: [
    { label: 'People', icon: 'address-book-tabs' },
    { label: 'Company', icon: 'building-office' },
    { label: 'Product', icon: 'package' },
    { label: 'Service', icon: 'briefcase' },
    { label: 'Government List', icon: 'list-bullets' },
  ],
}

export const ADMIN_SECTIONS = [
  { value: 'accounts', label: 'Accounts' },
  { value: 'product', label: 'Product' },
  { value: 'system', label: 'System' },
] as const
export type AdminSection = (typeof ADMIN_SECTIONS)[number]['value']

export const ADMIN_PANELS: Record<
  AdminSection,
  {
    title: string
    description: string
    items: { label: string; icon: IconName }[]
  }
> = {
  accounts: {
    title: 'Accounts Management',
    description: 'Manage users, Billings workspaces, and subscriptions.',
    items: [
      { label: 'Users', icon: 'user-square' },
      { label: 'Workspaces', icon: 'building-office' },
      { label: 'Plans', icon: 'squares-four' },
      { label: 'Subscriptions', icon: 'repeat' },
      { label: 'Billing', icon: 'credit-card' },
      { label: 'Support', icon: 'headphones' },
    ],
  },
  product: {
    title: 'Product Management',
    description: 'Manage product features, resources, and shared content.',
    items: [
      { label: 'Forms', icon: 'clipboard' },
      { label: 'Templates', icon: 'stack' },
      { label: 'Records', icon: 'database' },
      { label: 'Insights', icon: 'chart-line' },
      { label: 'Automation', icon: 'queue' },
      { label: 'Workflows', icon: 'shuffle' },
      { label: 'Features', icon: 'toggle-left' },
    ],
  },
  system: {
    title: 'System Management',
    description: 'Manage system-wide settings, security, and services.',
    items: [
      { label: 'General', icon: 'gear' },
      { label: 'Access Control', icon: 'shield-check' },
      { label: 'Localization', icon: 'translate' },
      { label: 'Communications', icon: 'envelope-simple' },
      { label: 'Integrations', icon: 'puzzle-piece' },
      { label: 'System Health', icon: 'pulse' },
      { label: 'Audit Logs', icon: 'scroll' },
    ],
  },
}
