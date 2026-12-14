import { flushPromises } from '@vue/test-utils'
import Cookies from 'js-cookie'
import { afterEach, describe, expect, it, vi } from 'vitest'

// The real Doclast app (product, router, guards, shell, modules) against the mocked API, once per
// account type: what Ali Hariri sees in the sidebar, the footer, the page navigation and on Start Here.

const until = (check: () => unknown) =>
  vi.waitFor(() => expect(check()).toBeTruthy(), { timeout: 4000 })
const texts = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) =>
    (element.textContent ?? '').replace(/\s+/g, ' ').trim(),
  )

let running: { unmount: () => void } | undefined

// Only one app at a time: opening another account type first removes the one that is open.
async function open(plan: string) {
  running?.unmount()
  running = undefined
  vi.resetModules()
  vi.stubEnv('VITE_MOCK', 'true')
  vi.spyOn(console, 'info').mockImplementation(() => {})
  sessionStorage.clear()
  Cookies.remove('doc_ack')
  localStorage.clear()
  window.history.replaceState(null, '', `/?plan=${plan}`)
  window.location.hash = '#/workspace/adobe/start'
  document.body.innerHTML = '<div id="app"></div>'

  const { bootstrap } = await import('@/app/bootstrap')
  const { default: product } = await import('@product/product')

  const { app } = await bootstrap(product)

  running = app

  await flushPromises()
  await until(() => document.querySelector('.start-here h1'))
}

// Booting the whole app and its simulated latency take longer than the default 5 seconds.
describe('Doclast against the mocked API', { timeout: 20000 }, () => {
  afterEach(() => {
    running?.unmount()
    running = undefined
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    window.history.replaceState(null, '', '/')
  })

  it('shows an administrator every state of the design', async () => {
    await open('administrator')

    // The page itself, greeting Ali by first name.
    expect(texts('.start-here h1')).toEqual(['Welcome,Ali'])
    expect(texts('.start-here .ui-action-row__title')).toHaveLength(5)

    // Entry points, in the order of the design, the first in the brand color and a count on the last.
    expect(texts('.ui-sidebar-section--primary a')).toEqual([
      'Start Here',
      'Assigned to me 16',
      'Notifications',
    ])
    expect(document.querySelector('.ui-sidebar-section--primary a')!.className).toContain(
      'ui-sidebar-item--brand',
    )
    expect(document.querySelector('a[aria-current="page"]')!.textContent).toContain('Start Here')

    // The product's pages, with the "New" badges only an administrator sees.
    const product = texts(
      '.ui-sidebar__menu > nav:not(.ui-sidebar-section--primary):not(.ui-sidebar-section--lists) a',
    )
    expect(product).toEqual([
      'Overview',
      'Documents',
      'Forms 6 New',
      'Templates',
      'Automation 12 New',
      'Workflows',
      'Insights',
      'Settings',
    ])

    // Pinned and the lists: rows without a page, and the Records group with its five lists.
    expect(texts('.ui-sidebar-item--list')).toEqual(['Pinned', 'Binders', 'Financials Documents'])
    expect(document.querySelector('.ui-sidebar-item--list .ui-status-dot')).not.toBeNull()
    expect(texts('.ui-sidebar-group__label')).toEqual(['Records'])
    expect(texts('.ui-sidebar-group__body a')).toEqual([
      'People',
      'Companies',
      'Products',
      'Services',
      'Government List',
    ])

    // The footer: the user, administration and exit.
    expect(texts('.ui-sidebar-profile__name')).toEqual(['Ali Hariri'])
    expect(
      document.querySelector('.ui-sidebar__footer button[aria-label="Administrator"]'),
    ).not.toBeNull()
    expect(
      document.querySelector('.ui-sidebar__footer button[aria-label="Sign out"]'),
    ).not.toBeNull()

    // The page navigation: the workspace with its logo, the crumbs, Guide and Ask.
    expect(texts('.ui-page-navigation__brand')).toEqual(['Adobe'])
    expect(document.querySelector('.ui-page-navigation__brand img')).not.toBeNull()
    expect(texts('.ui-page-navigation__breadcrumbs')).toEqual(['Home/Start Here'])
    expect(texts('.ui-page-navigation__actions button')).toEqual(['Guide', 'Ask'])

    // The administration submenu sits beside the rail, closed until Administrator is pressed, with
    // the three sections of the design and the pages of each.
    const panel = () => document.querySelector('.ui-sidebar-panel')!
    expect(panel().className).not.toContain('ui-sidebar-panel--open')
    document
      .querySelector<HTMLElement>('.ui-sidebar__footer button[aria-label="Administrator"]')!
      .click()
    await vi.waitFor(() => expect(panel().className).toContain('ui-sidebar-panel--open'))
    expect(texts('.ui-sidebar-account__name')).toEqual(['Ali Hariri'])
    expect(texts('.ui-sidebar-account__role')).toEqual(['Administrator'])
    expect(texts('.ui-segmented-control__segment')).toEqual(['Accounts', 'Product', 'System'])
    expect(texts('.ui-sidebar-heading__title')).toEqual(['Accounts Management'])
    expect(texts('.ui-sidebar-panel nav a')).toEqual([
      'Users',
      'Workspaces',
      'Plans',
      'Subscriptions',
      'Billing',
      'Support',
    ])
  })

  it('gives a free account the smallest sidebar, with no administration', async () => {
    await open('free')

    expect(texts('.ui-sidebar-section--primary a')).toEqual(['Start Here'])
    expect(
      texts(
        '.ui-sidebar__menu > nav:not(.ui-sidebar-section--primary):not(.ui-sidebar-section--lists) a',
      ),
    ).toEqual(['Overview', 'Documents', 'Settings'])
    expect(texts('.ui-sidebar-group__body a')).toEqual(['People', 'Companies'])
    expect(document.querySelector('button[aria-label="Administrator"]')).toBeNull()
    expect(texts('.ui-sidebar-profile__name')).toEqual(['Ali Hariri'])
  })

  it('marks Automation as limited on a lite account, and adds Assigned to me on a business one', async () => {
    await open('lite')

    expect(texts('.ui-sidebar-section--primary a')).toEqual(['Start Here', 'Notifications'])
    expect(texts('.ui-badge--limited')).toEqual(['Limited'])
    expect(texts('.ui-sidebar-group__body a')).toHaveLength(4)

    await open('business')

    expect(texts('.ui-sidebar-section--primary a')).toEqual([
      'Start Here',
      'Assigned to me 16',
      'Notifications',
    ])
    expect(document.querySelector('.ui-badge--limited')).toBeNull()
    expect(texts('.ui-sidebar-group__body a')).toHaveLength(5)
  })
})
