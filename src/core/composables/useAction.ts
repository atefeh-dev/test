import { ref, shallowRef } from 'vue'
import { toApiError, type ApiError } from '@/core/api'

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

export function useAction<Args extends unknown[], Result>(
  action: (...args: Args) => Promise<Result>,
) {
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)

  async function run(...args: Args): Promise<ActionResult<Result>> {
    loading.value = true
    error.value = null

    try {
      return { ok: true, data: await action(...args) }
    } catch (caught) {
      error.value = toApiError(caught)
      return { ok: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  const reset = () => {
    error.value = null
  }

  return { run, loading, error, reset }
}
