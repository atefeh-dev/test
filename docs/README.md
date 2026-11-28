# Documentation

One frontend codebase serves several products. Each product is a build of the same code that includes only the modules it needs. These documents explain how that works and how to work inside it.

## Reading order

1. [Architecture](architecture.md): the mental model, layers, and how the app boots.
2. [Modules](modules.md): what a module is, what it can contribute, how modules talk to each other, and the current module inventory.
3. [Products](products.md): how a product selects and configures modules, how builds work, how to add a product.
4. [Dependency rules](dependency-rules.md): who may import whom, and how the rules are enforced.
5. [Workflow](workflow.md): day-to-day development, step-by-step recipes, conventions, testing, review checklist.
6. [UI integration](ui-integration.md): how the design system and the real interfaces will plug into core and modules.
7. [Form engine](form-engine.md): the schema, answers, visibility rules and validation behind templates and documents.
8. [Decisions](decisions.md): why things are the way they are.

## Where do I put…?

| I want to…                                                            | Do this                                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Add a feature with its own screens, API calls or state                | Create a module (`src/modules/<id>`), see [Workflow](workflow.md#adding-a-module)                      |
| Make an existing product include or configure a module                | Edit its manifest, `src/products/<id>/product.ts`, see [Products](products.md)                         |
| Vary behavior slightly per product (a label, an allowed login method) | Add a typed option to the module and set it in the manifest                                            |
| Share data or logic between two modules                               | Put it in a data module that both `require`, see [Modules](modules.md#data-modules-and-screen-modules) |
| React to something in another module without importing it             | Expose a hook from that module, see [Modules](modules.md#talking-to-other-modules)                     |
| Add a reusable visual component                                       | `src/ui`, see [UI integration](ui-integration.md)                                                      |
| Add a page to the panel navigation                                    | Contribute a navigation item from your module                                                          |
| Add a brand-specific color or font                                    | The product's `theme.scss`                                                                             |
| Call the backend                                                      | A typed function in the module's `api.ts` using `api` from `@/core/api`                                |
| Add copy                                                              | The module's `locales/en.json` and `fa.json`, both languages                                           |

## Commands

```bash
npm run dev        # Doclast dev server; the UI playground is at /_dev/ui
npm test           # unit, architecture and bundle-content tests
npm run lint       # ESLint, including layer boundaries
npm run typecheck  # vue-tsc over app, tests and config
npm run build      # type-check, then build every product into dist/<id>
```
