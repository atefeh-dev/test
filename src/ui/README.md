# UI incubator

The design system lives here until it is extracted into its own package. It is written as if it already were one.

## Rules

- Imports **nothing** from the application: relative imports only. Its only dependencies are `vue` and the icon set `@phosphor-icons/vue`, which only `UiIcon` uses. No router, store, i18n, API or domain terms.
- Text comes through props and slots, never translation keys.
- Direction, language and theme come from the environment: `lang`, `dir` and `data-theme` attributes. Use CSS logical properties and `start`/`end` placement.
- Every component is public only through `src/ui/index.ts`. The rest of the app imports `@/ui`.
- Domain components do not belong here. They live in the module that owns them.

## Conventions

- Components: `Ui` prefix, one folder each (`UiButton/UiButton.vue`, `UiButton.demo.vue`, `UiButton.test.ts`, `index.ts`).
- Styles: non-scoped BEM with the `ui-` block prefix, only semantic tokens, wrapped in `@layer ui.components { … }` so any app style overrides them without specificity fights.
- Tokens: CSS custom properties prefixed `--ui-`. Primitives (`--ui-color-violet-600`) feed semantic tokens (`--ui-color-action-primary`). Components use semantic tokens only.
- Add values to the maps in `styles/tokens/_primitives.scss` and `_semantic.scss`; `emit.vars` turns them into custom properties. Dark values go in `$dark`, and `[data-theme]` works on any element, not just `:root`.
- Products override semantic tokens in their own `theme.scss` (unlayered, so it always wins).
- Behavior that other UIs may want to reuse goes into exported composables.

## Playground

`npm run dev`, then open `/_dev/ui`. Each `*.demo.vue` file is discovered automatically and shown in four frames: fa/RTL and en/LTR, light and dark. A component is not done until it looks right in all four.

## Extracting

When a project outside this codebase needs it, or the first vertical slice has shipped:

```bash
git subtree split --prefix=src/ui -b design-system
```

Then add the library build, playground and CI in the new repository and publish. This codebase switches its `@/ui` imports to the package through an alias.
