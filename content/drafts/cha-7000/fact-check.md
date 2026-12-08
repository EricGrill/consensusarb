# CHA-7000 fact check

Draft: `prediction-market-vs-options-implied-probability.md`. Checked 8 December 2026 by R2-D2.
Result key: **Verified** = read on the cited page that day. **Computed** = recomputed by
`scripts/check-cha-7000-draft.mjs` (run by `npm test`). **Hypothetical** = invented for the example and labeled as such.
**Site** = read from this repository at the draft's base commit.

## Source and platform claims

| Claim in draft | Source | Result |
| --- | --- | --- |
| Polymarket: heading "Prices = Probabilities"; displayed price is the bid-ask midpoint unless the spread is over $0.10, then the last traded price | https://help.polymarket.com/en/articles/13364488-how-are-prices-calculated (the docs.polymarket.com URL redirects here; article last modified 2026-03-13) | Verified |
| Breeden & Litzenberger, "Prices of State-contingent Claims Implicit in Option Prices", *Journal of Business* 51(4), 621–651, 1978 | https://econpapers.repec.org/article/ucpjnlbus/v_3a51_3ay_3a1978_3ai_3a4_3ap_3a621-51.htm | Verified (JSTOR page blocked automated reads, so EconPapers is cited) |
| Bahra (1997), "Implied risk-neutral probability density functions from option prices: theory and application", Bank of England Staff Working Paper No. 66; estimates the market's risk-neutral density from option prices | https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices | Verified |
| SPX options are European-style ("can only be exercised at expiration") and cash-settled; PM-settled Weeklys use symbol SPXW; AM-settled series exist | https://www.cboe.com/tradable_products/sp_500/spx_options/ | Verified |
| Standard third-Friday SPX options are AM-settled on a special opening quotation built from constituents' opening prices; SPXW settle on the closing value | https://cdn.cboe.com/resources/spx/Settlement_of_Standard_AM_Settled_SP_500_Index_Options.pdf | Verified from Cboe's settlement guide as returned by a Cboe-restricted search; the SPX product page itself does not use the term "SOQ", so the draft describes it in words |
| Moontower article title and date (26 Nov 2025); quote "Vertical spread price/Distance between the strikes ~ probability of asset expiring above" the midpoint; notes the lognormal estimate can understate the probability when skew is present | https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/ | Verified. Byline is "editor", so the draft names the site, not a person. The page does not discuss fees, settlement mismatch or risk-neutral vs real-world probability; the draft does not attribute those points to it |
| Single-stock and ETF options are usually American-style | General market knowledge; not tied to a cited page | Stated with "usually"; not load-bearing for the example |
| Risk-neutral probabilities put more weight on bad outcomes than real-world forecasts for an equity index | Standard finance result (risk premium); consistent with the BoE paper's framing of "risk-neutral" densities | Stated with "tends to"; no number claimed |
| Kalshi S&P 500 settlement rules | help.kalshi.com page 404; kalshi.com returned 429 | **Not verified.** The draft therefore makes no Kalshi-specific claim and tells readers to read each contract's rules |

## Site claims

| Claim in draft | Source | Result |
| --- | --- | --- |
| Consensusarb signals need a gap of at least 15 percentage points | `src/app/settings/page.tsx`; `DELTA_THRESHOLD = 0.15` in `src/lib/signals/engine.ts` | Site |
| Preview runs on simulated sample values, not live feeds | `src/app/settings/page.tsx` ("Simulated sample values. Live data feeds are not connected.") | Site |
| Preview uses a simplified model of related asset moves, not option spreads | `calculateImpliedProbability` in `src/lib/signals/engine.ts` (weighted average of asset % changes around 0.5) | Site |
| `/settings` and `/scanner` exist | `src/app/settings/page.tsx`, `src/app/scanner/page.tsx` | Site |

## Worked example

| Figure | Result |
| --- | --- |
| Contract, threshold 7,000, pricing date 9 Dec 2026, all option and prediction-market prices, 4.0% rate | Hypothetical, labeled in the draft |
| 19 March 2027 is a Friday, the third Friday of March, 100 days after 9 Dec 2026 | Computed |
| DF = e^(−0.04 × 100/365) = 0.9891 | Computed |
| Spread prices 25.70 / 24.10 / 22.50; probabilities 52.0% / 48.7% / 45.5% | Computed |
| Midpoint delta 6.7 points; tradeable delta 1.5 points | Computed |

## Claims deliberately not made

- No search volume, ranking or traffic figures.
- No live prices, real index levels or forecasts; the 7,000 threshold is illustrative.
- No statement that any gap is profitable or will close.
