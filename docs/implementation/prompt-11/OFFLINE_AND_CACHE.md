# Offline and cache

The journal does not call a provider. Market resources that need a network say `requires_network` or `external_only`.

Treasury is the only cache. The cache record stores provider, resource, fetch time, and the parsed page. A record older than 24 hours is `stale`. The screen does not describe a stale or missing feed as current. No auction is shown before a successful refresh.

Widget HTML is not cached as market data.
