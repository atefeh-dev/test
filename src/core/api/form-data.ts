type FormValue = string | number | boolean | Blob | null | undefined

const isBlob = (value: unknown): value is Blob => value instanceof Blob

export const toFormData = (data: Record<string, unknown>): FormData => {
  const form = new FormData()

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue

    if (Array.isArray(value)) {
      for (const item of value as FormValue[]) {
        if (item !== null && item !== undefined)
          form.append(`${key}[]`, isBlob(item) ? item : String(item))
      }
    } else if (typeof value === 'object' && !isBlob(value)) {
      for (const [innerKey, inner] of Object.entries(value as Record<string, FormValue>)) {
        if (inner !== null && inner !== undefined) {
          form.append(`${key}[${innerKey}]`, isBlob(inner) ? inner : String(inner))
        }
      }
    } else {
      form.append(key, isBlob(value) ? value : String(value))
    }
  }

  return form
}
