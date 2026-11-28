# Workflow

## Setup and daily loop

```bash
npm install
npm run dev            # Doclast; UI playground at /_dev/ui
npm run test:watch     # while you work
```

Before pushing: `npm run lint && npm run typecheck && npm test`.

## Adding a module

Say you are adding `documents`, which lists a workspace's documents.

1. **Create the folder** `src/modules/<id>/` (here `documents`) and decide its kind: data module, screen module or admin module (see [Modules](modules.md#data-modules-and-screen-modules)). If other modules will reuse its data, keep data and screens separate.
2. **Write the data layer**: `types.ts`, `api.ts` (typed calls using `api` from `@/core/api`), and a store only if state is shared across screens.
3. **Write the logic** as composables in `composables/`, using `useAction` for mutations and `useRequest` for loading.
4. **Write thin views** in `views/` and register them in `routes.ts` with names from `names.ts`:

   ```ts
   export const DocumentRoute = { Index: 'document.index' } as const
   ```

5. **Add copy** in `locales/en.json` and `locales/fa.json` under a namespace named after the module (`document`).
6. **Write `index.ts`**:

   ```ts
   export default function documents() {
     return defineModule({
       id: 'documents',
       requires: ['workspace'],
       routes: { workspace: documentRoutes },
       navigation: [
         {
           id: 'documents.index',
           label: 'document.nav',
           placement: 'main',
           order: 20,
           to: () => {
             const w = useWorkspaceStore().selectedSlug
             return w ? { name: DocumentRoute.Index, params: { workspace: w } } : null
           },
         },
       ],
       locales: { en, fa },
     })
   }
   export { DocumentRoute } from './names'
   ```

7. **Add it to a product** manifest: `modules: [..., documents()]`.
8. **Run `npm test`.** The architecture test checks your imports and `requires`; the product tests check the manifest and the bundle.
9. **Add tests**: logic, composables, and one integration test that boots the product against a fake backend if the module has screens.

## Adding a screen to an existing module

Add the view, register the route in `routes.ts`, add the route name to `names.ts`, put the logic in a composable, add copy in both languages, and test the composable.

## Forms

- Bind inputs with `v-model` on reactive state owned by a composable.
- A reusable fields component takes its values as a prop and **emits a patch** (`change`), and the owner applies it with `Object.assign`. Never emit a modified copy of the whole prop: two edits in the same tick (browser autofill does this) would overwrite each other.
- Screens are re-created whenever the route changes (the panel layout keys the routed view by its full path), so a composable may read route params once at setup.

## Calling the backend

```ts
// api.ts
export const documentApi = {
  index: (workspace: string, params?: PageParams) =>
    api.get<Paginated<Document>>(`workspaces/${workspace}/documents`, { params }),
}

// composable
const load = useAction(async () => {
  items.value = await documentApi.index(slug)
})
```

- `api` returns data directly and throws `ApiError` (`status`, `kind`, `fieldErrors`); views never see axios.
- `useAction` returns `{ run, loading, error, reset }`; `run` resolves to `{ ok: true, data }` or `{ ok: false, error }` and never throws.
- `useRequest` runs a load immediately and exposes `data`, `loading`, `error`.
- The token and `Accept-Language` are added automatically. A 401 for an authenticated request ends the session through the auth module.
- Show errors with `useErrorMessage()`, which translates network and unknown errors.

## State

Use a Pinia store (`defineStore`, setup syntax) for state shared across screens. Keep per-screen state in the composable. If a store holds data tied to the session or workspace, clear it with `onSessionEnded` from `@/modules/auth`.

## Copy and i18n

- Every user-facing string is a key in the module's `locales/en.json` and `fa.json`. `src/locales.test.ts` fails if the languages differ.
- Names that come from data (a dynamic list's name) are shown as literal text, not keys.
- Never hard-code strings in templates.

## Direction, dates and digits

- Use `useFormat()` for dates and numbers; it follows the locale and calendar settings (Jalali or Gregorian).
- Normalize codes and phone numbers typed with Persian digits through `toLatinDigits` from `@/ui` before sending them.
- Do not write layout that assumes left or right; use logical properties and `start`/`end` once styles exist.

## Views are bare until the design lands

Views use plain semantic HTML: no classes, no styling, no UI library. All behavior lives in composables, so replacing the markup with design-system components later does not touch the logic. See [UI integration](ui-integration.md).

## Testing strategy

| What                   | How                                                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| Pure functions         | Unit tests beside the file                                                                                     |
| Composables and stores | Mock the module's `api.ts` with `vi.mock`                                                                      |
| Components             | `@vue/test-utils` with a small i18n plugin                                                                     |
| A module end to end    | `bootstrap(product)` against a fake backend by replacing `http.defaults.adapter`; drive the router and the DOM |
| Boundaries and bundles | Already covered by the architecture and product tests                                                          |

## Naming conventions

| Thing                | Convention                                                          |
| -------------------- | ------------------------------------------------------------------- |
| Module id and folder | kebab-case (`dynamic-list`)                                         |
| i18n namespace       | the id in snake_case (`dynamic_list`)                               |
| Route names          | `module.screen` constants in `names.ts`                             |
| Stores               | `useXStore`, store id equals the module id                          |
| Composables          | `useThing.ts`, one per file                                         |
| Components           | PascalCase; shared design-system components are prefixed `Ui`       |
| Tests                | `*.test.ts` beside the code; `*.integration.test.ts` for end-to-end |

## Review checklist

- [ ] Imports respect the [dependency rules](dependency-rules.md); `requires` is accurate.
- [ ] The module's public API is exported from `index.ts` and nothing else leaks.
- [ ] No product-specific conditionals; variants are options.
- [ ] Copy exists in both languages.
- [ ] Logic is in composables; views are thin and unstyled.
- [ ] Errors are shown, loading states handled, session-bound state cleared on sign-out.
- [ ] Tests cover the logic and, for screens, the wiring.
- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass.
