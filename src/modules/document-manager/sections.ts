import type { Component } from 'vue'
import { createRegistry } from '@/core/module'

export interface DocumentSection {
  id: string
  order?: number
  component: Component
}

export const documentSections = createRegistry<DocumentSection>()

export const registerDocumentSection = documentSections.register
