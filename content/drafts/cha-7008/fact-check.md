# CHA-7008 fact check

Draft: `prediction-market-arbitrage-backtest.md`. Checked 8 December 2026 by R2-D2.
Result key: **Verified** = read on the cited page that day. **Computed** = recomputed by
`scripts/check-cha-7008-draft.mjs`. **Hypothetical** = invented for the example and labeled as such.

## Platform and source claims

| Claim in draft | Source | Result |
| --- | --- | --- |
| Polymarket taker fee `fee = C × feeRate × p × (1 − p)`; 0.05 for sports, finance, elections; 0.01 for economics, culture, weather; 0 for geopolitics; makers not charged | https://docs.polymarket.com/polymarket-learn/trading/fees | Verified |
| Polymarket price-history endpoint returns time-stamped prices; `fidelity` is in minutes | https://docs.polymarket.com/developers/CLOB/timeseries | Verified |
| One-minute data lasts at least 7 days; three-hour and twelve-hour data is permanent | https://docs.polymarket.com/market-data/prices-order-books | Verified (quoted as "at least"; the page calls these floors) |
| Polymarket order-book endpoint returns the current resting bids and asks | https://docs.polymarket.com/market-data/prices-order-books | Verified. No historical book endpoint was found on the pages read; the draft says "current" and does not claim none exists anywhere |
| Market WebSocket channel streams full book snapshots and level changes | https://docs.polymarket.com/api-reference/wss/market | Verified (`book` and `price_change` messages) |
| UMA Optimistic Oracle; 2-hour challenge period; disputed resolution 4–6 days total | https://docs.polymarket.com/concepts/resolution | Verified (also 2 hours on the help-center article) |
| Cancelled or postponed events can resolve at "last fair market price", redeeming between $0.00 and $1.00 | https://docs.polymarket.com/concepts/resolution | Verified |
| Kalshi fee is based on the contract's expected earnings; some markets differ; some charge maker fees; full schedule is a linked PDF | https://help.kalshi.com/trading/fees | Verified. The PDF itself was not read, so the draft gives no Kalshi formula |
| Kalshi candlesticks: 1-minute, 1-hour, 1-day, with bid/ask/trade-price OHLC | https://docs.kalshi.com/api-reference/market/get-market-candlesticks | Verified |
| Kalshi trades endpoint lists executed trades | https://docs.kalshi.com/api-reference/market/get-trades | Verified |
| Kalshi order-book endpoint returns the current book | https://docs.kalshi.com/api-reference/market/get-market-orderbook | Verified |
| Settled data past a cutoff moves to historical endpoints, which list markets, candlesticks, trades, fills, orders, positions, no order book | https://docs.kalshi.com/getting_started/historical_data | Verified |
| arXiv:2508.03474 title and authors (Saguillo, Ghafouri, Kiffer, Suarez-Tangil), 2025 | https://arxiv.org/abs/2508.03474 | Verified (v1, 5 Aug 2025) |
| Paper uses on-chain historical order-book data; markets resolved 1 Apr 2024 – 1 Apr 2025 | arXiv HTML v1, abstract and §1 | Verified verbatim |
| Paper separates single-market/condition arbitrage from combinatorial arbitrage | arXiv abstract | Verified |
| "realized estimate of 40 million USD of profit extracted" | arXiv abstract | Verified; draft labels it realized profit, not a backtest |
| Paper excluded fees because Polymarket "currently does not charge per trade executed" | arXiv HTML v1, §7.1 | Verified verbatim |
| Assymetrix article: title, date 28 Aug 2026, settlement records "often carry timestamps or metadata that leak the outcome", join after the price window, sequence ids | https://www.assymetrix.com/learn/prediction-market-backtesting-a-quant-framework | Verified. Vendor content; labeled as such in the draft |
| "The Probability of Backtest Overfitting", Bailey, Borwein, López de Prado, Zhu, revised February 2015 | https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf (title page) | Verified. SSRN page returned 403, so no journal is cited |

## Consensusarb claims

| Claim in draft | Source | Result |
| --- | --- | --- |
| Paper trade fills full size at once at one price, no fee, latency, depth or partial fill | `src/lib/trading/paper-trading.ts` `executeTrade` | Verified in code at `e4b38bc` |
| Prediction leg priced at the event probability, not an ask | `src/lib/trading/paper-trading.ts` (`predictionPrice = signal.event.probability` or `1 − …`) | Verified |
| Public site: paper trading off, prices are simulated sample data | `src/app/settings/page.tsx`, `src/components/layout/preview-notice.tsx`, `src/lib/runtime/mode.ts` | Verified |
| `/portfolio` and `/settings` exist; repo link | `src/app/portfolio/page.tsx`, `src/app/settings/page.tsx` (`SOURCE_URL`) | Verified |

## Worked example

All inputs are **hypothetical** (signal counts, sizes, edges, latency, unwind loss, the mismatched pair, 45 days, 4% hurdle).
Every printed figure ($900.00, $560.00, $207.48, $39.10, $168.38, $122.18, −$380.00, −$257.82, $7,772.52, $38.33,
−$296.15, 57%, 86%, 0.163) is **Computed** by `node scripts/check-cha-7008-draft.mjs`. The fee per pair uses
Polymarket's published formula shape at a 0.01 rate on legs of 0.42 and 0.55 (0.4911¢, printed as ≈ 0.49¢).

## Not claimed

- No search volume, ranking or traffic figures.
- No live signals, returns or performance from Consensusarb.
- No Kalshi fee formula (PDF not read).
