# Privacy

Files live in the app document directory `attachments/`. That is sandbox privacy, not cryptographic encryption. SQLCipher encrypts the database and does not encrypt these files. No file-encryption key was added. Authenticated file encryption remains a Prompt 15 decision.

No image is sent to Canva, Notion, or another service. EXIF is not requested from the picker. Original bytes are not rewritten to strip metadata.
