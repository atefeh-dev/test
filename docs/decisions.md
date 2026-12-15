# Decisions

Short records of why the architecture looks the way it does. Each has the context, the decision and what it costs.

## 1. One codebase, several products

**Context.** Doclast and Zoonkan share most concepts, a single backend is developed continuously, and a Taxonomy product may follow. Separate repositories duplicate work and drift.
**Decision.** One repository. A new product is a folder in `src/products`.
**Consequences.** Shared fixes reach every product. The cost is discipline: boundaries must be enforced, or the codebase turns into one tangled application.

## 2. Compose modules at build time, not with runtime flags

**Context.** The previous approach shipped all code to every product and only switched features on or off. That bloats bundles and lets disabled code stay coupled.
**Decision.** A product's manifest imports the modules it wants; nothing else imports modules. Unimported modules never enter the bundle. Flags remain only for small variants.
**Consequences.** Real exclusion, verified by a production-build test. Differences larger than a flag must become modules.

## 3. Modules are factories with typed options

**Decision.** `export default function auth(options)` returns a definition; options are typed per module and set in the manifest.
**Consequences.** Product configuration is colocated with inclusion and type-checked. No global config registry or string keys.

## 4. Route areas and navigation contributions

**Decision.** The shell provides `public` and `panel`; modules declare further areas and contribute routes and navigation items. The shell renders contributions and knows no module.
**Consequences.** Modules never reference each other's URLs, and removing a module removes its routes and menu entries.

## 5. Hooks instead of reverse imports

**Decision.** When module B must react to A but A cannot know B, A exposes a hook (`onSessionEnded`) and B subscribes in `setup`.
**Consequences.** Dependencies stay one-directional. The cost is an implicit link, so hooks are part of the public API and documented.

## 6. Data modules are separate from screen modules

**Decision.** `dynamic-list` holds types, API, store and shared input components; `record` and `dynamic-list-admin` hold screens.
**Consequences.** The form engine can require the data without bundling record screens. More modules, but each is optional on its own.

## 7. Boundaries are enforced by tests and lint

**Decision.** ESLint gives editor feedback; `architecture.test.ts` checks every import against the layer matrix and each module's `requires`; product tests build the real bundle.
**Consequences.** A boundary break fails CI. Rules live in code, not in a wiki page that drifts.

## 8. Hash router by default

**Decision.** Hash history, switchable with `VITE_ROUTER_MODE=history`.
**Consequences.** URLs match backend-generated links today (invitations, Google callback). Switch once the backend links change.

## 9. Products are selected by Vite mode and an alias

**Decision.** `--mode <id>` sets the `@product` alias, `publicDir`, env file and output directory.
**Consequences.** One build command per product, per-product assets and env, and no runtime product detection.

## 10. The design system incubates inside the repository

**Decision.** `src/ui` is isolated and written as if it were a package; extraction happens at a milestone.
**Consequences.** No publishing pipeline before there is anything to publish, and a cheap move later because the boundary already holds.

## 11. Design-system styles live in cascade layers

**Decision.** `@layer ui.tokens, ui.base, ui.components`; product themes are unlayered.
**Consequences.** Products override anything without specificity battles. Requires modern browsers with layer support.

## 12. No UI framework

**Decision.** No component library is imposed; the team builds its own components, styles and tokens.
**Consequences.** Full control over RTL, Persian typography and branding, at the cost of building the components.

## 13. Locale, direction, calendar and theme are runtime settings

**Decision.** They live in one store and are applied to `<html>`. Direction is derived from the locale. Products supply defaults.
**Consequences.** Users switch language and theme without a rebuild, and components rely on attributes rather than configuration.

## 14. Views are bare until the design arrives

**Decision.** Logic lives in composables; views are unstyled semantic HTML.
**Consequences.** Functionality can be built and tested now; design swaps templates later without touching logic.

## 15. The API client has no UI in it

**Decision.** The client returns data, throws `ApiError` and signals session expiry through a hook. Messages are shown by views.
**Consequences.** Errors are shown once, consistently, and the client is trivially testable with a fake adapter.

## 16. Form behavior is a pure function of schema and answers

**Context.** The previous engine mutated visibility state incrementally and depended on which group was edited last, so the same answers could produce different visibility.
**Decision.** `computeVisibility(schema, answers)` recomputes everything from scratch. Answers are updated immutably; the fill composable only holds the current answers and navigation progress.
**Consequences.** Behavior is deterministic and testable without UI, and screens (document wizard, public form, builder preview) share one implementation. Recomputation on each change is cheap for realistic form sizes.

## 17. Editing a form schema is a separate module from filling a form

**Context.** Filling forms is needed by documents and public forms; editing schemas is needed only by the template builder.
**Decision.** `form` holds the model and the fill engine; `form-editor` holds the schema operations, validation and editor components; `template` holds the template data and API; `template-manager` holds the screens.
**Consequences.** A product that only generates documents does not ship the builder. The cost is four modules for one feature area, each with a clear reason to be optional.

## 18. Optional sections of a screen are contributed through registries

