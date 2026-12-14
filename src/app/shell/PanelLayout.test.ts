import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createAppI18n } from '@/core/i18n'
import {
  createNavigation,
  defineModule,
  NAVIGATION_KEY,
  PRODUCT_NAME_KEY,
  type NavItem,
} from '@/core/module'
import { AppRoute } from '@/core/router/names'
import PanelLayout from './PanelLayout.vue'

const Page = defineComponent({ template: '<p>page</p>' })
const signOut = vi.fn()

const item = (id: string, text: string, rest: Partial<NavItem>): NavItem =>
  ({ id, text, placement: 'main', icon: 'gear', ...rest }) as NavItem

const navigation = createNavigation([
  defineModule({
    id: 'test',
    navigation: [
      item('dashboard', 'Dashboard', { to: () => ({ path: '/w/acme' }) }),
      item('documents', 'Documents', { to: () => ({ path: '/w/acme/documents' }) }),
      item('people', 'People', {
        to: () => ({ path: '/w/acme/people' }),
        group: { label: 'nav.account', icon: 'database' },
      }),
      item('lists', 'Master Lists', { placement: 'admin', to: () => ({ path: '/admin/lists' }) }),
      item('sign-out', 'Sign out', { placement: 'account', action: signOut }),
    ],
  }),
])

async function mountAt(path: string) {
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
        [PRODUCT_NAME_KEY as symbol]: { en: 'Doclast', fa: 'داک‌لست' },
      },
    },
  })
  await flushPromises()

  return wrapper
}

const links = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('nav a')
const named = (wrapper: ReturnType<typeof mount>, text: string) =>
  links(wrapper).find((link) => link.text() === text)

describe('PanelLayout', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    signOut.mockClear()
    document.body.innerHTML = ''
  })

  it('marks only the most specific item as the current page', async () => {
    const wrapper = await mountAt('/w/acme/documents/42')

    expect(named(wrapper, 'Documents')?.attributes('aria-current')).toBe('page')
    expect(named(wrapper, 'Dashboard')?.attributes('aria-current')).toBeUndefined()
  })

  it('builds the page navigation from the item and the group its module gave it', async () => {
    const plain = await mountAt('/w/acme/documents')

    expect(plain.find('.ui-page-navigation__brand').text()).toBe('Doclast')
    expect(plain.find('.ui-page-navigation__breadcrumbs').text()).toBe('Home/Documents')

    const grouped = await mountAt('/w/acme/people')

    expect(grouped.find('.ui-page-navigation__breadcrumbs').text()).toBe('Home/Account/People')
  })

  it('renders the page inside the grid and runs account actions', async () => {
    const wrapper = await mountAt('/w/acme')

    expect(wrapper.find('.ui-app-layout__content p').text()).toBe('page')

    await wrapper.get('button[aria-label="Sign out"]').trigger('click')

    expect(signOut).toHaveBeenCalledOnce()
  })

  it('offers the guide and the ask action on every page, not only in administration', async () => {
    const wrapper = await mountAt('/w/acme/documents')

    expect(wrapper.findAll('.ui-page-navigation__actions button').map((b) => b.text())).toEqual([
      'Guide',
      'Ask',
    ])
  })

  it('collapses and expands the sidebar and remembers the choice', async () => {
    const wrapper = await mountAt('/w/acme')

    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(false)

    await wrapper.find('button[aria-label="Collapse sidebar"]').trigger('click')

    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(true)
    expect(JSON.parse(localStorage.getItem('app.settings')!).sidebarCollapsed).toBe(true)

    await wrapper.find('button[aria-label="Expand sidebar"]').trigger('click')

    expect(wrapper.find('.ui-sidebar--collapsed').exists()).toBe(false)
  })

  it('offers Administrator in the sidebar, and keeps the submenu beside the rail', async () => {
    const outside = await mountAt('/w/acme')

    expect(outside.find('button[aria-label="Administrator"]').exists()).toBe(true)
    expect(outside.find('.ui-sidebar-layout .ui-sidebar').exists()).toBe(true)
    expect(outside.get('.ui-sidebar-panel').classes()).not.toContain('ui-sidebar-panel--open')

    const inside = await mountAt('/admin/lists')

    expect(inside.get('.ui-sidebar-panel').classes()).toContain('ui-sidebar-panel--open')
    expect(inside.find('.ui-sidebar--collapsed').exists()).toBe(false)
    expect(inside.find('button[aria-label="Collapse sidebar"]').exists()).toBe(true)
    expect(inside.find('.ui-sidebar-panel').text()).toContain('Master Lists')
    expect(named(inside, 'Master Lists')?.attributes('aria-current')).toBe('page')
  })
})
