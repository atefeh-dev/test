# Form engine

The `form` module (`src/modules/form`) is the headless engine behind templates, documents and public forms. It knows how to interpret a form schema, hold a user's answers, decide what is visible, validate, and move through steps. It has no routes and no store; screens use it through `useFormFill`.

## Data model

**Schema** (`FormSchema`, served with a template version):

- `steps`: ordered; a step can be `repeatable` (the user can add several groups) or `hide: true` (hidden unless a rule reveals it).
- `items`: belong to a step; each has a `type`, a `key`, a `title` (which may contain `{other_key}` variables) and `meta` specific to the type.
- `logic`: rules, `{ source, conditions: [{ compare, value, actions: [{ type, target }] }] }`. Schemas that carry rules on `item.logic` instead are still understood.
- `signatures`: carried through unchanged.

**Answers** (`FormAnswers`) are what is saved: a list of **groups**, each `{ group_id, step_id, order, items: [{ item_id, value, label?, date?, parameters? }] }`. A non-repeatable step has one group; a repeatable step has one per repetition. `label` stores the display text of a chosen list option or record, `date` the payment date, `parameters` extra values of a chosen record.

## Visibility rules

`computeVisibility(schema, answers)` returns `hiddenSteps` and, per group, `hiddenItems`. It is a pure function; nothing is stored between calls.

For every step and every item in every group:

1. Collect the rules whose actions target it and whose source is allowed to affect it.
2. A rule matches when its source item's value satisfies the condition (`eq` or `neq`).
3. If any matching action **shows** the target, it is visible; otherwise if any **hides** it, it is hidden; otherwise its own `hide` property decides (default visible). **Show wins over hide.**

Which source may affect which target:

| Source in           | Target                                  | Allowed                  |
| ------------------- | --------------------------------------- | ------------------------ |
| any step            | a step                                  | yes                      |
| non-repeatable step | an item in a non-repeatable step        | yes                      |
| non-repeatable step | an item in a repeatable step            | no                       |
| repeatable step     | an item in a non-repeatable step        | yes                      |
| repeatable step     | an item in the **same** repeatable step | yes, evaluated per group |
| repeatable step     | an item in another repeatable step      | no                       |

Which value is compared:

- Same repeatable step: the value in the group being evaluated.
- A repeatable source affecting a step or non-repeatable item: it matches if **any** group matches.
- A non-repeatable source: the value in its single group.
- No answer yet: the item type's default (`false` for checkboxes, otherwise empty).

Comparison treats `true`, `1` and `'1'` as equal, and `false`, `0` and `'0'` as equal, because the backend stores checkboxes both ways.

## Validation

`validateStep` and `validateForm` return a list of issues (`required`, `minlength`, `maxlength`, `min`, `max`, `min_payment`) with the step, group and item. Hidden steps and hidden items are skipped. Empty optional values are valid. A required checkbox must be ticked. Issue codes map to translations under `form.validation.*`.

## Labels

`processLabel` replaces `{key}` in an item's title with another item's answer: from the same group inside a repeatable step, otherwise from the first group of the referenced step. Unknown variables and variables without an answer yet stay as written.

## Using it

```ts
const fill = useFormFill(() => template.schema, savedAnswers)

fill.currentStep.value // the step being filled
fill.groupsFor(stepId) // groups of a step
fill.itemsFor(stepId, groupId) // visible items for that group
fill.labelFor(item, groupId) // title with variables resolved
fill.setValue(groupId, itemId, value, { label, date })
fill.continueStep() // validates the step, then moves on: { ok, finished } | { ok: false, issues }
fill.validateAll() // issues for the whole form
fill.toPayload() // answers ready to save
```

`FormItemInput` renders one item in bare HTML for all eight types and reports changes as `change(value, metadata?)`. Wire it as `@change="(v, m) => fill.setValue(groupId, item.id, v, m)"`.

Progress follows the previous behavior: with no saved data only the first step is reachable; with saved data every step is reachable and completed. Continuing past a step marks it completed and makes the next visible step reachable. If logic hides the current step, the fill moves to the nearest visible one.

## Extending it

Everything type-specific lives in registries, so adding a field type or operator is additive:

- **Item type**: add the type to `FORM_ITEM_TYPES` and the `FormItem` union (`types.ts`), add an entry to `ITEM_TYPES` (`item-types.ts`) with its default value, emptiness and normalization, add its rules to `validation.ts`, and add a branch to `FormItemInput.vue`. Types that are variants of an existing one (an email field is text with a format) can reuse its registry entry.
- **Operator**: add it to `LogicCompare` and `COMPARATORS` (`logic.ts`).
- **Action**: add it to `LogicActionType`; actions end in `_step` or `_item`, which decides the kind of target.

The engine currently implements the contract the backend serves today: eight item types and the `eq` and `neq` operators.

## Differences from the previous implementation

- A step with `hide: true` can now be revealed by a `show_step` rule. Before, the hide property always won in the step list.
- Visibility no longer depends on which group was edited last; the same answers always give the same result.
- `{variable}` lookups inside a repeatable step use the item's id, as they do elsewhere; before, the key was used by mistake.
- Progress (reached and completed steps) is kept separately from the schema instead of being written onto it.

## Editing schemas

Editing is a separate module, `form-editor`, so products that only fill forms do not ship the builder.

- **Pure operations** (`src/modules/form-editor/schema.ts`): add, update, delete and move steps and items; replace the rules of an item; add, edit, delete and move signatures. All are immutable and return a new schema.
- **Cascades**: deleting an item removes the rules that use it as a source or a target; deleting a step also removes its items and their rules; the last step cannot be deleted. Rules left with no actions are dropped.
- **Normalization** (`normalizeSchema`): an empty or unusable schema becomes a valid one with a single step, and rules stored on items are moved into the schema's rule list.
- **Keys** are generated as `<type>_<n>` and kept unique, because `{key}` variables in labels refer to them.
- **Validation** (`validateSchema`): every item needs a label; keys must be unique; text length limits are whole numbers of at least 1 with max not below min; number min and max are numbers with max not below min.
- **`useSchemaEditor(initial)`** holds the schema, the selected step, the item being edited, issues and a `dirty` flag against the last saved state, and exposes the operations. `FormSchemaEditor` renders it in bare HTML; the template screens save with `getSchema()` and call `markSaved()`.

Signatures are edited as plain `type`, `value` and `label` fields for now. Their real selection experience belongs with the document and party-selection design.

## Review

`buildReview(schema, answers, visibility, labels)` turns the answers into rows for a read-only summary: visible steps that have groups, their groups in order, and the visible items with a readable value (yes or no for checkboxes, the stored label for lists and records, formatted dates, payment amount with its date, and a placeholder for empty answers). Texts and date formatting are passed in, so the function stays free of i18n.

## Not here yet

Creating a record from inside a form and editing the extra `parameters` of a chosen record. They belong with the party-selection design. Until then a `dynamic_list` item is a record picker that stores the record id and its title as the label.
