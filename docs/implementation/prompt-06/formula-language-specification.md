# Formula language

The recovered source is a formula string plus `tokenReferences` of `{collectionId, propertyId}`. It is not a JavaScript program and it is not executed with `eval` or `Function`.

## Lexical rules used by this corpus

- Property phrases are matched longest-first from the formula's own token references. A name is never resolved by taking the first property with that label in another collection.
- Strings use quotes and escapes. Block comments `/* ... */` are skipped.
- `[~DIU]` is one unresolved token. Other brackets are lists.
- Numbers accept decimals and scientific notation (`-9e9`).
- Operators present in the catalog: `== != >= <= > < + - * / % ^ ? :`.
- `^` is power. It binds tighter than multiplication and is right-associative. `pow()` is not one of the 60 functions and is not added.
- `and` and `or` are infix unless the next token is `(`, in which case they are calls. The same rule applies to `not` and a leading `!`.
- `let` and `lets` both accept several `name, value` bindings in this corpus, even though the official `let` description is one binding. The body is the last argument.
- Callbacks of `map`, `filter`, `some`, and `every` are not evaluated until each item is bound to `current` and `index`.

## Official reference

Page: https://www.notion.com/help/formula-syntax

Read on 2026-11-13. The page states that `0`, `""`, and `[]` are empty, with `empty(0) = true` and `empty([]) = true`. `false` is not listed as empty. `week(parseDate("2023-01-02")) = 1`. `day` is Monday 1 through Sunday 7. `date` is the day of the month.

Functions named on that page but absent from the 60-function inventory are not implemented as source functions. Examples include `find`, `pow`, `pi`, `id`, and `link`.
