import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { computed, defineComponent } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createAppI18n } from '@/core/i18n'
import {
  createNavigation,
  defineModule,
  IDENTITY_KEY,
  NAVIGATION_KEY,
  PRODUCT_NAME_KEY,
  type Identity,
  type NavItem,
} from '@/core/module'
import { AppRoute } from '@/core/router/names'
import PanelLayout from './PanelLayout.vue'

// The sidebar and page navigation of the design, driven only by what modules contribute.

const Page = defineComponent({ template: '<p>page</p>' })

const item = (id: string, text: string, rest: Partial<NavItem>): NavItem =>
  ({ id, text, placement: 'main', icon: 'gear', ...rest }) as NavItem

const navigation = createNavigation([
  defineModule({
    id: 'test',
    navigation: [
      item('start', 'Start Here', {
        section: 'primary',
        tone: 'brand',
        order: 1,
        to: () => ({ path: '/start' }),
      }),
      item('assigned', 'Assigned to me', {
        section: 'primary',
        order: 2,
        to: () => ({ path: '/assigned' }),
        badge: () => ({ text: '16', tone: 'faded', shape: 'pill', icon: 'list-bullets' }),
      }),
      item('documents', 'Documents', { order: 3, to: () => ({ path: '/documents' }) }),
      item('automation', 'Automation', {
        order: 4,
        to: () => ({ path: '/automation' }),
        badge: () => ({ text: 'Limited', tone: 'limited', shape: 'pill', inline: true }),
      }),
      item('pinned', 'Pinned', { section: 'pinned', list: true }),
      item('people', 'People', {
        section: 'lists',
        order: 5,
        to: () => ({ path: '/records/people' }),
        group: { label: 'nav.lists', icon: 'database' },
      }),
      item('companies', 'Companies', {
        section: 'lists',
        order: 6,
        to: () => ({ path: '/records/companies' }),
        group: { label: 'nav.lists', icon: 'database' },
      }),
      item('binders', 'Binders', { section: 'lists', list: true, dot: () => true, order: 7 }),
      item('profile', 'Profile', { placement: 'account', to: () => ({ path: '/profile' }) }),
      item('exit', 'Exit', { placement: 'account', icon: 'sign-out', action: () => {} }),
      item('lists', 'Master Lists', { placement: 'admin', to: () => ({ path: '/admin/lists' }) }),
      item('billing', 'Billing', {
        placement: 'admin',
        to: () => ({ path: '/admin/billing' }),
        group: { label: 'nav.accounts', icon: 'user-square' },
      }),
    ],
  }),
])

async function mountAt(path: string, identity: Identity) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: AppRoute.Home, component: Page },
      { path: '/:pathMatch(.*)*', component: Page },
    ],
  })
  await router.push(path)

  const wrapper = mount(PanelLayout, {
    attachTo: document.body,
    global: {
      plugins: [router, createAppI18n('en')],
      provide: {
        [NAVIGATION_KEY as symbol]: navigation,
        [IDENTITY_KEY as symbol]: computed(() => identity),
        [PRODUCT_NAME_KEY as symbol]: { en: 'Doclast', fa: 'داک‌لست' },
      },
    },
  })
  await flushPromises()

  return wrapper
}

const ali: Identity = {
  user: { name: 'Ali Hariri', role: 'auth.account_type.administrator' },
  workspace: { name: 'Adobe', logo: 'data:image/svg+xml,logo' },
}

describe('the sidebar the design shows', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    document.body.innerHTML = ''
  })

  it('puts the entry points first, with the brand color on the one the product wants noticed', async () => {
    const wrapper = await mountAt('/start', ali)
    const primary = wrapper.findAll('.ui-sidebar-section--primary a')

    expect(primary.map((link) => link.text().replace(/\s+/g, ' '))).toEqual([
      'Start Here',
      'Assigned to me 16',
    ])
    expect(primary[0]!.classes()).toContain('ui-sidebar-item--brand')
    expect(primary[0]!.attributes('aria-current')).toBe('page')
  })

  it('shows a count at the end of the row and a limited badge right after the label', async () => {
    const wrapper = await mountAt('/documents', ali)
    const [assigned] = wrapper.findAll('.ui-sidebar-section--primary a').slice(1)
    const automation = wrapper.findAll('a').find((link) => link.text().startsWith('Automation'))!

    expect(assigned!.classes()).toContain('ui-sidebar-item--spread')
    expect(assigned!.find('.ui-badge--faded.ui-badge--pill').text()).toBe('16')
    expect(automation.classes()).not.toContain('ui-sidebar-item--spread')
    expect(automation.find('.ui-badge--limited').text()).toBe('Limited')
  })

  it('draws a row without a page as a list row that is not a link, with its caret and dot', async () => {
    const wrapper = await mountAt('/documents', ali)
    const pinned = wrapper.findAll('button').find((button) => button.text() === 'Pinned')!
    const binders = wrapper.findAll('button').find((button) => button.text() === 'Binders')!

    expect(pinned.classes()).toContain('ui-sidebar-item--list')
    expect(wrapper.findAll('a').some((link) => link.text() === 'Pinned')).toBe(false)
    expect(binders.find('.ui-status-dot').exists()).toBe(true)
    expect(pinned.find('.ui-status-dot').exists()).toBe(false)
  })

  it('gathers the items of a group under one heading, with a divider only between blocks', async () => {
    const wrapper = await mountAt('/records/people', ali)
    const group = wrapper.get('.ui-sidebar-group')

    expect(group.get('.ui-sidebar-group__label').text()).toBe('Lists')
    expect(group.findAll('a').map((link) => link.text())).toEqual(['People', 'Companies'])
    expect(group.get('a[aria-current="page"]').text()).toBe('People')
    expect(
      group.findAll('a').every((link) => link.classes().includes('ui-sidebar-item--nested')),
    ).toBe(true)
    expect(wrapper.findAll('.ui-sidebar .ui-sidebar-divider')).toHaveLength(2)
  })

  it('folds a group when its header is pressed, and opens it again', async () => {
    const wrapper = await mountAt('/documents', ali)
    const toggle = wrapper.get('.ui-sidebar-group__toggle')

    await toggle.trigger('click')
    expect(wrapper.find('.ui-sidebar-group__body').exists()).toBe(false)

    await toggle.trigger('click')
    expect(wrapper.find('.ui-sidebar-group__body').exists()).toBe(true)
  })

  it('shows who is signed in at the foot, with the profile link, administration and exit', async () => {
    const wrapper = await mountAt('/documents', ali)
    const footer = wrapper.get('.ui-sidebar__footer')

    expect(footer.get('.ui-sidebar-profile__name').text()).toBe('Ali Hariri')
    expect(footer.get('a').attributes('aria-label')).toBe('Ali Hariri, Profile')
    expect(footer.find('button[aria-label="Administrator"]').exists()).toBe(true)
    expect(footer.find('button[aria-label="Exit"]').exists()).toBe(true)
  })
})

