import { computed, shallowRef } from 'vue'

interface Registrable {
  id: string
  order?: number
}

export function createRegistry<T extends Registrable>() {
  const entries = shallowRef<T[]>([])

  return {
    register(entry: T) {
      if (entries.value.some((existing) => existing.id === entry.id)) {
        throw new Error(`"${entry.id}" is already registered`)
      }
      entries.value = [...entries.value, entry]
    },
    entries: computed(() => [...entries.value].sort((a, b) => (a.order ?? 100) - (b.order ?? 100))),
  }
}
