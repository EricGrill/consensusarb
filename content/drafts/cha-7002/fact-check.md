# CHA-7002 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day).

| Claim in draft | Source | Result |
| --- | --- | --- |
| The brief's Polymarket URL now redirects to the help center | https://docs.polymarket.com/polymarket-learn/markets/how-are-markets-resolved (HTTP 307 to help.polymarket.com/en/articles/13364518) | Verified. The draft cites both URLs. |
| Polymarket: an outcome must be "proposed", with a USDC.e bond that is forfeited if the proposal is unsuccessful or too early; the bond is $750 | https://help.polymarket.com/en/articles/13364518-how-are-prediction-markets-resolved (dated 11 Jan 2026) | Verified, quoted |
| Polymarket: "a challenge period of 2 hours" | same page, and the dispute page | Verified, quoted |
| Anyone can dispute; the challenge bond equals the proposer bond (usually $750) | https://help.polymarket.com/en/articles/13364551-how-are-markets-disputed (dated 5 Apr 2026) | Verified |
| Debate period of 24 to 48 hours, then a UMA vote that "takes approximately 48 hours" | same page | Verified, quoted |
| Four results: proposer wins, disputer wins, too early, Unknown/50-50; 50-50 "resolves to 50 yes and 50 no" | same page | Verified, quoted |
| Once finalized by UMA, outcomes are immutable | same page ("Once finalized by UMA, outcomes are immutable.") | Verified |
| UMA: each request names a bond and a minimum challenge period; undisputed proposals are "settled as correct" | https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work | Verified, quoted |
| UMA DVM: 24-hour commit period, 24-hour reveal period; resolves at a 65% majority of staked UMA | same page | Verified |
| Kalshi Rules Summary covers value, timeline and verification source, and "rules summaries do not contain the entire text of the full rules" | https://help.kalshi.com/en/articles/13823823-rules-summary (dated 10 Mar 2026) | Verified, quoted |
| Kalshi market rules name an outcome verification source; "a market remaining open or undetermined is in no way an indication..." | https://help.kalshi.com/en/articles/13823822-market-rules (dated 17 Mar 2026) | Verified, quoted |
| Kalshi markets close when the outcome occurs or at a listed date and time | https://help.kalshi.com/en/articles/13823825-timeline-and-payout (dated 10 Mar 2026) | Verified |
| "About four days in the typical case" of dispute delay, no published maximum | Derived: 24-48 h debate + ~48 h vote after the 2 h challenge period (Polymarket dispute page); UMA vote needs a 65% majority (UMA docs), so a failed vote or re-proposal can run longer | Consistent with source. Stated as a typical estimate, not a ceiling. |
| 11:59 p.m. ET on 31 Dec is 04:59 UTC on 1 Jan | EST is UTC−5 (no DST in December); recomputed in `scripts/check-cha-7002-draft.mjs` | Verified |
| A touch contract is never less likely to pay than a terminal one with the same source and window | Logic: every path that ends above the level has touched it | Verified by argument. The draft states the same-source, same-window condition. |
| Events page has a sample row "Bitcoin reaches $100k in 2026" and shows sample data | Live https://consensusarb.com/events and `/api/markets/predictions` (Polymarket, sample); page notice says "sample values, not live markets" | Verified |
| Events page shows title, platform, probability and volume, but not rules | `src/app/events/page.tsx` | Verified |
| Scanner is sample data | Live https://consensusarb.com/scanner notice | Verified |
| All worked-example prices and payoffs | `node scripts/check-cha-7002-draft.mjs --print` | Recomputed: 16 figures and the four full scenario rows match |

## Not claimed (deliberately)

- How many disputes Polymarket allows before a UMA vote. The help pages read on 8 Dec 2026 do not say, so the draft doesn't either.
- Kalshi's procedure when a verification source is unavailable, and Kalshi settlement timing in hours. Not found in the help articles read.
- Any search volume, ranking or traffic figure. Search Console and demand data were unavailable.

The two contracts in the side-by-side example are invented. They don't describe any real listing.
