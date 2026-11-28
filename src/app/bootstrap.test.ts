import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import product from '@product/product'
import { bootstrap } from './bootstrap'

describe('bootstrap', () => {
  it('mounts the product and sends anonymous visitors to the login page', async () => {
    document.body.innerHTML = '<div id="app"></div>'
    window.location.hash = '#/'

    await bootstrap(product)
    await flushPromises()
    await vi.waitFor(() => expect(document.querySelector('h1')?.textContent).toBe('Welcome Back'))

    expect(window.location.hash).toContain('/auth')
    expect(document.documentElement.lang).toBe(product.defaults.locale)
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.title).toBe('Doclast')
  })
})
