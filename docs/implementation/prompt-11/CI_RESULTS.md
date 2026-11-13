# CI

Pull request 11 on `61f6043bebcc526689b84044e1c24df5db4656cd` had two successful `verify` jobs before this branch was created. Those jobs reported 19 files and 79 tests.

The workflow `.github/workflows/verify.yml` is unchanged. It runs `npm ci`, `tsc`, Expo lint, and Vitest with `contents: read`. It does not build an APK and does not need a provider key.

The result for this branch's pull request is recorded after GitHub runs it. It is not marked green in advance.
