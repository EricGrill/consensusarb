---
title: "Prediction Market API Data Model: Events, Markets, Outcomes, and Resolution"
slug: prediction-market-api-data-model
primary_keyword: prediction market API data model
description: "A vendor-neutral prediction market API data model: venues, events, markets, outcomes, quotes, order books and resolution, with a normalized JSON example and the checks that stop two venues' contracts from being merged by mistake."
draft: true
linear: CHA-7007
sources_checked: 2026-12-08
---

# Prediction Market API Data Model: Events, Markets, Outcomes, and Resolution

> **Draft. Not published.** The JSON example, IDs, prices, timestamps and rules text in this article are **hypothetical**. They were made up to show the data model and do not describe any real listing. Consensusarb's event list shows **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

Two venues list a question with the same title: *"Fed cuts in March?"* Can you put their prices side by side? Only if the two contracts pay out in the same states of the world. Titles do not tell you that. The resolution rules, the deadline, the timezone, the data source and the outcome structure do.

This article describes a **prediction market API data model** for developers who pull data from more than one venue. It focuses on identity and normalization, not on endpoint lists. Which record is the same contract as which, and what must you keep so you can prove it later? It uses the official Polymarket and Kalshi documentation as reference points, keeps their quirks out of the core schema, and ends with a normalized JSON example and the validation checks that go with it.

## Start with a warning from our own demo

Consensusarb's demo models a prediction market as one flat record: an ID, a platform, a title, one probability, a volume and an `updatedAt` time. You can see it on the [events page](https://consensusarb.com/events). Its sample helper for comparing platforms matches records by searching for title text. That is fine for a five-page demo with sample data. It is the exact shortcut this article argues against in a real integration:

- **One probability per event** hides which outcome the number belongs to, and whether it is a bid, an ask, a midpoint or a last trade.
- **Title matching** merges different contracts that happen to share wording.
- **`updatedAt` is set by our own server** when it loads the sample records, not by a venue when it produced a price. In a real feed, a timestamp like that makes a stale quote look fresh.

The model below fixes each of these.

## The entities

Eight entities are enough for most cross-venue work. The first seven describe what a venue publishes. The eighth records your own judgment that two contracts are the same.

| Entity | What it is | Key rule |
| --- | --- | --- |
| **Venue** | The exchange or market operator, plus its API environment (production or demo). | Every other record carries a `venue_id`. |
| **Event** | A grouping of related markets, such as one meeting, election or game. | An event is a container, not a tradable thing. |
| **Market** | One tradable question with its own rules and lifecycle. | Rules, times, status and resolution live here. |
| **Outcome** | One side of a market that pays out if a stated condition holds, such as YES or NO. | Quotes and positions attach to outcomes, not to markets. |
| **Quote** | A price observation for one outcome at one moment. | Keep the venue's timestamp and your receive time separately. |
| **Order book** | Price levels with sizes for one outcome. | Store the levels the venue sent; derive asks only with a recorded rule. |
| **Resolution** | The outcome that was decided, when, by what process, and on what evidence. | It is a history of states, not a single boolean. |
| **Equivalence link** | Your reviewed claim that markets on different venues pay out in the same states. | It points at a fingerprint of the rules that were reviewed. |

The relationships are simple. A venue has many events. An event has one or more markets. A binary market has exactly two outcomes. An outcome has many quotes and order-book snapshots over time. A market has zero or one current resolution and a history of resolution states. An equivalence link joins two or more markets and maps their outcomes to each other.

## How two real venues shape the same ideas

Both venues fit the model, but they label things differently. Treat the table below as adapter notes. It does not describe the core schema.

