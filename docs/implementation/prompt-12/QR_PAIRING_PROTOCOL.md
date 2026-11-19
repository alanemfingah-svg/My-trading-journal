# QR pairing protocol

Specified, not built.

A future offer contains a one-time `offerId`, an `expiresAt` instant, and a `deviceName`. `inspectPairingOffer` rejects a missing id, an expired offer, and any field whose name collapses to key, secret, password, token, masterkey, or privatekey.

The offer does not contain a master key. Pairing requires a later mobile approval step. That approval UI is not in this prompt. Revocation and device removal are reserved for the future sync protocol.
