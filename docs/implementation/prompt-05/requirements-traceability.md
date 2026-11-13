# Requirements traceability

`exports/requirement-traceability.json` is the persistent register. It contains REQ-001 through REQ-050, matching the owner’s numbered list. Each row has a stable id, description, source, relevant database or property, owning prompt, dependencies, status, verification, and whether owner approval is required.

Statuses used here:

- `implemented` — the behavior exists in this prompt.
- `partial` — part of the requirement is present and the rest has a named later prompt.
- `contracted` — the data or query boundary exists, and the calculation or screen does not.
- `blocked` — a source formula or missing definition prevents the result.
- `deferred` — a later prompt owns the work.
- `documented` — the workflow is written and no product connection was claimed.

A later prompt must update a row’s status rather than delete the row.
