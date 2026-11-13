# Lifecycle

Create starts Open unless the user chooses Closed at creation. Edit updates manual fields and relations in one transaction. A newer fingerprint blocks a stale save. Close requires confirmation, sets Status to Closed, and leaves the trade Open if the transaction fails. Reopen is refused. Delete removes the trade's own junction links and screenshot ids, and refuses when a review, lesson, timeline, or after-action row exists.
