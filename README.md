# My Trader's Master Journal

**A local-first trading journal for reviewing decisions, execution, risk, and learning—not just profit and loss.**

My Trader's Master Journal started with a frustration I knew personally: after a trading session, it was easy to remember whether I had won or lost, but much harder to reconstruct *why* I took a trade, whether I followed my plan, what I felt in the moment, and what I should change next time.

That gap matters most when someone is still learning. A beginner can consume endless trading content and still repeat the same mistakes because the learning loop is incomplete: decisions are not consistently recorded, reviewed, compared, and turned into practical lessons.

This project is my attempt to make that loop more deliberate. It is designed to help independent traders build a clearer record of their decisions and develop a more honest relationship with their own process.

> **Not financial advice.** This project is a journaling and review tool. It does not provide trading signals, promise profitable results, or replace independent judgement.

## What the project is building

The intended product brings several parts of the trading-learning process into one Android application:

- **Trade journaling:** capture the context, rationale, execution, outcome, and lifecycle of a trade.
- **Decision and psychology review:** reflect on discipline, recurring biases, mistakes, and lessons—not merely whether a trade made money.
- **Analytics and charting:** explore recorded activity through defined metrics, filters, and chart views.
- **Backtesting:** keep simulated or historical test activity distinct from live-trading records.
- **Account and finance tracking:** keep trading accounts and personal-finance records separate, with explicit currency handling.
- **Evidence and knowledge library:** organize trade-related attachments, notes, reading progress, and research resources.
- **Local-first data handling:** keep the journal's working data on the device, with encrypted-storage and backup mechanisms under active development.

These describe the project's direction and implementation areas. They are not a claim that every feature is complete, production-ready, or included in the default branch.

## Project status

| Item | Current status |
|---|---|
| Version | 0.1.0 |
| Stage | Early development / pre-release |
| Primary platform | Android |
| Application stack | Expo, React Native, TypeScript |
| Data layer | SQLite with a SQLCipher configuration |
| Tests | Vitest |
| Default branch | `main` is a bootstrap branch; the broader implementation is still in a stacked pull-request series |

The latest development head recorded a successful verification run for TypeScript, Expo lint, and Vitest (**27 test files and 97 tests**). The Android build workflow also completed, but its APK was **not** installed or validated on a physical device or emulator. The Android application identifier is provisional. These are development checks, not a production release certification.

### Known limitations

- SQLCipher must be verified in a native development build; Expo Go is not sufficient for that verification.
- No physical-device acceptance test is documented yet.
- Google Drive backup is not configured in the current application path; the app reports that no file was uploaded.
- The Android application ID and durable production-signing process still require a deliberate release decision.
- Some source-model details and integrations remain explicitly unresolved in the implementation notes.
- The implementation pull requests have not yet been fully reviewed and integrated into `main`.

See [Open-source readiness](docs/OPEN_SOURCE_READINESS.md) and the [six-month roadmap](docs/ROADMAP.md) for the release gates and planned work.

## Development setup

Use Node.js 22 and npm.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm start
```

Use an Expo native development build for Android work that depends on SQLCipher or native modules. Do not treat Expo Go as proof that encrypted database functionality works.

## Privacy and safety

A trading journal can contain highly sensitive financial and personal information. Do not commit real trade histories, statements, screenshots containing personal details, SQLite databases, backup archives, OAuth tokens, API keys, signing keys, or passwords.

Use synthetic fixtures in tests, demonstrations, and issue reports. Read [SECURITY.md](SECURITY.md) before reporting a vulnerability.

## Contributing

Contributions are welcome, especially reproducible bug reports, test improvements, accessibility feedback, documentation corrections, and focused pull requests. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Original project materials are distributed under the [MIT License](LICENSE). Third-party dependencies and assets remain subject to their own licenses and notices.
