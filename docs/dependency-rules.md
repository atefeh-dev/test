# Dependency rules

## The matrix

| Layer         | May import                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `ui`          | nothing but `vue`; relative imports only                                                       |
| `core`        | `ui` (through `@/ui`)                                                                          |
| `modules`     | `core`, `ui`; another module only through `@/modules/<id>` and only if `<id>` is in `requires` |
| `app`, `dev`  | `core`, `ui` (`app` may also load `dev`)                                                       |
| `products`    | `core`, `ui`, modules (through their index)                                                    |
| `src/main.ts` | `app`, `core`, `ui`, and `@product/*`                                                          |

Further rules:

- Cross-layer imports use the `@/` alias, never `../..`.
- Outside `ui`, import the UI through `@/ui` (its public API); `@/ui/styles/*` is the only exception.
- Only `src/main.ts` reaches a product (`@product/*`). `app`, `core`, `modules` and `ui` never import `products`.
- A module is reached only through its `index.ts`. Inside a module, use relative imports.
- Modules never import `app` or `products`.
- `import.meta.glob` is allowed only in `src/dev`. A glob over modules would defeat build-time composition.
- Modules never branch on the product id.

## How it is enforced

| Mechanism                                 | What it catches                                                                                                                                                     | When                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| ESLint (`eslint.config.ts`)               | Layer violations, deep imports into modules, `ui` isolation                                                                                                         | In the editor and `npm run lint` |
| `src/architecture.test.ts`                | The same rules over every import and dynamic import, plus: modules not listed in `requires`, cycles, `import.meta.glob`, product ids, module folder and id mismatch | `npm test`                       |
| `src/products/*.test.ts`                  | Manifests that do not resolve; production bundles containing modules a product did not declare, other products, or dev tools                                        | `npm test`                       |
| Runtime (`resolveModules`, `buildRoutes`) | Missing requirements, duplicates, cycles, unknown or duplicate route areas, duplicate navigation ids                                                                | Startup                          |

ESLint cannot know a module's `requires`; the architecture test can, because it loads the module definitions. Run both.

## Fixing a violation

| Symptom                                              | Likely fix                                                                                    |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `ui` needs something from `core`                     | Pass it in as a prop or slot. If it is generic logic, move it into `ui`.                      |
| Module A imports module B and B is not in `requires` | If A truly depends on B, add it to `requires`. If it only needs to react to B, use a hook.    |
| A requires B and B requires A                        | Extract what they share into a data module both require, or invert one direction with a hook. |
| Deep import `@/modules/b/store`                      | Export it from `@/modules/b` if it should be public; otherwise rethink.                       |
| A product needs a variant                            | Add a typed option to the module, or create a module. Never test the product id.              |
| A module needs something from `app`                  | The shell renders contributions; contribute (navigation, routes) instead of importing.        |

## Examples

```ts
// workspace/store.ts: allowed, 'auth' is in workspace's requires
import { useAuthStore } from '@/modules/auth'

// workspace/store.ts: rejected, deep import
import { useAuthStore } from '@/modules/auth/store'

// auth/…: rejected, 'workspace' is not in auth's requires
import { useWorkspaceStore } from '@/modules/workspace'

// core/…: rejected, core knows no module
import auth from '@/modules/auth'

// ui/…: rejected, ui is isolated
import { api } from '@/core/api'
```
