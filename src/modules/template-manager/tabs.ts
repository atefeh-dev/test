import type { Component } from 'vue'
import { createRegistry } from '@/core/module'

export interface TemplateTab {
  id: string
  label: string
  order?: number
  component: Component
}

export const templateTabs = createRegistry<TemplateTab>()

export const registerTemplateTab = templateTabs.register
