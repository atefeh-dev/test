export function createHook<Args extends unknown[] = []>() {
  const listeners = new Set<(...args: Args) => void>()

  return {
    on(listener: (...args: Args) => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    emit(...args: Args) {
      listeners.forEach((listener) => listener(...args))
    },
  }
}
