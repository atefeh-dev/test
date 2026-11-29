import type { Component } from 'vue'
import { createRegistry } from '@/core/module'

export interface ExportEditor {
  id: string
  component: Component
}

export const exportEditors = createRegistry<ExportEditor>()

export const registerExportEditor = exportEditors.register