**Context.** The last step of the document wizard offers e-mail sending in the previous app, but a product may not support it (it depends on a mail capability that not every product has).
**Decision.** `document-manager` owns a registry of sections for that step. Modules such as a future `document-email` register a component in `setup`; the step renders whatever is registered.
**Consequences.** The wizard does not import optional features, and a product without them ships none of their code. The contract is the component's props (`documentId`, `instanceId`).

## 19. Wizard progress is local state and sequential

**Context.** The previous wizard kept progress in several global stores and updated it without waiting for the server.
**Decision.** `useDocumentWizard` holds the loaded document, step and progress locally; progress only moves forward, and each step change waits for the save it depends on.
**Consequences.** No state leaks between documents, failures are shown where they happen, and the rules are plain functions in `src/modules/document/wizard.ts`.

## 20. Export editors plug in by export type

**Context.** A template has exports of different kinds (a PDF built from sections, a PDF with fields placed on a source file). Each kind has its own editor, and products may support only some.
**Decision.** `template-export-manager` owns the page that loads and saves an export's schema and a registry of editors keyed by export type. Each editor is its own module (`export-pdf-editor`) that registers in `setup`. An editor is a component with the props `schema`, `formSchema` and `exportInfo`, and it emits `update:schema`; the page owns saving and the unsaved-changes prompt.
**Consequences.** Adding an export type means adding a module. A product ships only the editors it includes, and the page never imports an editor.

## 21. Rich text is content in a documented format, edited behind a component

**Context.** Export content is HTML with variable placeholders ("mentions") that the backend renders. The previous app edited it with a rich-text library.
**Decision.** The mention markup is generated by one function that is covered by a test written against the exact output of the previous editor. The editing component takes and returns HTML plus a list of variables, so its implementation can change without touching the schema logic. Until the design system exists it is a plain text area with a variable picker.
**Consequences.** Existing content stays valid, and a rich-text implementation can replace the text area later without changing the data model.

## 22. Placement on a PDF is modelled first and drawn later

**Context.** The previous editor for exports that place fields on an uploaded PDF drew the pages with a PDF renderer and let users drag fields. That surface depends on a rendering library and on the interface design, neither of which exists yet.
**Decision.** The model (positions as fractions of the page, size and alignment limits, page limits, legacy field-id resolution, what is sent when saving) is implemented and tested now, with a numeric editor on top. The drag-and-drop surface will be a component of the design system that uses the same operations and supplies the page count.
**Consequences.** The export type works end to end today and the data stays valid. One known gap: when a new file is uploaded the page count is not sent, because it needs the PDF to be read in the browser.

## 23. Icons come from one icon set, behind one component

**Context.** The sidebar and the components after it need icons, and `src/ui` was meant to depend on `vue` alone. Hand-copying SVG paths into the design system would duplicate a third party's data and drift from it.
**Decision.** `src/ui` may depend on `vue` and `@phosphor-icons/vue`, and only `UiIcon/icons.ts` imports the latter. Components use `UiIcon` with a name from that registry. Whether a glyph mirrors in right-to-left lives in the registry (`DIRECTIONAL`), not at each call site.
**Consequences.** Swapping the icon set is a change to one file, and the architecture test fails if anything else imports it. The cost is that `ui` is no longer dependency-free, which matters when it is extracted: the package lists the icon set as its dependency.

## 24. The shell's layout is the Figma grid, and its regions come from navigation

**Context.** The panel had a bare header and `main`. The design defines a 12-column grid with a 32 px safe area and 24 px gutters, and the content width depends on whether the sidebar is expanded (272 px), collapsed (60 px) or collapsed with a submenu (60 + 264 px).
**Decision.** The grid and the three widths are tokens, and `UiAppLayout` applies them once, so columns are simply what the sidebar leaves. The shell fills the sidebar only from navigation items, which now carry an `icon`; it cannot import a module. The collapsed state lives in the settings store.
**Consequences.** A module gets a place in the sidebar by contributing an item, with no layout code. The collapsed rail is the Figma frame's 60 px (14 px padding and a 1 px border leave a 31 px content column) and the rail plus submenu is 324 px. They are `--ui-layout-*` tokens, so changing either is one value. A Management entry replaces the always-visible admin links, and admin pages appear in the submenu.

## 25. Sizes are authored in px and emitted in rem

**Context.** The design system hard-coded px in tokens and components, so the interface ignored the user's browser font size. The Figma file is in px, and values are read straight off it.
**Decision.** Sizes are written in px and converted at build time by `px-to-rem()` (`src/ui/styles/_functions.scss`, 16px root), in the tokens, the type styles and any component value that is not a token. Hairlines (borders, outlines, 1px nudges, shadows) and the pill radius stay in px, and borders use `--ui-stroke-sm`. `src/ui/styles/styles.test.ts` fails on a stray px size or on a `var(--ui-…)` that no token defines.
**Consequences.** At the default font size nothing changes, and the whole interface scales when the user raises it. A value is still copied from Figma as it is. `UiAvatar`'s numeric `size` prop is set from JS and is still in px.

## 26. The sidebar shows the design's states from navigation, and the account type gates them

