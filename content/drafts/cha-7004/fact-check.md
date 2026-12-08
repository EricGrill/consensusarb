# CHA-7004 fact-check

Checked 8 December 2026 against base revision `e4b38bc` (the commit https://consensusarb.com/version.json reported that day).

| Claim in draft | Source | Result |
| --- | --- | --- |
| ESMA paper title, authors (Luca Giordano, Giovanni Siciliano), "ESMA Working Paper No. 1, 2015", January 2015 | https://www.esma.europa.eu/sites/default/files/library/2015/11/esma-wp_3_structured_products_0113.pdf (PDF downloaded and read) | Verified. The cover says "No. 1, 2015"; running page headers say "No. 3, 2014" and the URL says `wp_3`. The draft uses the cover. |
| Quote: probabilities used in pricing "do not represent 'real' probabilities of future events" | same, abstract | Verified, quoted |
| Quote: risk-neutrality "is acceptable for pricing, but not to forecast the future value of an asset" | same, abstract | Verified, quoted |
| Quote: two-state pricing formula "does not depend on the subjective (real-world) probability p" | same, Box 1, after eq. [A.12] | Verified, quoted |
| BoE paper: title, Bhupinder Bahra, Staff Working Paper No. 66, published 1 August 1997 | https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices | Verified |
| Quote: "various techniques for estimating the market's ex ante risk-neutral probability density function"; used for gauging market sentiment | same, abstract | Verified, quoted |
| Breeden and Litzenberger, "Prices of State-Contingent Claims Implicit in Option Prices", *Journal of Business* 51(4), 1978 | Crossref metadata for DOI 10.1086/296025 (resolves to JSTOR 2352653) | Verified (metadata). The draft's description of the result (call-price slope across strikes gives state prices / digital prices) is the standard textbook statement; the paper body was not read. |
| Bliss and Panigirtzoglou, "Option-Implied Risk Aversion Estimates", *Journal of Finance* 59(1), 2004 | Crossref metadata and abstract for DOI 10.1111/j.1540-6261.2004.00637.x | Verified (Wiley page returned 403; abstract read through Crossref) |
| Quotes: "risk-neutral PDFs differ from market expectations due to risk premia"; subjective PDFs "accurately forecast the distribution of realizations, while risk-neutral PDFs do not"; FTSE 100 and S&P 500 options | Crossref abstract for the working-paper version, DOI 10.2139/ssrn.301334 | Verified, quoted. These sentences are in the working-paper abstract, not the published abstract; the draft attributes them to the working paper. |
| Wolfers and Zitzewitz, "Interpreting Prediction Market Prices as Probabilities", NBER Working Paper 12200, 2006 | Crossref metadata for DOI 10.3386/w12200 | Title, authors and date verified. nber.org returned 504, so the abstract was not read; the draft cites only the paper's question (its title), not its findings. |
| Demo compares market odds with "the probability the asset moves imply"; probabilities "come from a simplified model applied to sample data"; ideas are model outputs, not recommendations | `src/app/settings/page.tsx`; live https://consensusarb.com/settings returned 200 with the same text | Verified |
| Demo lists gaps of at least 15 percentage points | `src/lib/signals/engine.ts` `DELTA_THRESHOLD = 0.15`; settings page "A signal needs a gap of at least 15 percentage points" | Verified |
| Demo's implied probability starts at 50% and shifts by a weighted average of related assets' recent % changes; no option-chain extraction | `src/lib/signals/engine.ts` `calculateImpliedProbability` (`baseProb = 0.5`, `baseProb + avgChange * 5`, clamped to 0–1) | Verified |
| Real-world vs risk-neutral definitions, replication, risk premia, pricing kernel intuition | Standard derivatives theory; consistent with ESMA Box 1 and Box 2 | Explained in original words; no external claim beyond the quoted sources |

## Hypothetical examples

All numbers in the two-state world ($100 index, $130/$80 outcomes, 5% rate, 70% real-world probability), the belief table (60/70/80%), the $0.60 mispriced offer, the call prices ($12.40 / $10.50 at strikes 98 / 102) and the 66¢ prediction-market price are made up and labelled **Hypothetical** in the draft. `node scripts/check-cha-7004-draft.mjs` recomputes every printed figure (q = 0.50, replication with 0.02 shares and a $1.524 loan, $0.476 digital, $0.124 arbitrage, the belief table, 2.4-point discount error, +47% / −37% digital expected returns, 0.680 / 1.587 state prices per unit of probability, the 49.9% chain-implied probability, and the 18.4 / 16 / 4-point gaps) and fails if the draft disagrees. It also reads the 15-point threshold and the 50% base from `engine.ts` and the quoted settings wording from `settings/page.tsx`, so the draft fails the check if the app changes. With `--write` it regenerates the SVG bar chart from the same inputs; without it, it fails if the SVG is stale.

## Not in scope

No search volume, ranking or traffic figures are claimed (the check script rejects common phrasings). Nothing is published; the draft is not imported by the app (the check script scans `src/`).
