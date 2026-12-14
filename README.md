# Platform Frontend

One codebase, several products. Each product is a build that includes only the modules it needs. Vue 3 · TypeScript · Pinia · vue-router · vue-i18n · SCSS · Vite.

```bash
npm install
npm run dev                 # Doclast; UI playground at /_dev/ui
npm run dev:mock            # Doclast with a mocked API: no backend, no .env, signed in as Ali Hariri
                            # (an administrator; add ?plan=free|lite|pro|business to the address)
npx vite --mode <id>        # any other product under src/products
npm run build               # type-check, then build every product into dist/<id>
npm test                    # unit, architecture, bundle-content and docs tests
npm run lint
```

## In one minute

```
src/
  ui/         design-system incubator (isolated; extracted later)
  core/       platform runtime: module system, api client, settings, i18n
  modules/    features, one folder each: auth, workspace, admin, dynamic-list, form, form-editor, template, record, dynamic-list-admin, template-manager, template-export, template-export-manager, export-pdf-editor, export-pdf-template-editor, document, document-manager
  app/        the shell: bootstrap, panel layout, home and 404
  products/   one folder per product: manifest, theme, assets
```

A **product** lists the modules it includes and configures them:

```ts
export default defineProduct({
  id: 'doclast',
  name: { en: 'Doclast', fa: 'داک‌لست' },
  defaults: { locale: 'en', calendar: 'gregorian', theme: 'light' },
  modules: [
    auth({ googleLogin: true }),
    workspace(),
    admin(),
    dynamicList(),
    record(),
    dynamicListAdmin(),
  ],
})
```

Only the manifest imports modules, so a module a product does not list never ships in its bundle. Boundaries between layers and modules are enforced by ESLint and by tests that read every import and build the real bundle.

## Documentation

Start with [`docs/README.md`](docs/README.md):

- [Architecture](docs/architecture.md): mental model, layers, boot sequence, data flow
- [Modules](docs/modules.md): anatomy, contributions, how modules talk, current inventory
- [Products](docs/products.md): selecting and configuring modules, builds, adding a product
- [Dependency rules](docs/dependency-rules.md): the import matrix and how it is enforced
- [Workflow](docs/workflow.md): adding modules and screens, conventions, testing, review checklist
- [UI integration](docs/ui-integration.md): how the design system and real interfaces plug in
- [Form engine](docs/form-engine.md): schema, answers, visibility rules, validation
- [Decisions](docs/decisions.md): why things are the way they are

The design-system rules are in [`src/ui/README.md`](src/ui/README.md).
