# Modules

A module is a self-contained feature. It owns its screens, API calls, state and copy, and declares everything it needs from and contributes to the rest of the app.

## Anatomy

```
src/modules/<id>/
  index.ts         the module factory + its public API (the only file others may import)
  names.ts         route name constants
  routes.ts        route records, lazy-loaded views
  api.ts           typed backend calls
  types.ts         domain types
  store.ts         Pinia store, if state is shared across screens
  guards.ts        router guards, if any
  composables/     logic used by views (one composable per file)
  components/      components used by this module's views
  views/           route components, kept thin
  locales/         en.json, fa.json
  *.test.ts        tests next to the code
```

Only create the files you need. `src/modules/admin` is a single `index.ts`.

## The module definition

`index.ts` exports a **factory** that returns a definition. The factory takes the module's options.

```ts
import { defineModule } from '@/core/module'

export default function record() {
  return defineModule({
    id: 'record',
    requires: ['workspace', 'dynamic-list'],
    routes: { workspace: recordRoutes },
    navigation: [() => /* one item per active list */],
    locales: { en, fa },
  })
}
```

| Field            | Purpose                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Unique, equal to the folder name.                                                                                           |
| `requires`       | Ids of the modules this one imports from or depends on. Checked at startup and by the architecture test.                    |
| `areas`          | Declares route areas this module provides (see below).                                                                      |
| `areaMeta`       | Adds route meta to an area (for example `requiresAuth`).                                                                    |
| `routes`         | Route records, grouped by the area they are contributed to.                                                                 |
| `navigation`     | Navigation items, or functions returning items for dynamic menus.                                                           |
| `locales`        | Copy per language. Namespaces are unique per module (`dynamic_list`, `dynamic_list_admin`, `record`).                       |
| `setup(context)` | Runs once at startup, in dependency order, with the router and product info. Register guards, API hooks and listeners here. |

## Route areas

An **area** is a named place in the route tree that modules contribute routes to. This keeps modules from knowing each other's URLs.

| Area        | Provided by | Path                    | Notes                                                    |
| ----------- | ----------- | ----------------------- | -------------------------------------------------------- |
| `public`    | shell       | `/` (flat)              | Routes without the panel layout (login, 404).            |
| `panel`     | shell       | `/`                     | Authenticated layout. `auth` marks it `requiresAuth`.    |
| `workspace` | `workspace` | `/workspace/:workspace` | Child of `panel`. Feature modules add their routes here. |
| `admin`     | `admin`     | `/admin`                | Child of `panel`. Master-only via `areaMeta`.            |

A module can declare a new area with `areas: { name: { parent: 'panel', path: '…' } }`; other modules then contribute with `routes: { name: [...] }`. An area nobody contributes to produces no route. Contributing to an unknown area fails at startup.

## Navigation

A navigation item has an `id`, a placement (`main`, `admin` or `account`), an `icon` (a name from the `UiIcon` registry: the collapsed sidebar shows nothing else) and either a `label` (translation key) or literal `text`. It can have a `to` function (return `null` to hide the item), an `action`, an `order`, a `visible` predicate and a `group` (`{ label, icon }`, the section the page belongs to, which the page navigation shows between the product and the page; the shell never infers it from ids).

```ts
navigation: [
  {
    id: 'workspace.dashboard',
    label: 'workspace.dashboard.link',
    placement: 'main',
    icon: 'squares-four',
    order: 10,
    to: () => {
      const slug = useWorkspaceStore().selectedSlug
      return slug ? { name: WorkspaceRoute.Dashboard, params: { workspace: slug } } : null
    },
  },
]
```

A function in `navigation` is re-evaluated on every render, so menus built from data (one entry per dynamic list) stay current. The shell renders the placements; it knows no module. `main` fills the sidebar, `account` and an Administrator button (shown when there are `admin` items) sit at its bottom, and `admin` items are listed in a submenu beside the rail, in the section their `group` names (`nav.accounts`, `nav.product` or `nav.system`), that the button opens and closes.

## Options

Product-specific behavior is a typed option, set in the manifest and stored with `createModuleConfig`:

