# Compiler

`compileCatalog` binds each formula to its collection id and property id, parses the original expression with that formula's token references, and records the function names the tree uses.

Status values:

- `compiled` — parsed, and every call name is one of the 60 source functions.
- `blocked` — the expression contains `[~DIU]` or an unknown function.
- `parse-error` — the parser rejected the string. The current catalog has none.

`compiled` does not mean the return value was compared with Notion. The compiler does not perform a deep argument-type proof. A formula that cannot be parsed, or that calls an unknown function, is not reported as supported.

The original expression string is stored unchanged. The formatted AST is not a replacement for it.

Time dependence is recorded when the tree uses `now` or `today`.
