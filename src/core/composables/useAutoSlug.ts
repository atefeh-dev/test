import { watch, type Ref } from 'vue'
import { slugify } from '../utils/slug'

export function useAutoSlug(name: () => string, slug: Ref<string>) {
  let generated = slug.value

  watch(name, (value) => {
    if (!value) return
    if (!slug.value || slug.value === generated) {
      generated = slugify(value)
      slug.value = generated
    }
  })
}
