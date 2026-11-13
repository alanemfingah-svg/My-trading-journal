# Independent reviews

Six read-only agents inspected the files. Three were asked to re-read after the fixes.

| Agent | Scope | First result | After the fix |
| --- | --- | --- | --- |
| A `bc-80156014-cbdf-5c98-ba4b-6fae2439ca01` | 309 views and 75 charts | No material defect. Donut-to-bar for signed net is documented. | Not re-opened. The registry test still matches the catalog. |
| B `bc-3edc803f-cc47-5938-a8a7-6b959a63c103` | Metrics | Expectancy was all-or-nothing. | Re-read: partial expectancy is in place. No material defect left in that function. |
| C `bc-eaf10965-5ccf-58fb-af01-a728015b270e` | SQL, snapshot, cache | No material defect. Amounts stay text. Live and run predicates are separate. | Not re-opened. |
| D `bc-613fa924-3c94-5f60-af73-1d0ad9f6ec76` | SVG renderer | No material defect. A 2px sliver could draw a null bar. Fills were fixed hex. | The sliver and the fixed palette were removed. Theme colors are used. |
| E `bc-e7c304ad-daaf-5c3c-a1df-f8f500ef8cd1` | Screens | A locked panel could keep the first population. A closed database could leave old charts. | Re-read: the locked panel follows the screen population, and a closed database clears the three figures. |
| F `bc-44635a19-e21e-59d0-871c-c8e6e7b49e55` | Adversarial cases | Mixed-currency buckets could look complete. A bad marker could throw. Cumulative order followed names. | Re-read: those three are fixed. A later guard also skips a non-canonical net string. |

Low notes that remain: the Chart tab does not drill into the journal, and an editor shows all rows of that table until a record is selected. The panel title says so.
