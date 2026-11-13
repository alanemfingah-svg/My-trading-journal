# Independent reviews

Five read-only reviews ran against the code. They did not edit the product. Two re-reads followed the fixes.

## A — Source fidelity

The reviewer confirmed that `MB>A` and the formula `Backtest?` were not overwritten, and that study, run, and observation tables are not a Notion collection. The destination summary now says the source page is a filtered Trades view and that the protocol is an extension. The screen title is Backtesting. The menu spelling Backtesing stays on the destination record.

A taken trade may still omit the account. The screen says the source formula stays unchecked until a Backtest account is chosen, and it does not create one. That follows the rule that an account is optional. It does not make the formula true by itself.

## B — SQL

The first review found an unlocked study update and a live summary that still counted an unlinked Backtest account. Both were fixed: the study update and archive take `BEGIN IMMEDIATE` and match the fingerprint, and the default summary excludes Backtest accounts and run links. A later read confirmed those five checks and found two status races. Deleting an empty run and recording an observation now re-read the status inside the transaction. A finished status cannot be deleted, and a finished run cannot receive an observation.

## C — Finance

The first review broke four calculations: a missing multiplier became zero, a null currency was added into USD, the study currency was stamped onto trades, and an undated close produced a drawdown of zero. The re-read reported those five issues fixed, including hex input, and reported no remaining material defect.

## D — Mobile UX

The destination stays on the menu. The four trade stages are unchanged. Screenshots are not required. The review found that a run could not be reopened and that a taken save left the list stale. The study screen now lists its runs. The observation save refreshes, and the screen reloads when it is focused. Pause, resume, finish, and archive surface their errors. A second tap is ignored by the same submit gate as the journal.

## E — Adversarial

The review reproduced the finance defects, the unlocked study write, the live summary, the empty close fingerprint, and the finished-run deletion. Those paths were changed. Taken and skipped pairing, the live-account rollback, and the refusal to delete a linked trade were already guarded.

No review was rewritten into an approval. The finance re-read is the only one that returned “no remaining material defect” after the fixes. The SQL re-read’s two races were fixed afterwards and checked in code, not by a third pass.
