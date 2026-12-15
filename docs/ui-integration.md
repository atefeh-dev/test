# UI integration

The UI layer is being built after the foundational modules. This document describes where things stand and how the design system and the real interfaces will plug into core and modules without changing the architecture.

## Where things stand

- **Module views are bare**: semantic HTML, no classes, no styling, no UI library. All behavior is in composables. They are placeholders for the real interfaces.
- **`src/ui` is the design-system incubator**: isolated, with layered styles, tokens taken from the Figma library, formatting utilities, a first set of components (icon, avatar, badge, button, status dot, segmented control, visually-hidden helper, the sidebar, the page layout and navigation, and the building blocks of the Start Here page: section header, action list and media item; and the sidebar's profile and account header) and a playground at `/_dev/ui`. Its rules are in `src/ui/README.md`.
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

Tokens are CSS custom properties prefixed `--ui-`, in two layers: primitives (`--ui-color-violet-600`) feed semantic tokens (`--ui-color-brand-primary`). Components read colors from the semantic layer only. The spacing, radius, stroke and motion scales are primitives that components read directly. Sizes are authored in px and emitted in rem (`px-to-rem()` in `src/ui/styles/_functions.scss`), so they follow the user's font size; hairlines stay in px.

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

The panel layout (`src/app/shell/PanelLayout.vue`) composes the page from contributed navigation and knows no module:

- **`UiAppLayout`** (in `ui`) is the page: optional `banner` and `header` slots across the full width (the header is where `UiPageNavigation` goes, so the sidebar starts below it), then a sidebar slot and a content area that is the Figma grid (at 1440px: 272px sidebar, 32px safe area, 12 columns of 70px, 24px gutters). `UiAppBanner` is the banner: its `status` and `variant` are unions with one member each so far, and a new Figma state is a union member plus a block of values in its style. The grid is made of tokens (`--ui-layout-columns`, `-gutter`, `-safe-area`, and the widths of the sidebar, the collapsed sidebar and the submenu). The sidebar takes its width, the columns share the rest, and a page spans all 12 columns unless it places itself with `grid-column`. A new page never redraws the grid. When the expanded rail and the submenu are both open and the screen is 1024px wide or less, `UiAppLayout` stacks them: one column, the rail over the submenu, each full width, then the page, and the window scrolls as a whole with the header kept at the top. Pages do not depend on the screen for this: a page that must adapt answers to its own width with a container query on its root (Start Here does, in steps at 1100, 640 and 480px), so it fits whatever the sidebars leave it. Their width is animated (the rail and the submenu ease over 320 to 360ms) and the page lays out again in every frame, so an arrangement that switches in one frame (two columns to one, or the stack above) is softened with `useLayoutSettle`: the boxes fade in over the fast duration, with `opacity` only and no travel. `UiAppLayout` and Start Here use it; a new page that rearranges itself by its width does the same. It honors `prefers-reduced-motion`.
- **`AppSidebar`** renders the `main` items, with the `account` items and an Administrator button (shown when there are `admin` items) at the bottom, as a `UiSidebar`. Collapsed or expanded is `useSettingsStore().sidebarCollapsed`, saved with the other settings, in the admin pages too.
- **The submenu** is the playground's Administrator frame (`UiSidebar/demo/AdministratorShowcase.vue`) made of contributed items. When there are `admin` items the rail sits in a `UiSidebarLayout` beside `AdminPanel`: the account header, a `UiSegmentedControl` for the sections (Accounts, Product, System), the section's title and description, and its pages. The Administrator button opens and closes it, and the rail is neutral (`monochrome`) while it is open; the page navigation's button only collapses the rail, as everywhere else. Opening an admin page opens the submenu on that page's section. A page joins a section through the `group` of its item (`nav.accounts`, `nav.product`, `nav.system`); a page with no group goes to System.
- **`NavEntry`** is the one place that turns a contributed item into a `UiSidebarItem` (router link or action button, translated caption, current page). The current page is the most specific item whose route covers the URL.
- Modules keep contributing navigation items; nothing in a module changes when the layout does. The same applies to the authentication layout.

## The sidebar

There is one sidebar in the codebase: the `UiSidebar` family in `src/ui/components/UiSidebar`. Its parts (header, item, group, section, panel, …) take slots and plain props, know no module and no router, and are public through `@/ui`.

- **The collapsed state has one owner.** `UiSidebar` takes `collapsed` and provides it to its parts, which switch to their icon-only form (the label stays in the DOM, collapsed to no width, so it remains the accessible name). A caller never repeats that condition on a part.
- **Lists open the sidebar.** A list row (`variant="list"`: Pinned, Binders, Financials) and a group (Records) clicked in the collapsed rail ask the sidebar to open: `UiSidebar` emits `update:collapsed` with `false` and the owner of `collapsed` (the settings store in the app) applies it. The parts never change the state themselves.
- **The pill matches its row.** It copies the row label's type and takes the icon's color from the part's `--_icon`, so a hovered row's text and icon are one color and the size is the row's expanded size.
- **The submenu opens by width only.** `UiSidebarPanel` stays mounted and takes `open`: it animates just its own width (the sidebar's expand timing) while its content keeps full width and is clipped, so nothing reflows and a quick toggle reverses smoothly. A closed panel is `inert`.
- **One toggle.** `UiSidebarToggle` is the single collapse/expand button, and `UiPageNavigation` is where it sits: the same button collapses the sidebar and, once collapsed, expands it again, so focus is never lost. The sidebar itself has no toggle. A place that needs another size or color restyles it from its own rule.
- **Footer controls.** `UiSidebarIconButton` is the icon-only footer button (sign out, administration). It owns its hover/active glyph (`duotone`) and, when collapsed, its label pill, so a caller passes only `icon`, `label` and `active`. A trigger with no label element (an avatar link) marks itself with `data-ui-sidebar-pill-host` while its pill is shown, so the pill does not cover its icon.
- **Links.** `UiSidebarItem` renders an `a` when it has an `href`, else a `button`. Pass `as` (for example the resolved `RouterLink`) for router links, so `ui` does not import vue-router.
- **Icons** come from the `UiIcon` registry, which also decides which glyphs mirror in right-to-left.
- **Widths** (272 px expanded, 60 px collapsed, 264 px submenu) are layout tokens taken from the Figma grid, read by the parts. They are not repeated in any component.
- **Motion** (the expand and collapse durations and easings) is made of `--ui-motion-*` tokens. The sidebar's width and the labels and rows inside it animate together, so they read the same tokens instead of repeating the numbers.
- **No second sidebar.** The shell composes these parts and feeds them navigation items. A module contributes navigation items; it never renders its own sidebar. The files in `UiSidebar/demo` only reproduce the Figma frames for the playground and are not a starting point for real screens.

## Reusing behavior

Interaction logic that several components share (open/close state, focus handling, list selection) is exported from `ui` as composables, so a module can build a custom interface with the same behavior. Complex accessible widgets (dialogs, selects, popovers) can use an unstyled headless library for behavior only, styled with our own SCSS and tokens, when the first one is needed.

## Done means done in four frames

Every component has a `*.demo.vue` next to it. The playground shows it in four frames at once: fa/RTL and en/LTR, each in light and dark. A component is not finished until it looks and behaves correctly in all four. The demos hold plain English strings, because `ui` has no i18n; the fa frames show them in Persian (and in Vazirmatn, the Persian typeface) through one dev-only table, `src/dev/persianDemoText.ts`, which the playground applies to what each fa frame renders. A demo that mirrors a page keeps the table in step with the page's own locale file by hand.

## Extraction

When a project outside this codebase needs the design system, or the first vertical slice has shipped:

```bash
git subtree split --prefix=src/ui -b design-system
```

Add the library build, playground and CI to the new repository, publish it, and point `@/ui` at the package with an alias. Nothing else changes, because every consumer already imports `@/ui`.

## What not to put in `ui`

API calls, stores, router usage, translation keys, product names, domain vocabulary (workspace, record, document) and anything that needs a module. If it does, it belongs in a module.
