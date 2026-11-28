export interface PageMeta {
  current_page: number
  per_page: number
  total: number
  last_page?: number
}

export interface Paginated<T> {
  data: T[]
  meta?: PageMeta
}

export interface Resource<T> {
  data: T
}

export interface PageParams {
  page?: number
  per_page?: number
  search?: string
}

export interface MessageResponse {
  message: string
}
