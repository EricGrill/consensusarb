# CHA-7003 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day).

| Claim in draft | Source | Result |
| --- | --- | --- |
| Dune article title, author (Filippo Armani), date 21 May 2026 | https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch | Verified |
| Prediction markets price a move at one meeting; FedWatch prices the rate after a meeting across the path of earlier meetings | same | Verified |
| Quote "The three sources are not asking the same question." | same | Verified |
| Gaps of 20¢+ months out, converging in the final weeks | same (20+¢ April gap in Nov–Dec; convergence in final 2–3 weeks) | Verified |
| About $12M comparable notional on Kalshi, $232M on Polymarket; futures volume "in the hundreds of billions" | same | Verified |
| Moontower title, date 26 Nov 2025; vertical spreads estimate binary probability; touch vs settle | https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/ | Verified. Byline is "editor", so the draft names no author. |
| Quote "The mechanics of an arbitrage here are complicated as it requires dynamic hedging." | same | Verified |
| Polymarket Fed market: upper bound of target range; change in upper bound; off-bucket moves "rounded up to the nearest 25" | Polymarket event `fed-decision-in-december`, rules text read through `https://gamma-api.polymarket.com/events?slug=fed-decision-in-december` (the web page did not render its rules) | Verified, quoted |
| Kalshi FEDDECISION underlying is FOMC "decisions to change (or not change) the target federal funds rate range"; cancelled meeting → "No change" resolves Yes; expiration 2:05 PM ET after the decision; "Market Outcome Review Process" | https://assets.kalshi.com/contract_terms/FEDDECISION.pdf; series metadata from `https://api.elections.kalshi.com/trade-api/v2/series/KXFEDDECISION` | Verified, quoted |
| FOMC cut 100 bps Sept–Dec 2024, 5.25–5.50% to 4.25–4.50% | https://www.federalreserve.gov/monetarypolicy/openmarket.htm (2024: −50 to 4.75–5.00, −25 to 4.50–4.75, −25 to 4.25–4.50) | Verified |
| 10-year Treasury yield 3.63% on 16 Sept 2024 and 4.57% on 19 Dec 2024 | FRED DGS10 CSV, https://fred.stlouisfed.org/series/DGS10 | Verified |
| Scanner lists gaps of 15 points or more; sample data; heuristic, not recommendations | `src/app/scanner/page.tsx` (subtitle and footnote), `src/lib/signals/engine.ts` (`DELTA_THRESHOLD = 0.15`); live /scanner returns 200 | Verified |
| Methodology at /settings maps events to related assets such as bond funds and estimates the implied probability | `src/app/settings/page.tsx`; live /settings returns 200, /methodology returns 404 | Verified |
| CME FedWatch / fed funds futures contract specifications | cmegroup.com | **Not verified** (403 / timeouts). The draft makes no CME claim beyond what Dune states. |
| Duration approximation (≈ −duration × yield change) | Standard textbook approximation | No external page verified (investor.gov 403, FINRA 404). The draft labels it an approximation inside a hypothetical example. |

## Hypothetical examples

All contract prices (0.60/0.37, 0.58/0.38, NO at 0.38), the 1,000-contract size, the $20,000 fund position, the 16-year duration and the yield scenarios are made up. `node scripts/check-cha-7003-draft.mjs` recomputes every printed figure (both payoff tables, the $32/bp sensitivity, the $384 hedge sizing, both breakevens) and fails if the draft disagrees. With `--write` it regenerates the two SVG payoff diagrams from the same inputs; without it, it fails if they are stale.

## Not in scope

No search volume, ranking or traffic figures are claimed. Nothing is published; the draft is not imported by the app.
