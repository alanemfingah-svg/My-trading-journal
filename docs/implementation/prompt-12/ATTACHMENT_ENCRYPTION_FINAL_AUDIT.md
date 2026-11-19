# Attachment encryption

The Prompt 11 AES-256-GCM container is unchanged: `TMJ1`, version 1, 12-byte nonce, AAD bound to the attachment id. The stored SHA-256 remains the original bytes.

`attachment-cipher.test.ts` now seals synthetic buffers of 1, 5, 10, and 20 MB and checks the opened length and the first and last bytes. The interrupted-move test still leaves the original plaintext in place.

Device Keystore, SQLCipher on a phone, and the APK were not exercised. Those stay Prompt 15.
