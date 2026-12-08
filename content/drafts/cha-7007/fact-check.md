# CHA-7007 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day). Official pages were fetched that day; where a field format is stated, it was also compared with a response from the venue's public read-only API.

| Claim in draft | Source | Result |
| --- | --- | --- |
| Polymarket: an event "is a container that groups one or more related markets together" | https://docs.polymarket.com/concepts/markets-events.md | Verified, quoted |
| Polymarket: multi-outcome event, "exactly one market in the group resolves Yes"; single-market events "essentially equivalent" to their market | same page | Verified, quoted |
| Polymarket market IDs `id`, `slug`, `conditionId`, `clobTokenIds` | https://docs.polymarket.com/market-data/market-details.md, https://docs.polymarket.com/market-data/discover-markets.md | Verified. Live `GET gamma-api.polymarket.com/markets?limit=1` response has the same fields. |
| Polymarket `outcomes` / `outcomePrices` are JSON-encoded strings to parse into arrays | market-details page ("JSON-encoded strings") | Verified. Live response shows `"outcomes":"[\"Yes\", \"No\"]"`. |
| Polymarket `description`, `resolutionSource` fields | https://docs.polymarket.com/api-spec/gamma-openapi.yaml | Verified in spec and live response. (Not on the market-details page, so the draft cites the spec.) |
| Polymarket `market-clarifications` endpoint | market-details page | Verified |
| Polymarket negative risk; augmented events add placeholder outcomes and an explicit "Other"; trade only named outcomes | https://docs.polymarket.com/concepts/negative-risk.md | Verified |
| Polymarket prices are decimal strings such as "0.08"; winning tokens redeem for $1.00 | https://docs.polymarket.com/market-data/prices-order-books.md, https://docs.polymarket.com/developers/resolution/UMA | Verified. "Between 0 and 1" is inferred from the $1.00 redemption and live prices; the docs do not state the range in one sentence. |
| Polymarket `GET /book?token_id=` returns `bids`/`asks` `{price,size}` strings, `tick_size`, `min_order_size`, `timestamp` | prices-order-books page | Verified |
| Polymarket status booleans `active`, `closed`, `archived` | market-details page | Verified |
| Polymarket resolution: UMA, bonded proposal, 2-hour challenge period, escalation to UMA vote; clarifications via bulletin board contract that "cannot change the fundamental intent" | https://docs.polymarket.com/developers/resolution/UMA | Verified, quoted |
| Polymarket separate Gamma, CLOB, Data APIs and a WebSocket | https://docs.polymarket.com/ | Verified |
| "11:59 PM ET on December 31" corresponds to 04:59 UTC on January 1; `endDate` shows the UTC form | Live Gamma market whose rules end "December 31, 2026, 11:59 PM ET" has `endDate` `2027-01-01T04:59:00Z` | Verified (observed). The draft names no specific market. |
| Kalshi: series → event → market; each market belongs to exactly one event; "do not parse ticker strings to infer relationships" | https://docs.kalshi.com/getting_started/terms | Verified, quoted |
| Kalshi `mutually_exclusive` true only for `MECNET`: "at most one market in this event can resolve to 'yes'" | https://docs.kalshi.com/api-reference/events/get-event | Verified, quoted. Live event response shows `collateral_return_type: "MECNET"` with `mutually_exclusive: true`. |
| Kalshi `yes_sub_title`, `rules_primary`, `rules_secondary`, `settlement_sources` | https://docs.kalshi.com/api-reference/market/get-market, get-event page | Verified, also in live responses |
| Kalshi prices in `*_dollars` strings, counts in `*_fp`; integer-cent fields "cannot represent sub-cent prices" | https://docs.kalshi.com/getting_started/fixed_point_migration | Verified, quoted. Live market response has `yes_ask_dollars: "0.8500"`, `volume_fp`, and no integer-cent fields. |
| Kalshi order book returns YES and NO bids only ("no asks"), best bid last | https://docs.kalshi.com/api-reference/market/get-market-orderbook | Verified, quoted. Live `GET /markets/{ticker}/orderbook` returned `orderbook_fp.yes_dollars` / `no_dollars`; the market's `yes_ask_dollars` 0.85 equalled 1 − best NO bid 0.15. |
| Kalshi status enum incl. `determined`, `disputed`, `amended`, `finalized`; settled markets end at `finalized` | get-market page; https://docs.kalshi.com/getting_started/market_lifecycle | Verified |
| Kalshi: market determined and `result` set after close; settlement timer; can be disputed; $1 per winning contract | market_lifecycle page; https://docs.kalshi.com/getting_started/market_settlement ("receive $1 per contract") | Verified |
| Kalshi REST, WebSocket, FIX, OpenAPI, demo environment | https://docs.kalshi.com/ | Verified |
| Kalshi demo uses mock funds; prices "may not be reflective of those in real markets" | https://docs.kalshi.com/getting_started/demo_env | Verified, quoted |
| US DST 2027 starts 14 March, so 2:00 PM ET on 17 March 2027 is 18:00 UTC | Second Sunday of March 2027 = 14 March (computed) | Verified |
| Demo models an event as one flat record (ID, platform, title, one probability, volume, updatedAt) | `src/lib/types.ts` `PredictionEvent`; live https://consensusarb.com/api/markets/predictions | Verified |
| Demo compares platforms by title text | `src/lib/mcp/prediction-markets.ts` `comparePlatforms` (`title.toLowerCase().includes(...)`) | Verified |
| Demo `updatedAt` is set by our server, not a venue | same file, mock records use `updatedAt: new Date()` | Verified |
| /events shows sample data, places no orders | live https://consensusarb.com/events notice ("sample values, not live markets") | Verified |
| Repository is public at github.com/EricGrill/consensusarb | `gh repo view` (PUBLIC); also linked from /settings | Verified |
| JSON example is internally valid; each listed failure case is caught | `node scripts/check-cha-7007-draft.mjs` | Passes; 7 failure cases caught |

Not claimed: search volume, rankings or traffic (none available). No Kalshi or Polymarket fee figures. Kalshi changelog entries dated after 8 Dec 2026 were not used.
