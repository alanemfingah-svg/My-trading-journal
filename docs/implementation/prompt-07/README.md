# Prompt 07 — Trade journal

This prompt adds the operational trade journal on top of the sealed schema and the formula engine.

A trade is one local row. The screen always presents it in this order: Context, Execution, Risk Management, Performance Review.

The implementation is in `src/domain/trade-layout.ts`, `src/domain/trade-repository.ts`, `src/domain/trade-calculations.ts`, and `src/ui/trade-journal.tsx`. Routes are `/journal`, `/trade/new`, and `/trade/[id]`.

Migration `004_trade_evidence` stores screenshot attachment ids. It does not store image bytes.
