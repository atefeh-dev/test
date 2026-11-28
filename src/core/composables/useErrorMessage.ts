import { useI18n } from 'vue-i18n'
import type { ApiError } from '@/core/api'

export function useErrorMessage() {
  const { t } = useI18n()

  return (error: ApiError | null): string => {
    if (!error) return ''
    if (error.kind === 'network') return t('error.network')
    if (error.kind === 'unknown') return t('error.unknown')
    return error.message
  }
}
