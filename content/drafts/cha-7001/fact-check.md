# CHA-7001 fact-check

Checked 8 December 2026 against base revision `e4b38bc`. Platform rules were read from the platforms' public APIs that day. Quotes were matched against fetched page text. `node scripts/check-cha-7001-draft.mjs` (run by `npm test`) recomputes every derived figure and checks that the draft prints it.

| Claim in draft | Source | Result |
| --- | --- | --- |
| Dune article title, author Filippo Armani, published 21 May 2026 | https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch | Verified (read via fetch tool; direct curl returns 403) |
| Quote: prediction markets ask "will the Fed change rates at this specific meeting? — conditional on whatever rate is in effect entering the meeting" | same | Verified, quoted |
| Quote: FedWatch asks "what is the probability the terminal rate after this meeting is X%? — marginalized over the path of all intermediate meetings..." | same | Verified, quoted |
| Quote: the two "coincide on the meeting date and when no intermediate meetings exist in between. They diverge..." | same | Verified, quoted |
| Quote: November 2025, 20¢ richer, "held for six weeks", within 1¢ by April 28 | same, introduction | Verified, quoted. Dune's findings list says "within 1–2¢" over the final 2–3 weeks; the draft quotes only the April 28 sentence. |
| Peak gaps 5–15¢ (Jan), 8–14¢ (Mar), 20+¢ (Apr, Nov–Dec) | same, findings | Verified, quoted |
| Kalshi vs Polymarket "~1¢ on average", sign switched | same, findings | Verified |
| Quote: "Polymarket was pricing the April action only, while FedWatch was pricing the full path through December, January, March, and April" | same | Verified, quoted |
| Quote: gap "shouldn't be read as 'prediction markets called the hold before FedWatch did.'" | same | Verified, quoted |
| Dune gives no per-venue levels at each date | same | Verified; the draft says so and invents none |
| FedWatch: EFFR(Avg) = 100 − price; non-meeting month links end/start rates; EFFR(Start) formula; change ÷ 25 bps; integer + remainder | https://www.cmegroup.com/articles/2023/understanding-the-cme-group-fedwatch-tool-methodology.html (cmegroup.com blocks fetches; read the Wayback copy of 30 Nov 2026, `web.archive.org/web/20261130152022/...`) | Verified |
| CME example: 21 Sep 2022, ZQV2 96.9400 → 3.0600; ZQU2 97.4475 → 2.5525; N = 21, M = 9; start 2.3350; change 0.7250; 2.9 hikes; 10% / 90% | same | Verified; recomputed by the check script |
| Quotes: "unconditional probabilities ... binary probability tree"; "multiplying the probabilities of each outcome..."; "all target rate levels above (or below) the current target rate"; "react proportionally to the size of the hike/cut"; "may be subject to variation if any tenet is compromised" | same | Verified, quoted |
| Assumptions: multiples of 25 bps; end rate = next month's start rate; EFFR bounded below by zero | same | Verified |
| Author Arthur Lobao | same | Verified (byline). No publication date is shown on the page; the draft gives none. |
| Kalshi contract name "Will the Federal Reserve do <action> at <meeting>?" | https://assets.kalshi.com/regulatory/product-certifications/FEDDECISION.pdf (dated 5 Apr 2023) | Verified |
| Kalshi decision outcomes: Hike >25bps, Hike 25bps, Fed maintains rate, Cut 25bps, Cut >25bps; "mutually exclusive: at most one can resolve to Yes"; cancelled meeting → "Fed maintains rate" Yes | `api.elections.kalshi.com/trade-api/v2/markets?series_ticker=KXFEDDECISION&status=open` (KXFEDDECISION-26DEC rules) | Verified 2026-12-08 |
| Kalshi Fed funds rate market: "greater than 3.50% following the Federal Reserve's Apr 29, 2026 meeting"; resolved YES | `.../historical/markets/KXFED-26APR-T3.50` | Verified |
| Kalshi April 2026 "Fed maintains rate" resolved YES; Jan and Mar 2026 holds YES; Dec 2025 Cut 25bps YES | `.../historical/markets/KXFEDDECISION-26APR-H0`, `-26JAN-H0`, `-26MAR-H0`, `-25DEC-C25` | Verified |
| Polymarket April 2026 event: four outcomes; resolves on change in upper bound "versus the level it was prior to" the meeting; rounds "up to the nearest 25"; "no statement ... by the end date of the next scheduled meeting" → No change; resolved No change | https://gamma-api.polymarket.com/events?slug=fed-decision-in-april | Verified, quoted |
| Polymarket shows midpoint; last trade if spread wider than $0.10 | https://docs.polymarket.com/concepts/prices-orderbook.md | Verified 2026-12-08 (see CHA-7005 fact-check) |
| FOMC dates 9–10 Dec 2025, 27–28 Jan, 17–18 Mar, 28–29 Apr 2026 | https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm | Verified |
| Upper bound 4.00% → 3.75% effective 11 Dec 2025; unchanged through April 2026 | https://fred.stlouisfed.org/series/DFEDTARU (CSV) | Verified |
| Consensusarb events page and methodology ("What Consensusarb does") on /settings; site shows simulated sample values, places no orders | https://consensusarb.com/events, https://consensusarb.com/settings | Verified live (HTTP 200) |
| Two-meeting tree (0.60 / 0.70 / 0.40 → 0.58, 0.16 / 0.66 / 0.18, 42-point gap) | Hypothetical, labelled in draft | Recomputed by the check script |

Not claimed: search volume, rankings, traffic, live prices, which source is more accurate, or any trading result.
