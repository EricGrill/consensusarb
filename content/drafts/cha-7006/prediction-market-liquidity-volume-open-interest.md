---
title: "Prediction Market Liquidity: Volume vs Open Interest vs Order-Book Depth"
description: "Volume and open interest describe past trades and outstanding positions. Current order-book depth is what shows whether a prediction-market order can be filled, and at what average price."
slug: prediction-market-liquidity-volume-open-interest
draft: true
ticket: CHA-7006
keyword: prediction market liquidity volume open interest
checked: 2026-12-06
---

# Prediction Market Liquidity: Volume vs Open Interest vs Order-Book Depth

This draft is unpublished. It is not a page on consensusarb.com, and it is not a live signal or a recommendation to trade.

**Which liquidity measure tells you whether a prediction-market price is reliable and a position can actually be filled?** Current order-book depth, read with the bid-ask spread, is the measure that prices a fill. It lists the shares still open at each price, so you can see how an order of a given size walks those levels and what average price it pays. Volume is a record of trading that already happened. Open interest is a stock of positions people still hold. A busy history and a large stock of positions can sit next to a thin book. None of these figures is a measure of forecast accuracy. A market can be easy to trade and still be wrong about the event.

The phrase people search for, prediction market liquidity volume open interest, bundles three different questions. This article keeps them separate, walks one hypothetical book, and then shows how the Consensusarb preview turns volume into a confidence score without ever reading a book.

## One hypothetical market

**Hypothetical example.** Harbor City, the seawall bond, and the order book are invented for the explanation. They are not a Polymarket market, a Kalshi market, or a row in the Consensusarb sample data.

The question is: "Will the Harbor City council approve the seawall bond by 30 June 2027?" Yes shares are priced in dollars from $0.00 to $1.00, the same price-as-probability convention Polymarket documents for its own markets. A share at $0.50 is a 50% price. This book uses that convention so the arithmetic is easy to follow. It is still a made-up book.

Thirty-day volume in this example is 62,000 Yes shares already traded. Open interest, in the plain sense used for this example, is 11,000 Yes shares that someone still holds. The resting book, the only part that can fill a new order, is much smaller:

| Bids (buy Yes) | Size | Asks (sell Yes) | Size |
| --- | ---: | --- | ---: |
| $0.46 | 200 | $0.50 | 150 |
| $0.44 | 500 | $0.53 | 400 |
| $0.40 | 800 | $0.58 | 1,000 |

The best bid is $0.46. The best ask is $0.50. Those two prices are the touch.

## Volume

Volume counts trades that have already matched. In the Harbor City example, 62,000 Yes shares changed hands over the prior 30 days. That history is evidence that people have traded the question. It is a description of activity.

Polymarket publishes volume and the order book as different objects. Its event live-volume figure is cumulative one-side taker volume in shares: the taking side of trades, totaled by market. Its order book is the separate list of resting bids and asks, each level a price and a size. A volume series can be large because of a burst of trading last week. After those trades match, the shares that were resting are gone. The volume number stays large. The book is whatever limit orders remain.

High historical volume alone does not establish current executable liquidity. The Harbor City market's 62,000 shares of history do not put 62,000 shares on the ask. The ask offers 1,550 shares in total.

Volume also says nothing about whether the price is a good forecast. Forecast accuracy is a comparison of prices with later outcomes, across many questions. A heavily traded market can be confidently wrong. Activity and calibration are different measurements.

## Open interest

Open interest, in the ordinary teaching sense used for the Harbor City book, is the inventory people still hold: here, 11,000 Yes shares that have not been sold or redeemed. It is a stock. Volume is a flow. The 62,000 shares that traded include shares that were bought and later sold. Those round trips raise volume and can leave open interest unchanged. A position opened and kept raises open interest even when the book in front of a new order is thin.

Polymarket's published open-interest figure is more specific than that teaching definition, and it is still not the order book. The Data API describes `GET /v2/oi` as priced gross open interest in USDC. For each market the value is the sum, across every outcome, of `((shares − fee_receiver_shares) / 1e6) × outcome_price`, with no netting. The value is marked using outcome prices. It does not list the size available at the best ask, and it does not net long exposure against short exposure the way a futures open-interest statistic does. A large number there means a large marked value of outstanding positions. The fill price of a new order still comes from the resting book.

## The bid-ask spread

The spread is the gap between the best ask and the best bid. Polymarket's market-data docs define it that way, and they note that a narrower spread means the two sides of the book are closer together. On the Harbor City book the spread is $0.50 − $0.46 = $0.04.

Polymarket's concept guide also says the price a visitor sees is the midpoint of that spread, and that a spread wider than $0.10 is shown as the last traded price instead. The Harbor City spread is $0.04, so the same midpoint convention would display ($0.46 + $0.50) / 2 = $0.48, a 48% price. The guide's own example makes the execution point: you do not trade at the displayed midpoint. A buyer pays the ask. A seller receives the bid. Buying one share of Harbor City Yes pays $0.50, two cents above the $0.48 display. The spread prices that one-share crossing. It does not price a larger order, because the next shares sit at worse levels.

