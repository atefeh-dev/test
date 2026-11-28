# Products

A **product** is a build of this codebase that includes a chosen set of modules, configured for that product. Doclast is the first. Zoonkan and Taxonomy are added the same way.

## The manifest

`src/products/<id>/product.ts`:

```ts
import { defineProduct } from '@/core/module'
import admin from '@/modules/admin'
import auth from '@/modules/auth'
import workspace from '@/modules/workspace'

export default defineProduct({
  id: 'doclast',
  name: { en: 'Doclast', fa: 'داک‌لست' },
  defaults: { locale: 'en', calendar: 'gregorian', theme: 'light' },
  modules: [auth({ identifiers: ['email', 'phone'], googleLogin: true }), workspace(), admin()],
})
```

| Field      | Meaning                                                                                                                                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`       | Equals the folder name and the Vite mode.                                                                                                                                                                                     |
| `name`     | Product name per language; used for the document title.                                                                                                                                                                       |
| `defaults` | Initial locale, calendar and theme. Users can change them; their choice is persisted.                                                                                                                                         |
| `modules`  | The modules this product includes, each called with its options. The list must be complete: a module's `requires` must all be present, or startup and the tests fail. Order does not matter; the runtime sorts by dependency. |
| `locales`  | Optional copy overrides per language, merged after every module's copy.                                                                                                                                                       |

Importing a module in the manifest is what includes it. Nothing else imports modules, so a module that is not in a manifest is never in that product's bundle.

## Selecting and configuring modules

- **Include or exclude**: add or remove the module in `modules`. If other included modules require it, the runtime tells you.
- **Configure**: pass options to the factory. Each module documents its options in its own `config.ts` (see `src/modules/auth/config.ts`). Example: Doclast without SMS login would be `auth({ identifiers: ['email'] })`.
- **Override copy**: `locales: { en: { … }, fa: { … } }` in the manifest, using the module's keys.

Code never branches on a product id. If behavior differs per product, it is an option on a module or a different module set.

## Build and environment

Products are selected with Vite's `--mode`. `vite.config.ts` points the `@product` alias and `publicDir` at `src/products/<mode>`, and writes to `dist/<mode>`.

```bash
npx vite --mode <id>           # dev server for a product
npx vite build --mode <id>     # build one product
npm run build                  # type-check, then build every folder in src/products
```

`npm run dev` and `npm run build:doclast` are shortcuts for Doclast. A mode that is neither a product nor one of Vite's default modes fails with the list of available products.

Environment: `.env.<id>` holds `VITE_API` and `VITE_ROUTER_MODE` for that product. Override per environment with `.env.<id>.local` (git-ignored) or CI variables.

For type-checking, `@product/*` resolves to Doclast (`tsconfig.app.json`). Every product folder is still type-checked as ordinary source.

## What else belongs to a product

- `theme.scss`: overrides of the design tokens (colors, fonts, radii). Imported after the UI styles, so it always wins. See [UI integration](ui-integration.md#theming-per-product).
- `public/favicon/*`: favicons and web manifest, served from `/favicon/…`. Each product gets only its own assets.

## Adding a product

1. Create `src/products/<id>/product.ts` with `defineProduct` and its module list.
2. Add `theme.scss` and `public/favicon/` (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `site.webmanifest`).
3. Add `.env.<id>` with `VITE_API`.
4. Optionally add `dev:<id>` and `build:<id>` scripts.
5. Run `npm test`. `products.test.ts` checks that the manifest resolves; `build.test.ts` builds it for real and asserts that the bundle contains exactly the declared modules, nothing from another product and no dev tools.

If the product needs behavior that no module offers, build a new module (see [Workflow](workflow.md#adding-a-module)); do not add a conditional to an existing one.

## Why the build test matters

Once there are two products, `build.test.ts` is a before-and-after proof: a module present in one manifest and absent in another must be absent from the second bundle. This is the property that runtime feature flags cannot give.
