# Formula parity

The catalog still has 423 expressions. The engine test still expects one blocked expression, the Research formula that references `[~DIU]`.

An independent read of `parse.ts`, `compile.ts`, and `evaluate.ts` confirmed the blocked path returns an error and does not evaluate the final `0`.

The other expressions remain executable by the local engine. That is not a claim that every Notion edge case was re-proven in this prompt. Functions that were already implemented were not removed and no extra function was added. `week()` stays ISO. `empty(0)`, `empty("")`, and `empty([])` stay true. `empty(false)` stays false. Amounts still use decimal.js.