**Context.** The sidebar's designed states (the brand-colored entry point, counts and "Limited"/"New" badges, rows without a page, a group of records, a profile in the footer, the administration submenu) lived only in the `UiSidebar` demos, with labels written in `src/ui`. The shell rendered a flat list, so no product could show them, and `PanelLayout` never rendered `AdminPanel`, which decision 24 and its test describe. The shell also cannot import a module, so it could not know who was signed in.
**Decision.** Navigation items may carry what the design needs: `section` (`primary`, `product`, `pinned`, `lists`), `tone: 'brand'`, `badge()`, `list` (a row that only opens the sidebar) and `dot()`. Items of the `lists` section that share a `group` are drawn as one `UiSidebarGroup`. A module contributes `identity()` (the user's name and role, the workspace's name and logo) and the shell reads it with `useIdentity()`. The footer is `UiSidebarProfile`: the first account entry with a page is the profile link, and account entries that only do something (sign out) become icon buttons next to Administration. Inside the admin pages the rail is always narrow, the page navigation's button opens and closes the submenu, and the submenu starts with the account header. The page navigation names the workspace (with its logo) and offers Guide and Ask on every page. `User.account_type` (`free`, `lite`, `pro`, `business`, `administrator`) and `useAuthStore().isAtLeast()` let a module gate an item through its `visible()`.
**Consequences.** A module expresses any state of the design by contributing an item, and the shell stays free of module code. `account_type` and the workspace's `logo_url` are fields the backend has to send; until it does, the entries they gate stay hidden and the brand falls back to an icon. The mocked app (`npm run dev:mock`) defines Ali Hariri's account type and adds stand-ins for the entries no module builds yet (Notifications, Forms, Pinned, Binders...), so every plan can be previewed.

## 27. The administration submenu follows the playground: the rail keeps its own state

**Context.** Decision 26 made the rail always narrow inside the admin pages and let the page navigation's button open and close the submenu, with one flat list of pages. The playground's Administrator frame, which is the design, does neither: the rail keeps the state the user gave it, the Administrator button opens the submenu, and the submenu has an account header, a section switcher and a title and description per section.
**Decision.** The shell reproduces the playground frame from the same `UiSidebar*` parts and adds no second implementation. The page navigation's button collapses the rail only, in the admin pages too. The Administrator button in the rail's footer toggles the submenu and, while it is open, turns the rail `monochrome`. The submenu is `AdminPanel`: `UiSidebarAccount`, `UiSegmentedControl`, `UiSidebarHeading`, a divider and the section's pages. The section of a page is the `group` of its item. Opening an admin page opens the submenu.
**Consequences.** Rail and submenu together can be 536 px wide (272 + 264), so a page has less room than with the narrow rail. The mocked app adds stand-ins for the admin pages the design shows (`src/dev/mock/preview.ts`), as it does for the main entries; a module that builds a page replaces its entry. Decision 26's rule for the admin pages is superseded; its other rules stand.

## 28. An arrangement that switches while the sidebars move is softened, not animated

**Context.** The rail and the submenu animate their width, and the page follows in every frame. Pages also rearrange by their own width (Start Here from two columns to one at 1100px, `UiAppLayout` into one column below 1024px). Opening the submenu at 1440px made the Start Here sections jump across the page in one frame. The rail's badges also disappeared and its dots appeared in the first frame of a motion that lasts 300ms.
**Decision.** Quiet over spectacular. The steps stay where they are, in the styles, and nothing is made to travel: a first attempt that glided the boxes from their old place to the new one moved too much and competed with the sidebars. `useLayoutSettle` (`ui/composables`) fades the boxes in over the fast duration when the arrangement the page names changes, with `opacity` only. The rail's trailing content and indicator dot use `Transition` with fades, so they leave and enter with the width and not before it. Everything is skipped or cut to the reduced duration under `prefers-reduced-motion`.
**Consequences.** The page still answers to its own width, and the settle only follows. A page that rearranges itself by width adds `useLayoutSettle` with its boxes and a way to read its arrangement. Nothing here animates layout properties.

## 29. Persian typography is a token, and the playground's Persian lives in one place

**Context.** Persian text needs its own typeface, and the playground's fa frames showed English demo strings in an RTL box, so they could not show Persian typography. A first version translated in three places: keys in the core locale that nothing read, a table beside the sidebar demos that passed a `locale` prop through seven demos (and onto every other demo's root element), and a second table that rewrote the DOM.
**Decision.** `--ui-font-family-persian` is a token; `:lang(fa)` sets `--ui-font-family-current`, which the base and the typography styles read with the Latin family as the fallback. The font files are a product concern and are loaded in `products/doclast/fonts.ts`. The playground translates in one place, `src/dev/persianDemoText.ts`, applied to the fa frames by the `v-localize-fa` directive, so `ui` and its demos stay free of i18n. The mocked sidebar's stand-ins are captioned by `sidebar.*` keys of the core locale (the `label` the navigation contract has), so the mocked app is Persian too; the keys nothing used are gone.
**Consequences.** Demo copy that mirrors a page (Start Here) exists in the page's locale file and in the playground table, and the two are kept in step by hand. A badge caption cannot take a parameter, so `6 New` and `12 New` stay literal.
