# Evaluation contract

`evaluateCompiled` takes a compiled formula, a page, a property schema, a store, an injected clock, and a timezone.

The store reads a property by id. A relation returns page references whose collection id is the related collection. Formula properties are evaluated from the catalog, not copied out of a manual column. The visiting set blocks cycles.

`if`, `ifs`, `and`, and `or` short-circuit. Callbacks bind `current` and `index` per item. Errors from a callback are returned rather than dropped.

Division by zero is a structured error. It is not Infinity. That is an engine policy; the Notion page was not used as proof of that choice.

The interpreter does not log property values. Errors carry a category and a short message, not a trade record.
