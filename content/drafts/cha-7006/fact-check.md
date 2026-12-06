# CHA-7006 fact check

Checked 6 December 2026 against public docs and consensusarb revision `e4b38bc`. The article is an unpublished draft under `content/drafts/`. Nothing in `src/app` imports it, so merging the PR does not add a public page. A later merge to `master` still runs this repo's existing release pipeline; this draft does not change routes, copy, or sample data.

## Claims checked

| Claim in the draft | Evidence |
| --- | --- |
| Polymarket treats prices and order books as separate objects | [Prices & Orderbook](https://docs.polymarket.com/concepts/prices-orderbook) and [Prices and Order Books](https://docs.polymarket.com/market-data/prices-order-books). The market-data page says an outcome's price reflects what traders will pay, while the order book shows resting bids and asks. |
| Displayed price is the midpoint; a spread wider than $0.10 shows the last traded price; a buyer pays the ask | Concept page, including the $0.34 / $0.40 example that displays $0.37 and trades at $0.40. The Harbor City book is labeled hypothetical and is not that example. |
| Spread is best ask minus best bid; a narrower spread means the two sides are closer | Market-data page, Spread section. |
| Order-book levels carry a price and a size; a large order can move the price | Market-data `OrderBookLevel` (`price`, `size`). Concept page: the book has no trading size limit, and large orders may move the price, so depth should be checked before trading in size. |
| Event live volume is cumulative one-side taker volume in shares | Analytics page, Event Live Volume. Data API unit note: bare volume and size are shares; `taker_` volumes are one-side. |
| Open interest on Polymarket is priced gross open interest in USDC, summed across outcomes with no netting | [Get open interest](https://docs.polymarket.com/api-reference/markets/get-open-interest): `Σ ((shares − fee_receiver_shares)/1e6 · outcome_price)`. The article's 11,000-share figure is the hypothetical teaching stock, not this formula. |
| Confidence on `e4b38bc` uses volume, mapped-asset count, and freshness, and caps at 0.95 | `src/lib/signals/engine.ts` lines 190–208. Settings page and the live settings copy on 6 December 2026 say the same three inputs in prose. |
| The brief's line range 179–196 is not the confidence function at this revision | Lines 179–188 are the remainder of `calculateImpliedProbability`. `calculateConfidence` begins at line 190. The draft cites 190–208. |
| Sample events expose title, platform, probability, and volume, with a dollar prefix in the table | `src/app/events/page.tsx` headers and the `'$' + formatCompactNumber` cell. `PredictionEvent` has no open interest, bid, ask, or depth field. |
| Sample volumes and the Bitcoin gap | `src/lib/mcp/prediction-markets.ts` volumes 1,250,000 / 3,400,000 / 8,900,000 / 450,000 / 890,000. BTC-USD `changePercent` is 1.87 in `src/lib/mcp/market-data.ts`. Implied probability is `0.5 + (0.0187 × 5) = 0.5935`. Gap versus 0.45 is 0.1435, below `DELTA_THRESHOLD` of 0.15, so no scanner row. |
| Inside-the-hour confidence figures | Fed 0.85, ETH 0.75, recession 0.60, tariffs 0.60. `GET https://consensusarb.com/api/signals` on 6 December 2026 returned those four values and omitted Bitcoin. `updatedAt` on the sample module is `new Date()` at load, so the freshness bonus depends on process age. The draft says so. |
| No live feeds | Settings page: "Simulated sample values. Live data feeds are not connected." Preview notice: sample values, no orders, not investment advice. |

## Arithmetic

- Spread: 0.50 − 0.46 = 0.04. Midpoint: (0.46 + 0.50) / 2 = 0.48.
- 500-share buy: 150 × 0.50 + 350 × 0.53 = 75 + 185.50 = 260.50. Average 260.50 / 500 = 0.521.
- Full ask: 150 × 0.50 + 400 × 0.53 + 1,000 × 0.58 = 75 + 212 + 580 = 867 for 1,550 shares. Average 867 / 1,550 = 0.559354…. 2,000 − 1,550 = 450 unfilled.
- `scripts/check-content-draft.mjs` recomputes these and checks the draft text.

## Left out on purpose

- No search-volume, ranking, or traffic numbers.
- The perps book-depth history endpoint was not used. Its description mentions stock splits and instrument ids, so it is a different product from the prediction-market CLOB.
- Documentation example payloads (sample condition ids and example USDC totals) are not quoted as current market statistics.
- No claim that a confidence score, a sample probability, or the hypothetical book predicts an event or earns a return.

## Re-check before anyone publishes

- Re-read the four Polymarket URLs. The docs site was mid-migration (Protocol V2, pUSD, Data API v2) on the check date.
- Re-read `calculateConfidence` if `engine.ts` moves.
- Drop or recompute the 6 December API sentence if the sample events change.
- Keep `draft: true` until a separate, authorized change adds a public route.