| Concept | Polymarket (official docs) | Kalshi (official docs) |
| --- | --- | --- |
| Grouping | An event "is a container that groups one or more related markets together" ([markets and events](https://docs.polymarket.com/concepts/markets-events.md)). | Series contains events, and events contain markets. Each market belongs to exactly one event (`event_ticker`) ([glossary](https://docs.kalshi.com/getting_started/terms)). |
| Market IDs | `id`, `slug`, `conditionId`; outcome token IDs in `clobTokenIds` ([market details](https://docs.polymarket.com/market-data/market-details.md)). | `ticker`, `event_ticker`, `series_ticker`. The docs say: "do not parse ticker strings to infer relationships" ([glossary](https://docs.kalshi.com/getting_started/terms)). |
| Outcomes | `outcomes` and `outcomePrices` arrive as JSON-encoded strings that you must parse into arrays ([market details](https://docs.polymarket.com/market-data/market-details.md)). | Binary markets have YES and NO sides. `yes_sub_title` labels the YES side ([Get Market](https://docs.kalshi.com/api-reference/market/get-market)). |
| Rules text | `description` and `resolutionSource` on the market ([Gamma OpenAPI spec](https://docs.polymarket.com/api-spec/gamma-openapi.yaml)); clarifications come from a separate `market-clarifications` endpoint ([market details](https://docs.polymarket.com/market-data/market-details.md)). | `rules_primary` and `rules_secondary` on the market, plus `settlement_sources` on events and series ([Get Market](https://docs.kalshi.com/api-reference/market/get-market), [Get Event](https://docs.kalshi.com/api-reference/events/get-event)). |
| Exclusivity | In a multi-outcome event, "exactly one market in the group resolves Yes" ([markets and events](https://docs.polymarket.com/concepts/markets-events.md)). Negative-risk events can add placeholder outcomes and an explicit "Other" ([negative risk](https://docs.polymarket.com/concepts/negative-risk.md)). | `mutually_exclusive` is true only when `collateral_return_type` is `MECNET`, meaning "at most one market in this event can resolve to 'yes'" ([Get Event](https://docs.kalshi.com/api-reference/events/get-event)). "At most one" is not "exactly one". |
| Prices | Decimal strings between 0 and 1, such as `"0.08"`; a winning outcome token redeems for $1.00 ([prices and order books](https://docs.polymarket.com/market-data/prices-order-books.md), [resolution](https://docs.polymarket.com/developers/resolution/UMA)). | Fixed-point dollar strings in `*_dollars` fields and contract counts in `*_fp` fields. Integer-cent fields "cannot represent sub-cent prices" ([fixed-point migration](https://docs.kalshi.com/getting_started/fixed_point_migration)). |
| Order book | `GET /book?token_id=` returns `bids` and `asks` as `{price, size}` strings, plus `tick_size` and `min_order_size` ([prices and order books](https://docs.polymarket.com/market-data/prices-order-books.md)). | `GET /markets/{ticker}/orderbook` returns YES bids and NO bids only, with "no asks", and the best bid is the last element ([Get Market Orderbook](https://docs.kalshi.com/api-reference/market/get-market-orderbook)). |
| Status | Booleans such as `active`, `closed` and `archived` ([market details](https://docs.polymarket.com/market-data/market-details.md)). | A `status` enum: `initialized`, `inactive`, `active`, `closed`, `determined`, `disputed`, `amended`, `finalized`. Settled markets end at `finalized` ([market lifecycle](https://docs.kalshi.com/getting_started/market_lifecycle)). |
| Resolution | UMA's optimistic oracle: a bonded proposal, a 2-hour challenge period, and escalation to a UMA vote if disputed. Clarifications are published on-chain via a bulletin board contract and "cannot change the fundamental intent" ([resolution](https://docs.polymarket.com/developers/resolution/UMA)). | After close, a market is determined and `result` is set. A settlement timer runs, and the market can be disputed. Winning contracts receive $1 each ([market lifecycle](https://docs.kalshi.com/getting_started/market_lifecycle), [market settlement](https://docs.kalshi.com/getting_started/market_settlement)). |
| Surfaces | Separate Gamma (metadata), CLOB (books and prices) and Data APIs, plus a market WebSocket ([docs home](https://docs.polymarket.com/)). | REST, WebSocket, FIX, an OpenAPI spec and a demo environment with mock funds ([docs home](https://docs.kalshi.com/), [demo environment](https://docs.kalshi.com/getting_started/demo_env)). |

Three of these rows are traps for a naive core schema:

1. **Order books.** If your core `OrderBook` type has `bids` and `asks`, Kalshi data does not fill it directly. A YES ask is implied by the best NO bid: a NO bid at 0.15 means someone will sell YES at 0.85. Write that rule in the Kalshi adapter, and label the derived level as derived.
2. **Exclusivity flags.** Kalshi's `mutually_exclusive: false` does not mean the markets can all resolve YES together. It means the event's collateral type is not `MECNET`. Polymarket's negative-risk events may include an "Other" outcome that you never see as a named market. Do not let either flag drive an exhaustiveness check without a human-readable outcome space next to it.
3. **Strings everywhere.** Both venues send prices and sizes as strings. Polymarket also nests JSON inside JSON strings. Parse at the edge, keep the raw value, and never let a string reach arithmetic.

## What to preserve, and why

The adapter's job is to translate. The store's job is to remember exactly what the venue said. Keep these six things on every record:

- **Source IDs.** Keep every native identifier, not just one. Polymarket alone gives you a numeric `id`, a `slug`, a `conditionId` and outcome token IDs. Different endpoints accept different ones. Build your internal key from the venue and a stable native ID (`mkt:polymarket:<conditionId>`, `mkt:kalshi:<ticker>`). Never build it from a title.
- **Exact rules.** Store the full rules text as you fetched it, with the fetch time and a SHA-256 fingerprint. Store clarifications as separate, dated records. Summaries are for display. The verbatim text is evidence.
- **Timestamps, in UTC, with their meaning.** Keep the venue's own timestamp (for example, the book's `timestamp`) apart from your `observed_at`. Convert local deadlines to UTC and keep the original wording. A rule that says "11:59 PM ET on December 31" corresponds to 04:59 UTC on January 1 under standard time, and a venue's `endDate` field will show the UTC version.
- **Units.** Normalize prices to a 0–1 probability-of-payout scale per outcome, and record the native unit and the payout per contract. Keep sizes in the venue's unit (shares, contracts) and say which.
- **Status.** Map each venue's status into a small common set (`upcoming`, `open`, `paused`, `closed`, `determined`, `disputed`, `final`, `voided`), and keep the native status next to it. Your common set will be wrong somewhere. The native value lets you fix the mapping later.
- **Resolution provenance.** Record who or what decided the outcome (oracle, exchange), the evidence source, the time of each state change, and a link or transaction reference. A dispute that reverses a proposed outcome should appear as history, not overwrite it.

## A normalized JSON example (hypothetical)

The document below is **hypothetical**. It shows one made-up question, "Will the Fed cut rates at its March 2027 meeting?", listed on two venues in their own shapes:

- On a Polymarket-shaped venue, it is a three-market event: cut, no change, hike. Exactly one market resolves YES.
- On a Kalshi-shaped venue, it is a single binary market.

Every ID starts with `EXAMPLE` or `0xexample`, and every price is invented.

```json
{
  "schema_version": "2026-12-draft",
  "label": "HYPOTHETICAL example. IDs, prices, times and rules text are made up.",
  "venues": [
    { "venue_id": "polymarket", "environment": "production", "native_price": "decimal string 0-1 per share", "payout_per_unit": 1.0 },
    { "venue_id": "kalshi", "environment": "production", "native_price": "dollar string 0-1 per contract", "payout_per_unit": 1.0 }
  ],
  "events": [
    {
      "event_key": "evt:polymarket:EXAMPLE-900001",
      "venue_id": "polymarket",
      "source": { "event_id": "EXAMPLE-900001", "slug": "example-fed-decision-march-2027" },
      "title": "Fed decision in March 2027?",
      "mutually_exclusive": true,
      "outcome_space": ["cut", "no_change", "hike"],
      "market_keys": ["mkt:polymarket:0xexample01", "mkt:polymarket:0xexample02", "mkt:polymarket:0xexample03"]
    },
    {
      "event_key": "evt:kalshi:EXAMPLE-FED-27MAR",
      "venue_id": "kalshi",
      "source": { "series_ticker": "EXAMPLE-FED", "event_ticker": "EXAMPLE-FED-27MAR" },
      "title": "Fed rate cut in March 2027?",
      "mutually_exclusive": false,
      "outcome_space": null,
      "market_keys": ["mkt:kalshi:EXAMPLE-FED-27MAR-CUT"]
    }
  ],
  "markets": [
    {
      "market_key": "mkt:polymarket:0xexample01",
      "venue_id": "polymarket",
      "event_key": "evt:polymarket:EXAMPLE-900001",
      "source": { "market_id": "EXAMPLE-700001", "condition_id": "0xexample01", "slug": "example-fed-cut-march-2027" },
      "question": "Fed cuts rates in March 2027?",
      "yes_if": "cut",
      "rules": {
        "text": "Resolves Yes if the upper bound of the federal funds target range announced in the FOMC statement on March 17, 2027 is lower than the upper bound in effect immediately before that statement. Otherwise resolves No. Source: the FOMC statement published on federalreserve.gov.",
        "resolution_source": "https://www.federalreserve.gov/",
        "fetched_at": "2026-12-08T10:00:00Z",
        "sha256": "9cc3594c01f941b49c5464ed5cc389082a81a0e26d445330f9962907d112f316"
      },
      "status": { "common": "open", "native": { "active": true, "closed": false, "archived": false } },
      "times": { "close_time": "2027-03-17T18:00:00Z", "rules_deadline_text": "March 17, 2027, 2:00 PM ET" },
      "outcomes": [
        { "outcome_key": "mkt:polymarket:0xexample01:yes", "side": "yes", "label": "Yes", "source_token_id": "EXAMPLE-TOKEN-01Y" },
        { "outcome_key": "mkt:polymarket:0xexample01:no", "side": "no", "label": "No", "source_token_id": "EXAMPLE-TOKEN-01N" }
      ],
      "resolution": { "state": "unresolved", "history": [] }
    },
    {
      "market_key": "mkt:polymarket:0xexample02",
      "venue_id": "polymarket",
      "event_key": "evt:polymarket:EXAMPLE-900001",
      "source": { "market_id": "EXAMPLE-700002", "condition_id": "0xexample02", "slug": "example-fed-no-change-march-2027" },
      "question": "No change to Fed rates in March 2027?",
      "yes_if": "no_change",
      "rules": {
        "text": "Resolves Yes if the upper bound of the federal funds target range announced in the FOMC statement on March 17, 2027 equals the upper bound in effect immediately before that statement. Otherwise resolves No. Source: the FOMC statement published on federalreserve.gov.",
        "resolution_source": "https://www.federalreserve.gov/",
        "fetched_at": "2026-12-08T10:00:00Z",
        "sha256": "3804ca60f8b982b4df37cd3f396a79e4727d812e81e8f58acd5174408bc741da"
      },
      "status": { "common": "open", "native": { "active": true, "closed": false, "archived": false } },
      "times": { "close_time": "2027-03-17T18:00:00Z", "rules_deadline_text": "March 17, 2027, 2:00 PM ET" },
      "outcomes": [
        { "outcome_key": "mkt:polymarket:0xexample02:yes", "side": "yes", "label": "Yes", "source_token_id": "EXAMPLE-TOKEN-02Y" },
        { "outcome_key": "mkt:polymarket:0xexample02:no", "side": "no", "label": "No", "source_token_id": "EXAMPLE-TOKEN-02N" }
      ],
      "resolution": { "state": "unresolved", "history": [] }
    },
    {
      "market_key": "mkt:polymarket:0xexample03",
      "venue_id": "polymarket",
      "event_key": "evt:polymarket:EXAMPLE-900001",
      "source": { "market_id": "EXAMPLE-700003", "condition_id": "0xexample03", "slug": "example-fed-hike-march-2027" },
      "question": "Fed hikes rates in March 2027?",
      "yes_if": "hike",
      "rules": {
        "text": "Resolves Yes if the upper bound of the federal funds target range announced in the FOMC statement on March 17, 2027 is higher than the upper bound in effect immediately before that statement. Otherwise resolves No. Source: the FOMC statement published on federalreserve.gov.",
        "resolution_source": "https://www.federalreserve.gov/",
        "fetched_at": "2026-12-08T10:00:00Z",
        "sha256": "7cab6f61d110a23bb41b030137cd6457e7ce5345749305c9cf681838600b48d3"
      },
      "status": { "common": "open", "native": { "active": true, "closed": false, "archived": false } },
      "times": { "close_time": "2027-03-17T18:00:00Z", "rules_deadline_text": "March 17, 2027, 2:00 PM ET" },
      "outcomes": [
        { "outcome_key": "mkt:polymarket:0xexample03:yes", "side": "yes", "label": "Yes", "source_token_id": "EXAMPLE-TOKEN-03Y" },
        { "outcome_key": "mkt:polymarket:0xexample03:no", "side": "no", "label": "No", "source_token_id": "EXAMPLE-TOKEN-03N" }
      ],
      "resolution": { "state": "unresolved", "history": [] }
    },
    {
      "market_key": "mkt:kalshi:EXAMPLE-FED-27MAR-CUT",
      "venue_id": "kalshi",
      "event_key": "evt:kalshi:EXAMPLE-FED-27MAR",
      "source": { "ticker": "EXAMPLE-FED-27MAR-CUT", "event_ticker": "EXAMPLE-FED-27MAR", "series_ticker": "EXAMPLE-FED" },
      "question": "Fed cuts rates in March 2027?",
      "yes_if": "cut",
      "rules": {
        "text": "If the Federal Reserve lowers the upper bound of the federal funds target range in the FOMC statement released on March 17, 2027, the market resolves to Yes. Source: Federal Reserve FOMC statement.",
        "resolution_source": "https://www.federalreserve.gov/",
        "fetched_at": "2026-12-08T10:00:05Z",
        "sha256": "62c34622975a26480efe1782c9252ca9faf7f9493256e4c8a4b9279a3aa65f75"
      },
      "status": { "common": "open", "native": "active" },
      "times": { "close_time": "2027-03-17T18:00:00Z", "rules_deadline_text": "March 17, 2027, 2:00 PM ET" },
      "outcomes": [
        { "outcome_key": "mkt:kalshi:EXAMPLE-FED-27MAR-CUT:yes", "side": "yes", "label": "Cut", "source_token_id": null },
        { "outcome_key": "mkt:kalshi:EXAMPLE-FED-27MAR-CUT:no", "side": "no", "label": "No cut", "source_token_id": null }
      ],
      "resolution": { "state": "unresolved", "history": [] }
    }
  ],
  "quotes": [
    {
      "outcome_key": "mkt:polymarket:0xexample01:yes",
      "unit": "probability",
      "bid": 0.41,
      "ask": 0.43,
      "derived": false,
      "source_ts": "2026-12-08T10:00:01.250Z",
      "observed_at": "2026-12-08T10:00:01.480Z",
      "raw": { "best_bid": "0.41", "best_ask": "0.43", "timestamp": "EXAMPLE-MS-TIMESTAMP" }
    },
    {
      "outcome_key": "mkt:kalshi:EXAMPLE-FED-27MAR-CUT:yes",
      "unit": "probability",
      "bid": 0.40,
      "ask": 0.44,
      "derived": true,
      "derivation": "ask = 1 - best NO bid (0.56)",
      "source_ts": null,
      "observed_at": "2026-12-08T10:00:05.900Z",
      "raw": { "best_yes_bid": ["0.4000", "EXAMPLE-SIZE"], "best_no_bid": ["0.5600", "EXAMPLE-SIZE"] }
    }
  ],
  "equivalence_links": [
    {
      "link_id": "eq:EXAMPLE-fed-cut-march-2027",
      "relation": "equivalent",
      "reviewed_by": "human",
      "reviewed_at": "2026-12-08T11:00:00Z",
      "basis": "Same FOMC statement, same date, same test (upper bound lowered), same source. Times compared in UTC.",
      "members": [
        { "market_key": "mkt:polymarket:0xexample01", "outcome_map": { "yes": "yes", "no": "no" }, "rules_sha256_at_review": "9cc3594c01f941b49c5464ed5cc389082a81a0e26d445330f9962907d112f316" },
        { "market_key": "mkt:kalshi:EXAMPLE-FED-27MAR-CUT", "outcome_map": { "yes": "yes", "no": "no" }, "rules_sha256_at_review": "62c34622975a26480efe1782c9252ca9faf7f9493256e4c8a4b9279a3aa65f75" }
      ]
    }
  ]
}
```

A few details are deliberate:

- **Keys come from venue IDs.** Two markets share the title "Fed cuts rates in March 2027?", but their keys differ because their venues and native IDs differ. They are linked only by the reviewed equivalence link.
- **The Kalshi ask is marked `derived`.** The venue's book had no asks. The adapter computed one from the best NO bid and said how.
- **`source_ts` can be null.** If the venue sent no timestamp for a quote, say so. Do not copy `observed_at` into it.
- **The equivalence link stores rule fingerprints.** If either venue's rules text changes, the link no longer matches what a person reviewed.
- **The deadline is stored twice.** `close_time` is UTC. `rules_deadline_text` keeps the rules' own wording. March 17, 2027 falls after US daylight saving time starts on March 14, so 2:00 PM ET is 18:00 UTC. A week earlier, it would have been 19:00 UTC.

## Validation checks

Run these checks every time you ingest or relink data. The draft's repository check script implements each one and confirms that it catches the matching failure.

1. **Identity.** Every market has at least one native ID. Its key is scoped by venue (`mkt:<venue>:…`). No key is derived from a title.
2. **Rules fingerprint.** `sha256(rules.text)` equals the stored fingerprint. If it does not, someone edited the text without re-fingerprinting it.
3. **Binary outcomes.** Every binary market has exactly one `yes` outcome and one `no` outcome, with unique outcome keys.
4. **Exhaustive, exclusive events.** For an event you treat as mutually exclusive, the markets' `yes_if` values cover the declared outcome space exactly once. Missing a market, or counting one twice, fails. If the venue includes an "Other" or placeholder outcome, it must be in the outcome space.
5. **Units and ranges.** Every normalized quote is in `probability` units, between 0 and 1, and not crossed (bid ≤ ask). A price of `41` means a unit bug, not a 41% chance.
6. **Time.** Every stored timestamp is ISO 8601 in UTC. Each quote has an `observed_at` and the raw payload it came from.
7. **Duplicate titles.** Two markets on the same venue with the same normalized title must have different close times and a recorded reason why they are distinct. Otherwise, treat it as a possible duplicate ingest or a relisted market and stop.
8. **Equivalence still holds.** For every `equivalent` link, each member's current rules fingerprint equals the fingerprint at review. If any changed, downgrade the link to `needs_review` and stop comparing prices until a person checks it again.

A sum check is also useful as a warning, but it is not proof. In a complete, exclusive set, the YES asks should add up to roughly 1 or more, and the YES bids to roughly 1 or less. In the hypothetical example, only the cut market has a quote, so there is nothing to sum yet. A large gap usually means a missing outcome, a stale quote or a unit error before it means a pricing opportunity.

## Failure cases to design for

**Duplicate titles.** Venues relist recurring questions such as monthly data releases, scheduled meetings and annual thresholds with near-identical wording. Polymarket's single-market events are "essentially equivalent" to their market and share its title ([markets and events](https://docs.polymarket.com/concepts/markets-events.md)), so the same words can appear on two record types too. If your join key is a title, the March 2026 and March 2027 versions become one row, and last year's resolution leaks into this year's prices.

**Rules that change.** Rules are not fixed at listing. Polymarket publishes clarifications through its bulletin board and a `market-clarifications` endpoint, and says they "cannot change the fundamental intent" ([resolution](https://docs.polymarket.com/developers/resolution/UMA)). Kalshi's status list includes `amended` ([Get Market](https://docs.kalshi.com/api-reference/market/get-market)). Even a clarification within the original intent can settle the case that matters to you, such as whether an intermeeting cut counts. Store each version. Fingerprint the text. Let a change reopen every equivalence link that depends on it.

**"Same question" with different terms.** Two contracts can share a subject and still differ in the deadline, the timezone, the data source, the threshold (≥ vs >), the handling of revisions or the early-close condition. Treat those as a **related** link, not an **equivalent** one, and never put their prices side by side as if they were the same bet. Basis risk between them is real.

**Exhaustiveness that depends on hidden outcomes.** A three-candidate event with an implicit "anyone else" outcome is not covered by the three named markets. Polymarket's augmented negative-risk events state this outright and advise trading only on named outcomes ([negative risk](https://docs.polymarket.com/concepts/negative-risk.md)). Your outcome space must include the remainder, even if no market quotes it.

**Status mismatch at the edges.** One venue's market is `closed` while the other's is still `active`. A comparison at that moment pairs a live price with a frozen one. Compare only when both members are `open` in your common status, and use each side's own timestamp to decide whether the pair is current enough.

**Environment mix-ups.** Kalshi's demo environment has its own hosts and credentials, uses mock funds, and warns that its prices "may not be reflective of those in real markets" ([demo environment](https://docs.kalshi.com/getting_started/demo_env)). Put `environment` on the venue record so demo data can never join production data.

## A minimal ingestion flow

1. **Fetch** events and markets from each venue's metadata API. Store the raw payload with `observed_at`.
2. **Adapt** each payload into the common entities: parse strings, convert times to UTC, map status, and attach native IDs. Do not decide equivalence here.
3. **Fingerprint** rules text and compare it with the previous version. On a change, write a new rules version and flag dependent links.
4. **Quote** from order-book or price endpoints per outcome, marking derived levels.
5. **Validate** with the checks above. Quarantine records that fail. Do not drop them silently.
6. **Link** markets across venues only through reviewed equivalence links. Automate candidate suggestions (same date, same source, similar text) if you like, but keep a person or a strict rule engine as the last step.
7. **Resolve** by appending resolution states as they arrive (proposed, disputed, determined, final), each with its source and time.

## Try it on the demo

Open Consensusarb's [events page](https://consensusarb.com/events) to see how the demo presents events today: one row per event, with a platform, a probability and a volume, all **sample data**. Then compare it with the model above. The demo's flat record has no outcome, rules fingerprint or equivalence link. Those are the first things a production version would need. The code is open source at [github.com/EricGrill/consensusarb](https://github.com/EricGrill/consensusarb), and the types to start from are in `src/lib/types.ts`. Fork it, swap the flat record for the entities above, and add the validation checks to your test suite.

## Sources

All pages were read on 8 December 2026. Venue APIs change, so check them again before you build against them.

- Polymarket documentation: [docs home](https://docs.polymarket.com/), [markets and events](https://docs.polymarket.com/concepts/markets-events.md), [market details](https://docs.polymarket.com/market-data/market-details.md), [prices and order books](https://docs.polymarket.com/market-data/prices-order-books.md), [negative risk](https://docs.polymarket.com/concepts/negative-risk.md), [resolution](https://docs.polymarket.com/developers/resolution/UMA), [Gamma OpenAPI spec](https://docs.polymarket.com/api-spec/gamma-openapi.yaml)
- Kalshi documentation: [docs home](https://docs.kalshi.com/), [glossary](https://docs.kalshi.com/getting_started/terms), [Get Event](https://docs.kalshi.com/api-reference/events/get-event), [Get Market](https://docs.kalshi.com/api-reference/market/get-market), [Get Market Orderbook](https://docs.kalshi.com/api-reference/market/get-market-orderbook), [market lifecycle](https://docs.kalshi.com/getting_started/market_lifecycle), [market settlement](https://docs.kalshi.com/getting_started/market_settlement), [fixed-point migration](https://docs.kalshi.com/getting_started/fixed_point_migration), [demo environment](https://docs.kalshi.com/getting_started/demo_env)
