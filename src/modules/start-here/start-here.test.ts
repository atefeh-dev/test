import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { PRODUCT_NAME_KEY } from '@/core/module'
import { useAuthStore, type User } from '@/modules/auth'
import { createTestRouter } from '@/test/utils'
import { startHereConfig } from './config'
import en from './locales/en.json'
import StartHereView from './views/StartHereView.vue'

const workspace = vi.hoisted(() => ({ slug: null as string | null }))

vi.mock('@/modules/workspace', () => ({
  useWorkspaceStore: () => ({ selectedSlug: workspace.slug }),
}))

const user = { first_name: 'Ali' } as User

async function mountView(options: { user?: User | null } = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  useAuthStore().user = options.user === undefined ? user : options.user

  const router = createTestRouter([
    {
      path: '/w/:workspace/documents/new',
      name: 'document.new',
      component: { render: () => null },
    },
  ])
  await router.push('/')

  return mount(StartHereView, {
    global: {
      plugins: [pinia, router, createI18n({ legacy: false, locale: 'en', messages: { en } })],
      provide: {
        [PRODUCT_NAME_KEY as symbol]: { en: 'Doclast', fa: 'داک‌لست' },
      },
    },
  })
}

describe('StartHereView', () => {
  beforeEach(() => {
    workspace.slug = 'acme'
    startHereConfig.set({ targets: {} })
  })

  it('greets the user by first name, with the product in the lead', async () => {
    const wrapper = await mountView()

    expect(wrapper.get('h1').text()).toBe('Welcome,Ali')
    expect(wrapper.get('.start-here-welcome__lead').text()).toContain('We hope Doclast makes')
  })

  it('greets without a name or a stray comma when there is no user yet', async () => {
    const wrapper = await mountView({ user: null })

    expect(wrapper.get('h1').text()).toBe('Welcome')
    expect(wrapper.find('.start-here-welcome__name').exists()).toBe(false)
  })

  it('lists the five actions in the Figma order, each with its own call to action', async () => {
    const wrapper = await mountView()
    const rows = wrapper.findAll('.ui-action-row')

    expect(rows.map((row) => row.get('.ui-action-row__title').text())).toEqual([
      'Explore templates',
      'Create a document',
      'Add an individual',
      'Add an organization',
      'Create an invoice',
    ])
    expect(rows.map((row) => row.get('.ui-button').text())).toEqual([
      'Browse',
      'Create',
      'Add',
      'Add',
      'Create',
    ])
  })

  it('turns an action into a link when the product gives it a target, and keeps the rest as buttons', async () => {
    startHereConfig.set({
      targets: {
        document: () => ({
          name: 'document.new',
          params: { workspace: 'acme' },
        }),
        invoice: () => null,
      },
    })
    const wrapper = await mountView()
    const buttons = wrapper.findAll('.ui-button')

    expect(buttons[1]!.element.tagName).toBe('A')
    expect(buttons[1]!.attributes('href')).toBe('/w/acme/documents/new')
    expect(buttons.filter((button) => button.element.tagName === 'BUTTON')).toHaveLength(4)
  })

  it('shows the two how-to videos, both the same kind of item', async () => {
    const wrapper = await mountView()
    const items = wrapper.findAll('.ui-media-item')

    expect(items.map((item) => item.get('h3').text())).toEqual([
      'How to create a new document',
      'How to create a document',
    ])
    expect(items.map((item) => item.findAll('.ui-media-item__play').length)).toEqual([1, 1])
    expect(wrapper.findAll('h2.ui-section-header__title')).toHaveLength(2)
  })
})
