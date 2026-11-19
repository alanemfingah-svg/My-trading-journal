# Journal regression

The four sections remain Context, Execution, Risk Management, and Performance Review. The decision review is a panel inside Performance Review, not a fifth section.

An empty review is not created. Saving a trade is not blocked by an unchecked checklist item (`checklistBlocksTradeSave` returns false).

Closing still uses the existing close path. An absent Actual RR marker is not a loss; that behavior stays in `classify` and the analytics tests.
