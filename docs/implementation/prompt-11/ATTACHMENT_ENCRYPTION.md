# Attachment encryption

Algorithm: AES-256-GCM from `@noble/ciphers` 2.0 line `gcm`, package version 2.4.0, MIT license. The key is 32 bytes from `expo-crypto` `getRandomBytesAsync`. It is stored in SecureStore under `tmj.attachment.aes256gcm.v1`. It is not in the repository.

Container layout: ASCII `TMJ1`, version byte 1, 12-byte nonce, ciphertext including the 16-byte tag. The additional authenticated data is `tmj-attachment:` plus the attachment id, so a container cannot be swapped onto another id.

`attachment.sha256` remains the SHA-256 of the original image bytes. `containerSha256` in the sidecar is the hash of the sealed bytes. A failed tag returns `authentication-failed` and the bytes are not shown.

This unit test is not a proof of the Android Keystore on a phone. That check stays in Prompt 15.
