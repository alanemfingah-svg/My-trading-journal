# Architecture

`importAttachment` from Prompt 02 still copies bytes through a partial file, checks SHA-256, then moves the file to `attachments/<uuid>.<ext>` under the app document directory. The evidence repository records that metadata in the `attachment` table and the trade link in `trade_screenshot_link`. There is no second directory.

One physical file can be linked from more than one trade. The same bytes are not copied again. The same trade cannot link the same id twice.

The stage on the link is an owner-requested extension. It is optional.
