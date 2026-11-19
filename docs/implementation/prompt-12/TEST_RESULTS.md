# Tests

Command: `npx tsc --noEmit`, `npx expo lint`, `npx vitest run`.

Result on this machine after the review fixes: 22 files, 91 tests, all passed. Typecheck and lint passed. The suite now checks Treasury page 1, a forced retry after an error, a structured review that survives a blank legacy save, an empty review that does not block deletion, and the lesson reloaded with the document.

These are automated Node tests. No Android device, TalkBack session, or installed APK was used.
