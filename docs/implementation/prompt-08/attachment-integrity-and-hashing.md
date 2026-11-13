# Hashes

SHA-256 is calculated with `@noble/hashes` over the bytes that are stored. The read path compares the file to the recorded hash. A mismatch is reported and the trade row is left in place. A derivative hash is not used as the original hash. Annotation JSON is a separate document.
