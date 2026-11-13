# Removal

Unlink deletes only the trade link. The file remains if another trade still points at it, and also if none do, until a confirmed delete. Confirmed delete is refused while any link remains. The database rows are removed before the file bytes. `unreferencedFiles` reports names that are not in the attachment table and does not delete them. Partial copies are still removed by the Prompt 02 importer when a copy fails.
