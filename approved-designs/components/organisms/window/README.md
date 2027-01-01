# Window

A window for a question, a form or a list.

![Window, dark](window-dark.jpg)

![Window, light](window-light.jpg)

![Window, phone, dark](window-phone-dark.jpg)

![Window, phone, light](window-phone-light.jpg)

| Fact | Value |
| --- | --- |
| Layer | Organism |
| Code | [Sheet.svelte](../../../source/watch-page/app/lib/ui/Sheet.svelte) |
| In the app today | [Released form](../../../../design-system/components/organisms/sheet/README.md) |

## When to use it

- Use `layout="question"` for a question. It is a small window in the middle, on a phone too.
- Use the normal layout for a form or a list. On a phone it is a sheet that you pull down.
- Put the buttons in `footer`. They share the full width.

## Buttons

| Button | Looks like |
| --- | --- |
| Save | Black on a light page, white on a dark one |
| Delete | Soft rose |
| Cancel | Quiet grey |

## Closing

| Screen | How |
| --- | --- |
| Wide | The cross, a click beside it or Escape |
| Phone | Pull it down or tap beside it. There is no cross |

## Properties

| Prop | Type | Required | Default |
| --- | --- | --- | --- |
| `open` | `boolean` | No | `$bindable(false)` |
| `title` | `string` | Yes | none |
| `description` | `string` | No | none |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | No | `'md'` |
| `placement` | `'auto' \| 'center' \| 'bottom' \| 'top' \| 'side' \| 'right' \| 'full' \| 'drawer'` | No | `'auto'` |
| `hideTitle` | `boolean` | No | `false` |
| `layout` | `'standard' \| 'menu' \| 'question'` | No | `'standard'` |
| `danger` | `boolean` | No | `false` |
| `center` | `boolean` | No | `false` |
| `testid` | `string` | No | none |
| `steady` | `boolean` | No | `false` |
| `keepTyped` | `boolean` | No | `false` |
| `closeLabel` | `string` | No | `t('ui.sheet.close')` |
| `children` | `Snippet` | No | none |
| `footer` | `Snippet` | No | none |
| `onclose` | `() => void` | No | none |
| `onback` | `() => void` | No | none |
| `backLabel` | `string` | No | `t('frame.top.back')` |
| `dialog` | `HTMLDialogElement` | No | `$bindable()` |
