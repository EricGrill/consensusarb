# CHA-6999 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day).

| Claim in draft | Source | Result |
| --- | --- | --- |
| Polymarket taker fee is `C × feeRate × p × (1 − p)`, on certain markets | https://docs.polymarket.com/polymarket-learn/trading/fees | Verified, formula quoted from the page |
| Category rates: 0.05 sports, finance, elections; 0.01 economics, culture, weather; 0 geopolitics | same page | Verified |
| Makers are not charged on Polymarket | same page ("Makers are never charged fees") | Verified |
| No Polymarket deposit or withdrawal fee; intermediaries such as Coinbase or MoonPay may charge | same page | Verified |
| Kalshi fee based on expected earnings; some markets differ; some markets have maker fees | https://help.kalshi.com/trading/fees (article dated 19 April 2026) | Verified |
| Kalshi exact fee formula | https://kalshi.com/docs/kalshi-fee-schedule.pdf | **Not verified** (HTTP 429). The draft deliberately does not state a Kalshi formula. Re-check before publishing if one is added. |
| arXiv 2508.03474 title, four authors, submitted 5 Aug 2025 | https://arxiv.org/abs/2508.03474 | Verified |
| Market rebalancing (within one market or condition) vs combinatorial (across markets) arbitrage | same abstract | Verified |
| "realized estimate of 40 million USD of profit extracted" | same abstract | Verified. The draft says "about 40 million USD". |
| Hunch article title and date (19 August 2026); displayed edge becomes a loss after depth, fees and leg risk | https://www.hunch.trade/journal/prediction-market-arbitrage-fees-slippage-fill-risk | Verified. Our example uses different, original numbers. |
| Scanner lists gaps of 15 points or more between market odds and asset-implied probability | `src/app/scanner/page.tsx` subtitle; `src/lib/signals/engine.ts` line 17; live /scanner | Verified |
| Scanner is sample data and places no orders | live https://consensusarb.com/scanner notice | Verified |
| Methodology (thresholds and confidence) is on /settings | `src/app/settings/page.tsx`; live /settings returns 200, /methodology and /how-it-works return 404 | Verified |

## Worked example

All order books, the 0.01 fee rate (applied in Polymarket's published formula shape), the $0.60 funding cost, the 60-day horizon and the 4% hurdle rate are hypothetical. `node scripts/check-cha-6999-draft.mjs` recomputes all 21 printed figures from those inputs and fails if the draft disagrees. `--print` shows the unrounded values.

## Not in scope

No search volume, ranking or traffic figures are claimed. Nothing is published; the draft is not imported by the app.
