# CHA-7005 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day). Quotes were matched against the fetched page text.

| Claim in draft | Source | Result |
| --- | --- | --- |
| Paper title, four authors, arXiv:2508.03474, submitted 5 Aug 2025 (v1 only) | https://arxiv.org/abs/2508.03474 | Verified |
| Quote: collective prices of all related outcomes "should be $1" | https://arxiv.org/html/2508.03474 (abstract/introduction) | Verified, quoted |
| Markets that resolved 1 Apr 2024 – 1 Apr 2025 | same, data collection section ("from 1st April 2024 to 1st April 2025") | Verified |
| "realized estimate of 40 million USD of profit" across the strategies measured | same, abstract (body total $39,587,585.02) | Verified |
| 662 of 1,578 NegRisk (multi-condition) markets had at least one opportunity within the paper's thresholds | same, section 7 | Verified |
| Prices are token-weighted averages of executed trades, not order-book snapshots | same, section 6 ("calculate a weighted average price for each position, weighted by the token amount") | Verified |
| Quote: non-atomic, "only a subset of the attempts may succeed" | same, section 6 | Verified, quoted |
| Quote: fees not modelled "because Polymarket currently does not charge per trade executed" | same, section 7 | Verified, quoted. Draft notes this has since changed. |
| Polymarket displayed price = midpoint; last trade if spread wider than $0.10; "you'll pay the ask ... or receive the bid" | https://docs.polymarket.com/concepts/prices-orderbook.md | Verified, quoted |
| Buy YES $0.60 + buy NO $0.40 match because they sum to $1.00 and create a complete set | same | Verified |
| "Splitting `1 pUSD` creates 1 Yes position and 1 No position"; merge returns collateral | https://docs.polymarket.com/concepts/positions-tokens.md | Verified, quoted |
| Taker fee `fee = C × feeRate × p × (1 - p)`; 0.05 elections, 0.01 economics; makers never pay | https://docs.polymarket.com/trading/fees.md | Verified on 2026-12-08. Rates change; the draft dates them. |
| Some multi-outcome events add outcomes later; "Only trade on **named outcomes**" | https://docs.polymarket.com/concepts/negative-risk.md | Verified, quoted |
| 50-50 resolution: "each token redeems for $0.50"; disputed resolution "4-6 days total" | https://docs.polymarket.com/concepts/resolution.md | Verified, quoted |
| Kalshi: "A **YES BID** at price X is equivalent to a **NO ASK** at price ($1.00 - X)" | https://docs.kalshi.com/getting_started/orderbook_responses | Verified, quoted |
| Kalshi pays $1 per contract to the winning side | https://docs.kalshi.com/getting_started/market_settlement.md | Verified |
| Scanner lists gaps of 15 points or more, on sample data; quote "outputs of a simplified heuristic on sample data" | `src/app/scanner/page.tsx` (subtitle, footnote); `src/lib/signals/engine.ts` (`DELTA_THRESHOLD = 0.15`); live https://consensusarb.com/scanner returned 200 | Verified |
| Kalshi fee formula | https://kalshi.com/docs/kalshi-fee-schedule.pdf | **Not verified** (HTTP 429). The draft makes no Kalshi fee claim and uses Polymarket's documented formula for the worked example. |

## Hypothetical examples

All bids, asks, last trades, sizes and the four-candidate market are made up. `node scripts/check-cha-7005-draft.mjs` (chained into `npm test`) recomputes every printed figure: the linked-book NO side from the YES side, all four sum columns, the thin-market spread and last-trade sum, the four-outcome set cost, the 300-set depth cap, the next-level set cost, and both fee rows. It fails if the draft disagrees, if a required source/label/link is missing, or if `src/` references the draft.

## Not in scope

No search volume, ranking or traffic figures are claimed. Nothing is published; the draft is not imported by the app.