## Order-book depth, and how size changes the average price

Depth is the size resting at each price. Polymarket's order-book response is that ladder: bids and asks, each with a price and a size. The concept guide says the book has no single maximum trade size, and that a large order can still move the price, so a trader should read depth before trading in size. Walking the Harbor City asks shows what that sentence means.

A market buy of 500 Yes shares takes the cheapest asks first.

| Ask price | Shares filled | Cash |
| --- | ---: | ---: |
| $0.50 | 150 | $75.00 |
| $0.53 | 350 | $185.50 |
| Total | 500 | $260.50 |

The average execution price is $260.50 / 500 = $0.521. That is 2.1 cents worse than the $0.50 best ask, and 4.1 cents worse than the $0.48 midpoint a display would have shown. Three hundred fifty of the 500 shares fill at $0.53, past both the displayed midpoint and the best ask.

A market buy of 2,000 Yes shares walks the entire ask:

| Ask price | Shares filled | Cash |
| --- | ---: | ---: |
| $0.50 | 150 | $75.00 |
| $0.53 | 400 | $212.00 |
| $0.58 | 1,000 | $580.00 |
| Total filled | 1,550 | $867.00 |

Only 1,550 shares are offered. The other 450 shares do not fill at any listed price. The filled portion averages $867.00 / 1,550 = $0.55935…, or $0.559 a share. Relative to the 62,000 shares of recorded volume, 2,000 shares looks small. Relative to the book, it cannot be completed, and the part that fills pays $0.559 rather than $0.48.

That walk is the practical test of executable liquidity. The reliable question about a fill is: at the prices still resting, what average do I pay for the size I want, and what size is missing? The reliable question about the displayed price is narrower. The midpoint is a summary of the touch. It is reliable as a label for that touch when the spread is tight. It is a poor label for the average price of an order that has to reach deeper levels.

## Why volume can describe activity and still leave depth and accuracy untouched

Put the Harbor City numbers side by side.

- 62,000 shares of volume say the question has been traded.
- 11,000 shares of open interest say holders still have a position.
- A $0.04 spread says the touch is four cents wide.
- 150 shares at $0.50 say a small buy can pay the best ask, and a 500-share buy averages $0.521.

Someone reading only the volume can treat the market as deep because the history is large. The book shows a different fact. Someone reading only the midpoint can treat 48% as the price of any purchase. The walk shows a 500-share purchase at 52.1%. Someone reading a high open-interest value can treat outstanding positions as shares available to buy. Outstanding positions are already owned. New buying needs a seller who is still offering.

Accuracy is the remaining mix-up. A prediction-market price is a traded probability, and Polymarket states that directly: a $0.25 price is a 25% price. Whether prices like that later match the rate at which events happen is a research question about calibration. Volume, open interest, spread, and depth do not answer it. They describe the market's trading, its outstanding positions, and the cost of transacting. A thin market can be well calibrated. A deep market can be systematically off. Liquidity is evidence about execution. It is not a certificate that the probability is true.

## A checklist that stays a data-quality score

A transparent reading of market quality can use four inputs, and it should say what each one is allowed to mean.

1. **Freshness.** When was the book, the spread, and the volume series last updated? A snapshot from yesterday is a record of yesterday's book. Polymarket's order-book payload includes a timestamp and a hash so a reader can see whether the ladder changed between reads. A confidence score that rewards a recent timestamp is rewarding recency of the feed, which is the right kind of reward only when the feed is the one you think it is.
2. **Depth.** What size sits at the best bid and best ask, and what size sits at the next prices? The spread is the gap at the touch. Depth is the ladder an order walks. Report the average price for a stated size, the way the 500-share Harbor City buy averages $0.521.
3. **Mapped assets.** If a score also depends on related markets or related prices, count how many of those series actually returned. A missing series is a missing input.
4. **Volume.** Use it as an activity clue. A market with sustained trading has attracted attention, which is useful context for whether the touch is likely to keep being quoted. Leave it out of any sentence about the shares you can buy right now, and leave it out of any sentence about whether the event will happen.

The score that comes out of that list is a statement about the inputs you had. It is not certainty. A formula can be published, capped, and still be a heuristic.

### What the Consensusarb preview actually counts

The public preview explains this on its settings page: confidence starts at 50% and rises with market volume, the number of mapped assets, and how recently the event was updated. On revision `e4b38bc`, that rule is `calculateConfidence` in `src/lib/signals/engine.ts` at lines 190–208. The research note for this article pointed at lines 179–196 of that file. At this revision those earlier lines finish the implied-probability helper. The confidence inputs are the later function. It does the following, and nothing else:

- It starts at 0.50.
- It adds 0.15 when `event.volume` is greater than 1,000,000.
- It adds another 0.10 when `event.volume` is greater than 5,000,000.
- It adds 0.10 when at least three mapped assets returned quotes.
- It adds 0.10 when `event.updatedAt` is less than one hour old.
- It caps the result at 0.95.

