# My Trader's Master Journal

Private Android journal. The phone database is the source of truth. This repository currently contains the foundation only: an empty shell, an encrypted-database open path, and no personal records.

The Android application id in `app.config.ts` is provisional. Do not make a release build with it.

```sh
npm run typecheck
npm run lint
npm test
```

SQLCipher is absent from Expo Go. A development build is required before `PRAGMA cipher_version` can succeed. This workspace has not produced that binary.
