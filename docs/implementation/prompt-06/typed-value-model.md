# Typed values

JavaScript `null` is not the formula value model. `src/calculations/formula/types.ts` distinguishes:

- `empty`
- `boolean`
- `number`, stored as a canonical decimal string
- `text`
- `date` with year, month, and day only
- `datetime` with an ISO instant and an explicit zone
- `range`
- `list`
- `page` with collection id and record id
- `styled`, which holds a semantic value plus style text
- `error`, with a category and a safe message

Zero, false, empty text, empty list, a missing property, an unresolved token, and an evaluation error stay distinct. A styled red label is not a negative amount.

AST version: `prompt-06-ast-1`. Precision policy version: `prompt-06-decimal-1`.
