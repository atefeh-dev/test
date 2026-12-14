export { createModuleConfig } from './config'
export { defineModule, defineProduct } from './define'
export { ModuleGraphError } from './errors'
export { createHook } from './hook'
export { createIdentity, IDENTITY_KEY, useIdentity } from './identity'
export { createNavigation, NAVIGATION_KEY, navCaption, useNavigation } from './navigation'
export type { Navigation, ResolvedNavItem } from './navigation'
export { PRODUCT_NAME_KEY, useProductName } from './product'
export { createRegistry } from './registry'
export { resolveModules } from './resolve'
export { buildRoutes } from './routes'
export type {
  AreaDefinition,
  LocaleMessages,
  Messages,
  Identity,
  ModuleContext,
  ModuleDefinition,
  NavBadge,
  NavBadgeTone,
  NavItem,
  NavPlacement,
  NavSection,
  NavSource,
  NavText,
  ProductDefaults,
  ProductDefinition,
  ProductInfo,
} from './types'
