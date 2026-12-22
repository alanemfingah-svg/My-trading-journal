# Contributing

Thank you for taking an interest in My Trader's Master Journal.

The goal is to make the trading-review process more useful, understandable, and trustworthy. A good contribution is not simply more code; it is a change that solves a clearly described problem without weakening data integrity, privacy, or the distinction between live trading and backtesting.

## Before opening an issue

- Search existing issues and pull requests first.
- Explain the problem, the expected behavior, and the steps needed to reproduce it.
- Include app version, platform, and sanitized logs when useful.
- Use synthetic examples only. Never attach real trading histories, account statements, financial identifiers, private database files, backups, credentials, or personal screenshots.

## Before opening a pull request

1. Keep the change focused and explain the user problem it addresses.
2. Add or update tests for behavioral changes.
3. Run the checks below and report the result accurately.
4. Update documentation when behavior, setup, or limitations change.
5. Do not add secrets, real user records, signing material, or credentials.
6. Explain migrations, data handling, external services, and privacy/security implications.
7. Mark work that has not been tested on a real Android device as such.

```sh
npm ci
npm run typecheck
npm run lint
npm test
```

## Product principles

- The journal helps users review their own decisions; it is not a signal service.
- Keep live trades, backtesting activity, and personal finance records distinct.
- Preserve decimal precision and explicit currency boundaries.
- Prefer transparent, testable calculations to guessed values.
- Protect user data and favor local-first behavior.
- Do not add telemetry, cloud transfer, paid services, or third-party APIs without documenting the data flow and obtaining maintainer approval.
- Do not describe a feature as complete unless its behavior and limitations have been verified.

## Pull request description

Please include:

- What changed and why.
- How the change was tested.
- Known limitations and follow-up work.
- Screenshots only when they use synthetic data.
- Any security, privacy, migration, or dependency impact.

By submitting a contribution, you agree that your contribution may be distributed under the repository's MIT License.
