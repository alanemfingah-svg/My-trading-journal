# Trading models

Models are edited in the Models destination. Writable source fields include the title, status, and verified relations such as symbol. Status options are Paused, In Testing, and Active.

The missing Trading Plan relation is not a column and is not required. A model can be saved without it. Market Direction and the unresolved psychology target are also absent.

No model performance, win rate, or formula result is calculated on save. Formula cache columns stay null until Prompt 06 defines an executor. Deleting a referenced model is refused.
