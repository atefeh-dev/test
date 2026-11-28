export function createModuleConfig<T extends object>(defaults: T) {
  let current = defaults

  return {
    get: (): Readonly<T> => current,
    set: (overrides: Partial<T>) => {
      current = { ...defaults, ...overrides }
    },
  }
}
