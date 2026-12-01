# Architecture

## Goals

- **One codebase, several products.** New products are added to this repository, not forked from it.
- **Real modularity.** A product ships only the code of the modules it includes. Turning a feature off with a flag, while still shipping its code, is not modularity.
- **Enforced boundaries.** Folder structure is not enough, so tests and lint rules reject imports that cross a boundary.
- **A design system that grows from real needs.** The UI foundation is isolated so it can be developed, and later extracted, independently.
- **Persian and English, RTL and LTR, from the start.** Locale, direction, calendar and theme are runtime settings, not afterthoughts.

## The mental model

```mermaid
flowchart TD
    P["products/<id><br/>manifest + theme + assets"] -->|lists and configures| M["modules<br/>auth, workspace, dynamic-list, …"]
    P --> A
    M -->|contribute routes, navigation, copy, guards| A["app shell<br/>layout, home, 404, bootstrap"]
    M --> C["core<br/>module runtime, api client, settings, i18n"]
    A --> C
    M --> U["ui<br/>tokens, styles, components, formatting"]
    A --> U
    C --> U
```

- **`ui`** knows nothing about the application. It depends on `vue` and the icon set (`@phosphor-icons/vue`) only.
- **`core`** is the platform runtime. It knows how to compose modules, but knows no module by name.
- **`modules`** are features. Each declares what it needs, what it contributes, and what other modules may use.
- **`app`** is the shell. It boots the runtime with a product and renders the contributed navigation.
- **`products`** pick modules and configure them. A product is the only place that decides what is included.

## Repository layout

```
src/
  main.ts          entry: styles, the product manifest, bootstrap
  ui/              design-system incubator
  core/            api/, composables/, config/, i18n/, module/, router/, settings/, utils/
  modules/         one folder per module
  app/             bootstrap.ts, router.ts, App.vue, shell/ (layout, home, 404)
  dev/             development-only tools (UI playground at /_dev/ui)
  products/<id>/   product.ts, theme.scss, public/ (favicons)
docs/              this documentation
scripts/           build-products.mjs
```

## How the app boots

`src/main.ts` imports the product through the `@product` alias and calls `bootstrap(product)` (`src/app/bootstrap.ts`):

```mermaid
flowchart LR
    A["resolveModules<br/>order by requires,<br/>fail on gaps and cycles"] --> B["buildRoutes<br/>assemble route areas"]
    B --> C["merge copy<br/>modules, then product"]
    C --> D["settings + i18n<br/>lang, dir, theme"]
    D --> E["module.setup()<br/>guards, API hooks, hooks"]
    E --> F["provide navigation,<br/>install router, mount"]
```

1. The shell module (and, in development, the dev tools) is added to the product's modules, and the whole list is ordered so every module comes after the modules it requires. A missing requirement, a duplicate or a cycle throws immediately.
2. Routes are assembled from the modules' route areas (see [Modules](modules.md#route-areas)).
3. Translations are merged: core, then each module in order, then the product's overrides.
4. Settings are initialised from the product's defaults and applied to `<html lang dir data-theme>`; the document title follows the locale.
5. Each module's `setup` runs in dependency order. This is where modules register router guards, API hooks and event listeners.
6. The navigation registry is provided to the app, the router is installed, and the app mounts.

## Navigation guard order

Because `setup` runs in dependency order, guards run in a predictable order. For the current product:

1. **auth** `beforeEach`: guest-only and login-required checks.
2. **workspace** `beforeEach`: loads the workspace for the URL and resolves the home page to the selected workspace dashboard.
3. **dynamic-list** `beforeEach`: preloads the workspace's lists so navigation and screens have them.
4. Lazy route components resolve.
5. **auth** `beforeResolve`: role check (`requiresMaster`), which runs last so the user loaded in step 2 is available.

## Data flow

```
view  →  composable  →  module api.ts  →  core api client  →  backend
 ↑            ↓
 └──── store (Pinia, only for state shared across screens)
```

- **Views** are thin. They render state and call composables.
- **Composables** (`useAction`, `useRequest`, and module composables) own the logic.
- **`api.ts`** holds typed functions per module. The core client returns data, throws `ApiError`, and signals expired sessions through a hook; it has no UI inside it.
- **Stores** exist for state shared across screens (session, current workspace, cached lists), not for per-screen data.

## Runtime settings

Locale, direction, theme and calendar live in `useSettingsStore` (`src/core/settings`). Direction follows the locale. The product supplies the defaults; the user's choice is persisted. See [UI integration](ui-integration.md#the-environment-contract) for how components consume these.

## Router mode

The router uses hash history by default so URLs match the links the backend generates (invitations, Google callback). Set `VITE_ROUTER_MODE=history` once those links change.