```ts
export const authConfig = createModuleConfig<AuthOptions>({
  identifiers: ['email', 'phone'],
  googleLogin: false,
})
// in setup:  authConfig.set(options)
// anywhere:  authConfig.get().googleLogin
```

Use an option for a small variant (a label, an allowed login method). If a variant has its own screens, API calls or state, it is a module.

## Public API

Everything a module wants others to use is exported from its `index.ts`: the factory as `default`, plus named exports (stores, route names, types, helpers, shared components). Everything else is private. Other modules and products import only `@/modules/<id>`.

## Talking to other modules

Dependencies point one way, along `requires`. There are three ways to interact:

1. **Import the public API** of a module you require, for example `useAuthStore` from `@/modules/auth`.
2. **Contribute** routes, navigation or copy. The shell and the router assemble the result; you do not import the shell.
3. **Hooks** invert a dependency. `auth` cannot import `workspace`, so `auth` exposes `onSessionEnded` and `workspace` subscribes:

   ```ts
   // workspace/index.ts, in setup
   onSessionEnded(() => useWorkspaceStore().reset())
   ```

   Create hooks with `createHook` from `@/core/module`.

4. **Registries** let a module offer a place that others plug into without being imported by it. Current ones: document sections (`document-manager`), template tabs (`template-manager`) and export editors by type (`template-export-manager`). `createRegistry` (from `@/core/module`) holds ordered entries; for example `document-manager` exposes `registerDocumentSection`, and the last wizard step renders whatever is registered. An optional module (for example e-mail sending) registers a component in its `setup`, and a product without it simply has no such section.

If two modules need each other, that is a design smell: extract what they share into a third module they both require, or invert one direction with a hook.

## Data modules and screen modules

Split a feature along what a product might want independently:

- **Data module**: types, API, store, pure logic, and reusable input components. No routes. Other modules (like the future form engine) can require it without pulling in screens.
- **Screen module**: routes, views and navigation on top of a data module.
- **Admin module**: management screens, mounted in the `admin` area and visible to masters only.

Dynamic lists follow this: `dynamic-list` (data) → `record` (workspace screens) and `dynamic-list-admin` (admin screens). The form engine is a data module in the same sense: the template builder and the document screens will require it.

## Current modules

