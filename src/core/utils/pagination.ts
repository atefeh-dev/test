import type { PageMeta } from '../api/types'

export const pageCount = (meta: PageMeta | undefined): number =>
  meta ? (meta.last_page ?? Math.max(1, Math.ceil(meta.total / meta.per_page))) : 1
