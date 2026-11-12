# Backup and recovery boundary

The journal database on the phone is the source of truth. Google Drive is a later, owner-authorized copy. This foundation does not connect to Drive and does not create an OAuth client.

The visible folder, when Prompt 14 implements it, is `My Trader's Master Journal/` with `Application APK/`, `Source Code/`, `Journal Backups/`, and `Recovery/`. The hidden `appDataFolder` is not the destination. The intended scope is `drive.file`.

Backup encryption uses AES-256-GCM with a key derived by PBKDF2-HMAC-SHA256. The candidate implementation is tested against published vectors in the JavaScript test runner. The production adapter stays disabled until that same operation is observed inside an Android binary. A disabled adapter throws instead of writing a weakly protected archive.

Restore checks the schema version and file hashes before replacing the current files. A failed check clears the staging copy and leaves the current journal in place.
