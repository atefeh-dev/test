import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiMediaItem } from '.'

const props = { image: '/thumb.png', title: 'How to create a document' }

describe('UiMediaItem', () => {
  it('shows the thumbnail with its size reserved, lazily loaded and without a description of its own', () => {
    const wrapper = mount(UiMediaItem, { props })
    const image = wrapper.get('img')

    expect(wrapper.element.tagName).toBe('DIV')
    expect(image.attributes()).toMatchObject({
      src: '/thumb.png',
      alt: '',
      width: '140',
      height: '100',
      loading: 'lazy',
      decoding: 'async',
    })
    expect(wrapper.get('h3').text()).toBe('How to create a document')
  })

  it('shows the eyebrow and the description only when given', () => {
    const bare = mount(UiMediaItem, { props })
    const full = mount(UiMediaItem, {
      props: { ...props, eyebrow: 'How to videos', description: 'About it' },
    })

    expect(bare.find('.ui-media-item__eyebrow').exists()).toBe(false)
    expect(bare.find('.ui-media-item__description').exists()).toBe(false)
    expect(full.get('.ui-media-item__eyebrow').text()).toBe('How to videos')
    expect(full.get('.ui-media-item__description').text()).toBe('About it')
  })

  it('has the play icon in every thumbnail, shown by CSS on hover and focus rather than by a prop', () => {
    const wrapper = mount(UiMediaItem, { props })

    expect(wrapper.findAll('.ui-media-item__play')).toHaveLength(1)
    expect(wrapper.get('.ui-media-item__thumbnail').find('.ui-media-item__play').exists()).toBe(
      true,
    )
    expect(wrapper.props()).not.toHaveProperty('playable')
  })

  it('becomes a link when it has an href', () => {
    const wrapper = mount(UiMediaItem, { props, attrs: { href: '#video' } })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('#video')
  })
})