There is no term for the spread, for size at the best ask, for deeper levels, or for open interest. There is no term that compares past prices with outcomes. The cap means the function never reports 100% even when every input it knows about is present. A 95% confidence figure in this demo means "the volume, asset-count, and freshness terms this function uses are at their maximum." It does not mean the event is 95% likely, and it does not mean an order of any size can be filled.

The sample events are simulated. The preview banner says so, and the settings page says live data feeds are not connected. The events table prints four columns: event, platform, probability, and volume. The volume cell prefixes a dollar sign to the sample number. That same number is what `calculateConfidence` compares with 1,000,000 and 5,000,000. It is not a reading from Polymarket's taker-volume endpoint, which is denominated in shares. The sample rows committed at `e4b38bc` are:

| Sample event | Platform label | Probability | Volume field |
| --- | --- | ---: | ---: |
| Fed cuts rates by July 2026 | kalshi | 32% | 1,250,000 |
| Spot ETH ETF approved by Q2 2026 | polymarket | 71% | 3,400,000 |
| Bitcoin reaches $100k in 2026 | polymarket | 45% | 8,900,000 |
| US enters recession in 2026 | metaculus | 18% | 450,000 |
| New tariffs on China by March 2026 | predictit | 65% | 890,000 |

While a sample event's `updatedAt` is still inside the one-hour window, the function produces these scores from the committed volumes and the seed mappings. The mock sets `updatedAt` with `new Date()` when the module loads, so the freshness term is about process age, not about a venue's clock. After the process has been up for an hour, each of these scores loses the 0.10 freshness term.

| Sample | Volume term | Mapped quotes | Inside one hour | After one hour |
| --- | ---: | ---: | ---: | ---: |
| Fed cut | +0.15 | 3 (TLT, JPM, XLF), +0.10 | 0.85 | 0.75 |
| ETH ETF | +0.15 | 1 (ETH-USD), +0 | 0.75 | 0.65 |
| Recession | +0 | 2 (TLT, S&P 500), +0 | 0.60 | 0.50 |
| Tariffs | +0 | 1 (S&P 500), +0 | 0.60 | 0.50 |
| Bitcoin $100k | +0.25 | 1 (BTC-USD), +0 | 0.85 | 0.75 |

A read of the public preview on 6 December 2026 returned the inside-the-hour scores: 0.85 for the Fed cut, 0.75 for the ETH ETF, and 0.60 for both the recession and the tariff rows. The Bitcoin row was absent from that response. The omission matches the code. The sample BTC-USD quote has a 24-hour change of +1.87%. The implied-probability helper maps that to 0.50 + (0.0187 × 5) = 0.5935. The sample market probability is 0.45, so the gap is 14.35 percentage points. The engine keeps a signal only when the absolute gap is at least 15 percentage points (`DELTA_THRESHOLD` is 0.15). The sample event with the largest volume field, 8,900,000, is the one the scanner leaves out. Volume would have added the maximum volume bonus of 0.25, and the book is still unknown because the sample payload has no bids or asks.

The scanner page labels its trade ideas as outputs of a simplified heuristic on sample data, and it says they are not recommendations. This article uses those rows only to show which inputs the score can see.

## What to read on the demo

Read the confidence explanation on the settings page: [https://consensusarb.com/settings](https://consensusarb.com/settings). Then look at the sample events and the Alpha Scanner and notice which liquidity facts are on the screen.

The events list shows a single probability and a volume figure for each sample question. It does not show open interest, a bid, an ask, a spread, or any price level behind the touch. The scanner shows a confidence percentage beside the sample signals that clear the 15-point gap. That percentage is the data-quality score above. It rises when the sample volume clears a threshold, when three or more mapped quotes exist, and when the sample timestamp is less than an hour old. It has no information about whether a position of a stated size can be filled. The prices on both pages are sample values.

## Sources

Checked 6 December 2026.

- Polymarket, [Prices & Orderbook](https://docs.polymarket.com/concepts/prices-orderbook). Price as probability, midpoint display, the $0.10 last-trade exception, bids and asks, and the warning to read depth before trading in size.
- Polymarket, [Prices and Order Books](https://docs.polymarket.com/market-data/prices-order-books). Outcome price versus the resting book, levels with price and size, midpoint, and spread as best ask minus best bid.
- Polymarket, [Analytics](https://docs.polymarket.com/market-data/public-analytics). Open interest as the value held in outstanding positions, and event live volume as cumulative one-side taker volume in shares.
- Polymarket Data API, [Get open interest](https://docs.polymarket.com/api-reference/markets/get-open-interest). Priced gross open interest in USDC, the per-outcome sum with no netting, and the unit note that taker volumes are one-side share quantities.
- Consensusarb revision `e4b38bc`. `src/lib/signals/engine.ts` lines 190–208 and the 0.15 delta threshold; `src/lib/mcp/prediction-markets.ts` sample events; `src/lib/mcp/market-data.ts` sample BTC-USD change of +1.87%; `src/app/settings/page.tsx`; `src/app/events/page.tsx`.
- Consensusarb public preview, [settings](https://consensusarb.com/settings), `/api/markets/predictions`, and `/api/signals`, read on 6 December 2026. The API rows matched the committed sample data, and the four confidence figures matched the inside-the-hour column.