describe('the page navigation the design shows', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    document.body.innerHTML = ''
  })

  it('names the workspace with its logo, and the product before the workspace is known', async () => {
    const inside = await mountAt('/documents', ali)
    const before = await mountAt('/documents', {})

    expect(inside.get('.ui-page-navigation__brand').text()).toBe('Adobe')
    expect(inside.get('.ui-page-navigation__brand img').attributes('src')).toBe(
      'data:image/svg+xml,logo',
    )
    expect(before.get('.ui-page-navigation__brand').text()).toBe('Doclast')
  })

  it('shows the administration submenu with the account header, beside the rail', async () => {
    const wrapper = await mountAt('/admin/lists', ali)

    expect(wrapper.find('.ui-page-navigation__brand').exists()).toBe(false)
    expect(wrapper.find('.ui-sidebar-layout .ui-sidebar').exists()).toBe(true)
    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(false)
    expect(wrapper.get('.ui-sidebar-panel .ui-sidebar-account__name').text()).toBe('Ali Hariri')
    // The role is the auth module's caption; this test loads only the shell's own copy.
    expect(wrapper.get('.ui-sidebar-panel .ui-sidebar-account__role').text()).toBe(
      'auth.account_type.administrator',
    )
    expect(wrapper.find('.ui-sidebar--monochrome').exists()).toBe(true)
  })

  it('collapses the rail with the page navigation button and leaves the submenu as it is', async () => {
    const wrapper = await mountAt('/admin/lists', ali)

    await wrapper.get('button[aria-label="Collapse sidebar"]').trigger('click')

    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(true)
    expect(wrapper.get('.ui-sidebar-panel').classes()).toContain('ui-sidebar-panel--open')
    expect(wrapper.find('button[aria-label="Expand sidebar"]').exists()).toBe(true)

    await wrapper.get('button[aria-label="Expand sidebar"]').trigger('click')

    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(false)
  })

  it('opens and closes the submenu with Administrator, and the rail is neutral while it is open', async () => {
    const wrapper = await mountAt('/documents', ali)
    const panel = () => wrapper.get('.ui-sidebar-panel')
    const administrator = () =>
      wrapper.get('.ui-sidebar__footer button[aria-label="Administrator"]')

    expect(panel().classes()).not.toContain('ui-sidebar-panel--open')
    expect(wrapper.find('.ui-sidebar--monochrome').exists()).toBe(false)

    await administrator().trigger('click')

    expect(panel().classes()).toContain('ui-sidebar-panel--open')
    expect(administrator().attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.ui-sidebar--monochrome').exists()).toBe(true)
    // Opening the submenu leaves the rail as the user set it.
    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(false)

    await administrator().trigger('click')

    expect(panel().classes()).not.toContain('ui-sidebar-panel--open')
    expect(wrapper.find('.ui-sidebar--monochrome').exists()).toBe(false)
  })

  it('offers the sections the pages belong to, and shows the pages of the one chosen', async () => {
    const wrapper = await mountAt('/admin/billing', ali)
    const segments = () => wrapper.findAll('.ui-segmented-control__segment')
    const pages = () => wrapper.findAll('.ui-sidebar-panel nav a').map((link) => link.text())

    // The page the user is on decides the section on show; a page with no group joins System.
    expect(segments().map((segment) => segment.text())).toEqual(['Accounts', 'System'])
    expect(wrapper.get('.ui-sidebar-heading__title').text()).toBe('Accounts Management')
    expect(wrapper.get('.ui-sidebar-heading__description').text()).toContain('Manage users')
    expect(pages()).toEqual(['Billing'])
    expect(wrapper.get('.ui-sidebar-panel nav').attributes('aria-label')).toBe(
      'Accounts Management pages',
    )

    await segments()[1]!.trigger('click')

    expect(wrapper.get('.ui-sidebar-heading__title').text()).toBe('System Management')
    expect(pages()).toEqual(['Master Lists'])
  })
})
