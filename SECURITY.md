# Security Policy

## Why security matters here

A trading journal may hold trade history, strategy notes, screenshots, account labels, and other sensitive information. Treat all real user data as confidential.

## Reporting a vulnerability

Please do not publish an exploitable vulnerability in a public issue.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If it is not available, contact the maintainer privately through the GitHub profile and ask for a secure reporting channel before sharing technical details.

Include the affected commit or version, the security impact, and minimal reproduction steps. Do not include real trading records, account credentials, private backup files, or another person's personal information.

## Security expectations

- Never commit API keys, OAuth tokens, passwords, production databases, backup archives, keystores, signing keys, or certificates.
- Use synthetic fixtures in tests and documentation.
- Never upload signing material or passwords as GitHub Actions artifacts.
- Keep workflow permissions minimal and review third-party actions before use.
- Do not claim encryption is production-verified until the native implementation has been tested on a physical device.
- Rotate any credential or key that may have been exposed; deleting a file or artifact does not make an exposed secret safe again.

## Supported versions

This is a pre-release 0.x project. No stable support window is promised yet. Security fixes will be considered for the active development branch.
