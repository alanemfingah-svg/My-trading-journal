# Open-source readiness

**Status recorded: 22 December 2026.** This is an evidence-based maintainer checklist, not a claim that the app is production-ready.

## What has been observed

- The repository is public.
- The default `main` branch is still a bootstrap branch; the broader implementation is carried in a stacked pull-request series.
- The latest development head has a successful recorded verification run: TypeScript, Expo lint, and Vitest (27 files, 97 tests).
- An Android APK workflow completed successfully, but the APK was not installed or tested on a physical device or emulator.
- The Android application ID remains provisional.
- The application reports that Google Drive backup did not run because the required OAuth configuration is absent.
- An earlier Android workflow uploaded two artifacts: `traders-journal-signing-material` (temporary keystore and password file) and `traders-journal-apk` (an APK signed with that same temporary key). Because the repository is now public, both historical artifacts must be deleted. Treat the key and password as exposed and never reuse them for a production release; generate a new, properly managed key after reviewing the release process. The updated QA workflow uploads only a short-retention QA APK and never uploads signing material.

## Required before declaring a public release

- [ ] Delete both historical Actions artifacts from run 44679902944: `traders-journal-signing-material` (ID `14651133984`) and `traders-journal-apk` (ID `14651029244`).
- [ ] Treat the associated key/password as exposed; do not reuse them for production.
- [ ] Review all historical workflow artifacts, logs, branches, commits, and pull requests for credentials, personal information, or private data.
- [ ] Confirm the right to publish every source export, schema, screenshot, icon, font, and other asset.
- [ ] Confirm that the MIT license is appropriate for all original material being released, and document third-party notices separately.
- [ ] Review dependency and asset licenses.
- [ ] Integrate the implementation pull requests in dependency order after technical and security review.
- [ ] Re-run typecheck, lint, and tests from a clean checkout of the final default branch.
- [ ] Test install, encrypted database opening, backup, restore, and core journal workflows on a physical Android device.
- [ ] Replace the provisional application ID before a production release.
- [ ] Establish a durable signing-key custody and recovery process. Never upload the keystore or password as an Actions artifact.
- [ ] Enable Dependabot alerts, secret scanning, push protection, code scanning, and private vulnerability reporting where available.
- [ ] Add a clear issue triage process and a small set of reproducible, synthetic demo records.

## Claims that are not currently supported

Do not claim that the project has a user base, downloads, dependent repositories, 20 external contributors, 100 merged pull requests, or an OpenSSF criticality score of 0.4 or above unless current evidence establishes those facts.

Do not describe unmerged work as part of the stable default-branch release.

## Public positioning

My Trader's Master Journal is an early-stage, independently built, local-first Android trading journal. Its purpose is to help independent traders document the reasoning behind their decisions, review execution and recurring behavior, and turn experience into more deliberate learning. It is not a signal provider and does not promise trading returns.
