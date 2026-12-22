# Six-month open-source roadmap

This roadmap is a proposed plan for the first six months of focused public development. It is not a statement that these milestones have already been completed.

## Month 1 — Make the foundation trustworthy

- Resolve the exposed historical signing-artifact issue and review all repository history, branches, Actions runs, and artifacts.
- Review the stacked pull-request series, identify dependencies, and integrate changes in a controlled order.
- Establish a stable default-branch workflow with repeatable typecheck, lint, and test results.
- Document architecture, data boundaries, supported Android setup, and known limitations.
- Confirm ownership and licensing for all code, exports, images, and other assets.

**Evidence to publish:** clean verification run, architecture note, security checklist, and a release-readiness report.

## Month 2 — Validate privacy and data integrity

- Verify encrypted database opening in a native Android development build.
- Exercise attachment encryption, local export, restore, schema checks, and rollback behavior.
- Test currency boundaries, decimal precision, and separation between live trades, backtesting, and personal finance.
- Review error handling, local storage paths, and logging for accidental disclosure.

**Evidence to publish:** test matrix, device-test report, documented threat assumptions, and resolved high-priority issues.

## Month 3 — Improve the core learning loop

- Simplify the first-use experience for a trader who has never kept a structured journal.
- Improve the trade capture and review flow so context, plan, execution, outcome, and reflection are easy to record.
- Make the distinction between a profitable outcome and a well-executed decision explicit.
- Add accessibility and usability checks to the review process.

**Evidence to publish:** synthetic walkthrough, usability findings, and tests covering the core workflow.

## Month 4 — Strengthen analytics and backtesting

- Audit metric definitions, missing values, date ranges, and currency handling.
- Keep backtesting results isolated from live-trading performance.
- Improve chart explanations, filters, empty states, and traceability from a metric to its source records.
- Publish limitations for any source chart or formula that is not fully reconstructed.

**Evidence to publish:** metric definitions, chart coverage report, and regression tests using synthetic data.

## Month 5 — Build a real contributor and feedback loop

- Publish focused beginner-friendly issues and good first contribution tasks.
- Invite independent traders and developers to test the workflow using synthetic or self-owned data.
- Triage feedback, reproduce issues, and merge contributions only after review and tests.
- Improve contributor documentation and release notes based on actual questions.

**Evidence to publish:** issue/PR history, contributor guide improvements, and a transparent summary of feedback received. No artificial stars, accounts, or contributions.

## Month 6 — Prepare a responsible first release

- Complete device acceptance tests and address release-blocking defects.
- Finalize the application ID, signing-key custody, backup/recovery guidance, and privacy disclosures.
- Prepare a versioned release with reproducible checks and a clear changelog.
- Publish the limitations, supported Android environment, and a realistic maintenance policy.
- Review the first six months of public activity and set the next roadmap from actual usage and community feedback.

**Evidence to publish:** release candidate or first stable release if all gates pass, signed release notes, test report, and a public impact summary.

## How Claude Ultra would help

Claude would be used as an engineering assistant for codebase understanding, design review, test planning, implementation review, security and privacy threat modeling, documentation, issue triage, and contributor support. Maintainer review and device verification would remain mandatory; generated code would not be treated as correct merely because it compiles.
