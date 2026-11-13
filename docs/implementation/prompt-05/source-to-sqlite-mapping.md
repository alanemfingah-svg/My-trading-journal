# Source to SQLite mapping

`exports/source-property-mapping.json` lists every mapped column with its source property id, source type, canonical table, and role. The mapping version is `prompt-05`.

A property becomes a column only when it is a stored value or a nullable formula cache. Relation properties that do not hold the foreign key are omitted as scalars because the relationship is stored once. Unresolved targets are omitted from columns and recorded in `unresolved_relation`.

Formula cache columns are nullable and are not written by the configuration repository. Created time, last edited time, and auto-increment identifiers are not user-edited.

Empty_DB maps to no table. The five unresolved targets map to metadata only:

- Symbols.Market Direction and Models.Market Direction share one missing target.
- Symbols.psychology and Models.psychology share a different missing target from Psychology Tracker.
- Models.Trading Plan points at a missing target.

Absent template property ids MXIZ, dUXA, QYKv, ZFVb, and a~HU are not created. Reported defaults do not prove those properties exist.
