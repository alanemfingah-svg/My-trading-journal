# Attachment migration

`migratePlaintextAttachment` reads the current file.

If the file is already sealed, it must open and match the recorded original hash.

If the file is plaintext, its hash must match the recorded original hash. A sealed copy is written to `*.migrating`, opened, and compared with the original hash. Only then does the sealed copy replace the plaintext file. The temporary file is removed. If the move fails, the plaintext file is left in place and the temporary file is removed.

Tests use synthetic bytes, including a 64 KB buffer. No personal image is in the suite.
