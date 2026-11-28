import { shallowRef } from 'vue'
import { useAction } from './useAction'

export function useRequest<T>(request: () => Promise<T>, options: { immediate?: boolean } = {}) {
  const { immediate = true } = options
  const data = shallowRef<T | null>(null)
  const action = useAction(request)

  async function execute() {
    const result = await action.run()
    if (result.ok) data.value = result.data
    return result
  }

  if (immediate) void execute()

  return { data, loading: action.loading, error: action.error, execute }
}