| Module                       | Requires                                                       | Contributes                                                                                                                                                                                                                                                                                                                                                                                                 | Public API (selection)                                                     |
| ---------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `auth`                       | none                                                           | Login, register, recovery, complete profile, invitation, Google callback, profile; panel `requiresAuth`; account navigation; the account type (`free`…`administrator`, `isAtLeast`); the signed-in user as the shell's identity; guards; API token and 401 handling. Options: `identifiers`, `googleLogin`.                                                                                                 | `useAuthStore`, `AuthRoute`, `REDIRECT_QUERY`, `onSessionEnded`            |
| `workspace`                  | `auth`                                                         | `workspace` area, dashboard, overview navigation, the workspace as the shell's identity (name, logo), guard that loads the workspace.                                                                                                                                                                                                                                                                       | `useWorkspaceStore`, `WorkspaceRoute`                                      |
| `admin`                      | `auth`                                                         | `admin` area, master-only.                                                                                                                                                                                                                                                                                                                                                                                  | `adminOnly`                                                                |
| `dynamic-list`               | `auth`, `workspace`                                            | Data layer: list and field types, list and record API, cached store, field helpers, `DynamicListFieldInput`. Preloads lists. No routes.                                                                                                                                                                                                                                                                     | `useDynamicListStore`, `recordApi`, `DynamicListFieldInput`, field helpers |
| `form`                       | `dynamic-list`                                                 | Headless form engine: schema and answers model, rule-driven visibility, validation, labels, `useFormFill`, `FormItemInput`. No routes. See [Form engine](form-engine.md).                                                                                                                                                                                                                                   | `useFormFill`, `computeVisibility`, `validateForm`, `FormItemInput`        |
| `form-editor`                | `form`, `dynamic-list`                                         | Schema editing for the template builder: pure schema operations (steps, items, rules, signatures), validation, `useSchemaEditor`, bare `FormSchemaEditor`. No routes. See [Form engine](form-engine.md#editing-schemas).                                                                                                                                                                                    | `FormSchemaEditor`, `useSchemaEditor`, `validateSchema`                    |
| `template`                   | `form`                                                         | Data layer for workspace templates: types, status values and the template API (list, show, create, update, delete, publish, save form schema). No routes.                                                                                                                                                                                                                                                   | `templateApi`, `Template`                                                  |
| `template-export`            | `form`                                                         | Data layer for template exports: types, the export API (CRUD, schema load and save) and the PDF schema model and the PDF-template placement model (positions stored as fractions of the page): pure operations on sections, items and placements (consistent ordering, clause and remark numbering), key-to-id logic migration, save preparation, and the variable (mention) options and markup. No routes. | `exportApi`, `mentionHtml`, `mentionOptions`, PDF schema operations        |
| `record`                     | `workspace`, `dynamic-list`                                    | Record index and create/edit screens under `records/:list`; one navigation entry per active list, grouped under Records in the sidebar's lists section.                                                                                                                                                                                                                                                     | `RecordRoute`                                                              |
| `document`                   | `form`, `template`                                             | Data layer for documents: types, API (list, detail, create from template, update, delete, save form data, export previews and downloads) and the wizard's progress rules. No routes.                                                                                                                                                                                                                        | `documentApi`, `DOCUMENT_STEPS`, `progressAfter`                           |
| `start-here`                 | `auth`, `workspace`                                            | The Start Here page at `start` in the workspace area (welcome, a list of first actions, how-to videos) and the first entry of the main navigation. Option: `targets`, where each action leads, set by the product because the targets are other modules' routes.                                                                                                                                            | `StartHereRoute`, `inWorkspace`                                            |
| `dynamic-list-admin`         | `admin`, `dynamic-list`                                        | Master list management at `/admin/dynamic-lists`, fields manager and schema editor.                                                                                                                                                                                                                                                                                                                         | `DynamicListAdminRoute`                                                    |
| `export-pdf-editor`          | `form`, `template-export`, `template-export-manager`           | The editor for `pdf` exports: PDF settings, sections, items with variables and show/hide rules, signature selection. Content is edited as HTML with a variable picker until the rich-text editor arrives with the UI. Registers itself for the `pdf` type.                                                                                                                                                  | none                                                                       |
| `export-pdf-template-editor` | `form`, `template-export`, `template-export-manager`           | The editor for `pdf_template` exports: choose the source PDF (uploaded with the schema), place form fields and signatures on pages with numeric position, width, font size, alignment and background. Registers itself for the `pdf_template` type.                                                                                                                                                         | none                                                                       |
| `template-export-manager`    | `workspace`, `template`, `template-manager`, `template-export` | Adds an Exports tab to the template page (list, create, edit, delete) and the editor page at `templates/:id/exports/:exportId`, which loads, saves and guards unsaved changes. Offers a registry of editors by export type.                                                                                                                                                                                 | `TemplateExportRoute`, `registerExportEditor`                              |
| `template-manager`           | `auth`, `workspace`, `template`, `form`, `form-editor`         | Template list, create and detail screens under `templates` (details, form schema editor with an unsaved-changes prompt, publish). Navigation entry is shown to master users, as in the previous app.                                                                                                                                                                                                        | `TemplateRoute`                                                            |
| `document-manager`           | `workspace`, `template`, `form`, `document`                    | Document list, create (pick a public template) and the five-step wizard (details, fill, review, preview, document) under `documents`. Option: `fileNamePrefix`. Offers a registry other modules use to add sections to the last step.                                                                                                                                                                       | `DocumentRoute`, `registerDocumentSection`                                 |

Built in, outside `src/modules`: the **shell** (`src/app/shell`) provides the `public` and `panel` areas, home and 404; the **dev** module (`src/dev`) adds `/_dev/ui` in development only.

## Testing a module

- **Pure logic**: plain unit tests (`fields.test.ts`).
- **Composables and stores**: mock the module's `api.ts`.
- **Components**: mount with `@vue/test-utils` and a minimal i18n plugin.
- **Wiring**: boot the real product against a fake backend (`records.integration.test.ts`, `admin.integration.test.ts`): replace `http.defaults.adapter` from `@/core/api/client`, mount with `bootstrap(product)`, drive the router and the DOM.

The architecture and product tests pick a new module up automatically.
