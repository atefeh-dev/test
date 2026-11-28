import { createModuleConfig } from '@/core/module'

export interface DocumentManagerOptions {
  fileNamePrefix: string
}

export const documentConfig = createModuleConfig<DocumentManagerOptions>({ fileNamePrefix: '' })
