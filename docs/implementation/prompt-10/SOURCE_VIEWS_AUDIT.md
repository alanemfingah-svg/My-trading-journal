# Source views

The audit uses `docs/source-reconstruction/prompt-03/exports/view-catalog.json`, not the earlier 250-view export.

| Type | Count |
| --- | ---: |
| Table | 96 |
| Chart | 75 |
| List | 59 |
| Gallery | 56 |
| Board (kanban) | 18 |
| Calendar | 3 |
| Timeline | 2 |
| Total | 309 |

`viewCount` in that export is 309. `previousExportCount` is 250. Every id is copied into `VIEWS_SOURCE_REGISTRY.json`. No id was replaced. Views that are not drawn stay in the register.

The 75 chart objects are present in the export (`chart` is null for none of them). Their filters, group property, aggregation, and stack property are copied into the chart registry.
