# UI integration

The UI layer is being built after the foundational modules. This document describes where things stand and how the design system and the real interfaces will plug into core and modules without changing the architecture.

## Where things stand

- **Module views are bare**: semantic HTML, no classes, no styling, no UI library. All behavior is in composables. They are placeholders for the real interfaces.
- **`src/ui` is the design-system incubator**: a small, isolated foundation with the structure, but no design values yet: layered styles, empty token maps, formatting utilities, one reference component (`UiVisuallyHidden`), and a playground at `/_dev/ui`. Its rules are in `src/ui/README.md`.
- **Products can theme it** through `src/products/<id>/theme.scss`.

No UI framework is used or imposed. Components, styles and tokens are built here.

## How the layers relate

```mermaid
flowchart LR
    M["modules<br/>views + domain components"] -->|"import { UiButton } from '@/ui'"| U["ui<br/>generic components + tokens"]
    S["app shell<br/>layouts"] -->|"@/ui"| U
    C["core"] -->|"@/ui (formatting, types)"| U
    U -.->|"never imports"| M
```

`ui` never imports anything from the application. Modules and the shell import UI components through `@/ui` only.

- **Generic** pieces (button, input, field, modal, table, layout primitives) live in `ui`, are built just in time as screens need them, and know nothing about domain concepts.
- **Domain** components (the dynamic-list field editor, a record table) stay in their module and are composed from `ui` components.

## The environment contract

`syncSettings` (`src/core/settings/sync.ts`) puts three attributes on `<html>`:

| Attribute    | Source                                   | Used for                      |
| ------------ | ---------------------------------------- | ----------------------------- |
| `lang`       | locale setting                           | typography, `:lang(fa)` rules |
| `dir`        | derived from the locale (`rtl` for `fa`) | layout direction              |
| `data-theme` | theme setting                            | token set (`light`, `dark`)   |

Components read nothing else from the environment. The playground overrides these attributes on individual frames, which is why token selectors target `[data-theme]` on any element and not only `:root`.

Component rules that follow from this contract:

- CSS logical properties and `start`/`end` placement; no `left`/`right`.
- Directional icons mirror under `dir="rtl"`.
- User-entered text uses `dir="auto"`; email, phone and URL fields are forced LTR.
- Text comes through props and slots, never translation keys; `ui` has no i18n dependency.
- Dates and numbers take the calendar and locale as inputs (Jalali and Gregorian are supported from the start).

## Theming per product

Tokens are CSS custom properties prefixed `--ui-`, in two layers: primitives (`--ui-color-violet-600`) feed semantic tokens (`--ui-color-action-primary`). Components use semantic tokens only.

- Values are authored in `src/ui/styles/tokens/_primitives.scss` and `_semantic.scss` as Sass maps; `emit.vars` turns them into custom properties. Dark values go in `$dark`.
- UI styles sit in cascade layers (`ui.tokens`, `ui.base`, `ui.components`). A product's `theme.scss` is unlayered, so it overrides any token or component rule without specificity fights or `!important`.
- Brand colors, fonts and radii are therefore product concerns, expressed as token overrides. No component knows which product it is in.

## Replacing a bare view

Because logic is in composables, a view migration touches only the template:

```vue
<!-- today -->
<form @submit.prevent="submit.run()">
  <DynamicListFieldInput v-for="field in fields" :key="field.id" v-model="values[field.key]" :field="field" />
  <button type="submit" :disabled="submit.loading.value">{{ t('button.create') }}</button>
</form>

<!-- after: same composable, design-system pieces -->
<UiForm @submit="submit.run()">
  <DynamicListFieldInput v-for="…" />     <!-- internally UiField + UiInput / UiSelect -->
  <UiButton type="submit" :loading="submit.loading.value">{{ t('button.create') }}</UiButton>
</UiForm>
```

Steps for a screen: build or reuse the `ui` components it needs (with playground demos), swap the template, keep the composable and its tests unchanged, and extend the integration test if selectors changed.

## Layouts and the shell

The panel layout (`src/app/shell/PanelLayout.vue`) already renders navigation from data: `useNavigation('main' | 'admin' | 'account')` returns resolved items (`label` or `text`, `to`, `action`). When the real layout arrives:

- A layout component in `ui` (header, sidebar, content region) takes slots and plain props; it knows no module and no router.
- `PanelLayout.vue` composes it and passes the navigation items in. Links are rendered by resolving `RouterLink` at runtime, so `ui` does not import vue-router.
- Modules keep contributing navigation items; nothing in a module changes when the layout does. The same applies to the authentication layout.

## Reusing behavior

Interaction logic that several components share (open/close state, focus handling, list selection) is exported from `ui` as composables, so a module can build a custom interface with the same behavior. Complex accessible widgets (dialogs, selects, popovers) can use an unstyled headless library for behavior only, styled with our own SCSS and tokens, when the first one is needed.

## Done means done in four frames

Every component has a `*.demo.vue` next to it. The playground shows it in four frames at once: fa/RTL and en/LTR, each in light and dark. A component is not finished until it looks and behaves correctly in all four.

## Extraction

When a project outside this codebase needs the design system, or the first vertical slice has shipped:

```bash
git subtree split --prefix=src/ui -b design-system
```

Add the library build, playground and CI to the new repository, publish it, and point `@/ui` at the package with an alias. Nothing else changes, because every consumer already imports `@/ui`.

## What not to put in `ui`

API calls, stores, router usage, translation keys, product names, domain vocabulary (workspace, record, document) and anything that needs a module. If it does, it belongs in a module.
