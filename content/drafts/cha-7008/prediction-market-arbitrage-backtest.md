---
title: "How to Backtest Prediction Market Arbitrage Without Fooling Yourself"
slug: prediction-market-arbitrage-backtest
primary_keyword: prediction market arbitrage backtest
description: "A testing framework for prediction-market arbitrage: point-in-time data, deterministic replay, realistic fills, venue fees, resolution risk, capital lock-up and honest reporting."
draft: true
linear: CHA-7008
sources_checked: 2026-12-08
---

# How to Backtest Prediction Market Arbitrage Without Fooling Yourself

> **Draft. Not published.** Every market, price, fill and P&L figure in the worked example is **hypothetical** and was made up for this article. Consensusarb shows **simulated sample data**, not live markets, and its paper portfolio is not a track record. Nothing here is a trade signal, and this is **not investment advice**.

A prediction-market arbitrage backtest is easy to write and easy to believe. Pull price history for two venues, flag every minute where a YES on one side and a NO on the other add up to less than $1, multiply by a size, and sum. The result is almost always positive. It is also almost always wrong, because binary event contracts break the assumptions that make a simple backtest look honest.

This guide is for developers and researchers who want a test they can defend. It covers four things: data that only shows what you could have known at the time, a replay that fills orders the way a venue would, the costs and risks that only appear at settlement, and a report that someone else can reproduce. A hypothetical example runs through all four, so you can see how much of a "profit" each mistake creates.

## Why binary contracts need their own backtest rules

Most backtesting advice comes from equities and futures. Prediction markets add five failure modes that advice rarely covers:

1. **Resolution leakage.** Every market ends with a known outcome. If that outcome, or anything derived from it, reaches your signal logic early, the backtest is reading the answer sheet.
2. **Stale cross-venue timestamps.** Two venues rarely update at the same moment. A "gap" between a fresh quote on one and a quote that is minutes old on the other is often just the old quote.
3. **Incomplete order books.** Free historical data from the major venues is mostly prices, candles and trades. Depth at each moment usually has to be recorded by you, going forward.
4. **Delisted and disputed markets.** Markets that were voided, disputed or resolved differently on two venues tend to drop out of a convenient dataset. They are often the ones that lost money.
5. **Capital lock-up.** A complete set pays $1 at resolution, not when you buy it. Money spent on a market that resolves in 60 days earns nothing else for 60 days.

The sections below address each one.

## Step 1: Build point-in-time data, and keep three tables apart

"Point-in-time" means every record carries the time you could first have seen it, and the backtest can only read records stamped at or before its current clock. For prediction markets, store three kinds of record separately:

| Table | What goes in it | Key timestamp |
| --- | --- | --- |
| Quotes | Order-book snapshots and level updates (bids, asks, sizes) | When your collector received it |
| Trades | Executed prints (price, size, aggressor side) | Venue's trade time, plus your receive time |
| Resolutions | Outcome, settlement price, disputes, voids, rule changes | When the outcome became public |

Keeping them apart is the main defense against resolution leakage. The [Assymetrix backtesting guide](https://www.assymetrix.com/learn/prediction-market-backtesting-a-quant-framework) (a data vendor's article, dated 28 August 2026) makes the same recommendation. It warns that settlement records "often carry timestamps or metadata that leak the outcome," and suggests joining them only after a market's price window has closed.

Leakage is often subtle. Common examples:

- **Filtering the universe by outcome.** "Markets that resolved YES or NO" quietly removes markets that were voided or disputed. Decide the universe using only what was listed at each moment.
- **Using final market metadata.** Titles, rules and end dates get edited. Store versions with timestamps, or at least record that you could not.
- **Closing prices near settlement.** The last trades before resolution often reflect the known outcome. A strategy that "buys at 0.97" one minute before an announcement is not an arbitrage.

**Know what the venues actually give you.** As of 8 December 2026:

- Polymarket's [price-history endpoint](https://docs.polymarket.com/developers/CLOB/timeseries) returns time-stamped prices at a chosen fidelity in minutes. The newer [prices and order books page](https://docs.polymarket.com/market-data/prices-order-books) says one-minute data lasts at least 7 days, and that three-hour and twelve-hour data is permanent. The order-book endpoint returns the current resting bids and asks. Its [market WebSocket channel](https://docs.polymarket.com/api-reference/wss/market) streams full book snapshots and level changes, which you can record yourself.
- Kalshi's [candlestick endpoint](https://docs.kalshi.com/api-reference/market/get-market-candlesticks) offers 1-minute, 1-hour and 1-day bars with bid, ask and trade-price OHLC. Its [trades endpoint](https://docs.kalshi.com/api-reference/market/get-trades) lists executed trades. Its [order-book endpoint](https://docs.kalshi.com/api-reference/market/get-market-orderbook) returns the current book. Settled data older than a cutoff moves to [historical endpoints](https://docs.kalshi.com/getting_started/historical_data), which list markets, candlesticks, trades, fills, orders and positions but no order book.

So historical depth is the gap. If you only have candles or price history, say so in the report and treat every fill as an estimate (see Step 2). If you need real depth, start recording book snapshots now and backtest on the period you recorded.

**Synchronize the venues.** For each signal, record both legs' quote times and compute their age difference. Set a maximum skew, for example a few seconds, and reject signals that exceed it. Use your own receive clock for both venues so that clock differences between them do not move quotes into the wrong order.

## Step 2: Replay events deterministically, with realistic fills

A deterministic replay feeds the recorded events to your strategy in a fixed order and produces the same output every time for the same inputs. Three rules make that work:

1. **Order events by sequence, not just wall-clock time.** Give each event a sequence number when you record it, and break ties the same way every run. The Assymetrix guide recommends sequence ids for the same reason.
2. **Seed any randomness.** If you sample latency or queue position, fix the random seed and record it.
3. **Let the strategy see only past events.** The strategy receives event *n* and can act on events up to *n*. Its order reaches the simulated venue later, according to your latency model.

Then model the fill instead of assuming it:

- **Latency.** Add a delay between signal and order arrival. Apply it per order, and check what the book looked like when the order arrived, not when the signal fired. Many cross-venue gaps close within that delay.
- **Depth.** Walk the book at your intended size. The average price for 500 pairs is not the best ask.
- **Queue position.** A resting limit order fills only after the size ahead of it at that price trades. If you do not know your place in the queue, assume you are at the back.
- **Partial fills.** Record partial fills as partial. Do not round them up to a full fill or drop them.
- **Legging.** Cross-venue trades are rarely atomic. Fill the first leg, then replay the second leg against the book as it stood when that order arrived. Decide in advance what happens if it does not fill: wait, chase, or unwind.

If you have no depth for a period, fall back to trade prints, assume you pay a conservative spread, cap size at observed traded volume, and flag those fills in the output.

## Step 3: Apply fees, settlement rules, delistings and unwind costs

**Fees, per venue and per period.** Polymarket's [fee page](https://docs.polymarket.com/polymarket-learn/trading/fees) (checked 8 December 2026) charges takers `fee = C × feeRate × p × (1 − p)`, where C is the number of shares and p is the price. The rate depends on the market category: 0.05 for categories such as sports, finance and elections, 0.01 for categories such as economics, culture and weather, and 0 for geopolitics. Makers are not charged. Kalshi's [fee help page](https://help.kalshi.com/trading/fees) says Kalshi charges a transaction fee based on the contract's expected earnings, that some markets have different fees, and that some markets charge maker fees. Its full schedule is a PDF linked from that page.

Fee schedules change. The arbitrage study cited below excluded fees because, when it was written in 2025, Polymarket did not charge a fee per trade. A backtest over a long period needs the schedule that applied on each trade date, which makes the fee schedule point-in-time data too.

**Settlement delay and disputes.** Polymarket's [resolution docs](https://docs.polymarket.com/concepts/resolution) describe resolution through UMA's Optimistic Oracle. A proposal opens a 2-hour challenge period, and a disputed resolution takes 4 to 6 days in total. A market whose event is cancelled or postponed past the window in its rules can resolve at its "last fair market price", so each token redeems for something between $0.00 and $1.00. Model the delay between the event and your cash, and model what a 50-50 or "last fair price" settlement does to a hedged position.

**Resolution mismatch.** A cross-venue "complete set" assumes both venues resolve the same question the same way. Their rules can differ on sources, deadlines and edge cases. If venue A resolves NO and venue B resolves YES, you lose both legs. Keep a per-pair record of whether the rules match, and test the strategy with the mismatched pairs included.

**Delisted markets.** Build the universe from what was listed at the time, including markets later delisted, voided or disputed. If your data source no longer serves them, report how many are missing.

**Conservative unwinds.** When a leg does not fill, unwind the unmatched shares by selling into the bid at the replayed depth, with the taker fee. If you instead keep them, you hold a directional bet. Report that bet as a separate result, not as arbitrage.

## Step 4: Report net results, and make them reproducible

Report at least:

- **Net P&L** after depth, fees, unwinds, settlement outcomes and a capital charge.
- **Maximum drawdown** on the cumulative net P&L.
- **Fill ratio:** filled pairs divided by the pairs the strategy tried to buy.
- **Capital-days:** money tied up multiplied by days until settlement, plus return on that capital.
- **Forecast quality,** if the strategy uses its own probabilities. The Brier score is the mean of (forecast − outcome)², where the outcome is 1 or 0. Lower is better. For example, forecasts of 0.70, 0.20 and 0.60 for outcomes YES, NO and NO score (0.09 + 0.04 + 0.36) ÷ 3 = **0.163**.

Write a **run manifest** next to every result, so anyone can re-run it and get the same numbers:

```yaml
run_id: 2026-12-08-example        # hypothetical
code_commit: <git sha>
data_snapshot: <hash of the quotes, trades and resolutions files>
universe_rule: listed-at-time, includes voided and disputed markets
period: { in_sample: <start..end>, out_of_sample: <start..end> }
latency_ms: 250
max_quote_skew_s: 5
fee_schedules: { venue_a: <version/date>, venue_b: <version/date> }
unwind_rule: sell unmatched leg into bid at replayed depth
capital_hurdle_annual: 0.04
random_seed: 7
```

**Hold out time, not just trades.** Choose thresholds, sizes and latency settings on an in-sample period, then run once on a later period you did not look at. Trying many configurations and reporting the best one overstates performance. ["The Probability of Backtest Overfitting"](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf) (Bailey, Borwein, López de Prado and Zhu) gives a method to estimate how likely that is. At minimum, report how many configurations you tried.

## Worked example: one backtest, corrected six times

This example is **hypothetical**. The venues, markets, prices and results are invented to show how large each correction can be. It is not a result from Consensusarb or any real market.

A strategy looks for cross-venue complete sets: buy YES on venue A and NO on the same question on venue B whenever the two asks add up to less than 0.97. It targets 500 pairs per signal. Both hypothetical venues charge takers `C × 0.01 × p × (1 − p)`, and markets resolve 45 days after entry on average.

| Step | Correction | Signals | Pairs | Net P&L |
| --- | --- | --- | --- | --- |
| 0 | Naive: one-minute prices, full fill, no costs | 40 | 20,000 | **$900.00** |
| 1 | Reject 12 signals with a quote more than 5 seconds staler than the other leg | 28 | 14,000 | **$560.00** |
| 2 | Replay with 250 ms latency and book depth: 7 gaps closed, the rest filled partly | 21 | 7,980 | **$207.48** |
| 3 | Taker fees on both legs | 21 | 7,980 | **$168.38** |
| 4 | Unwind unmatched first legs at the bid | 21 | 7,980 | **$122.18** |
| 5 | Put back a pair from a later-disputed market: the venues resolved it differently | 21 | 7,980 | **−$257.82** |
| 6 | Capital charge at 4% a year for 45 days | 21 | 7,980 | **−$296.15** |

How each line is computed:

- **Step 0.** 40 signals × 500 pairs × an average displayed edge of 4.5¢ = **$900.00**.
- **Step 1.** The 12 stale signals had the widest apparent gaps. The 28 that remain average 4.0¢: 28 × 500 × $0.04 = **$560.00**.
- **Step 2.** After 250 ms, 7 gaps had closed. The other 21 filled an average of 380 pairs each (7,980 pairs) at an average executable edge of 2.6¢: 7,980 × $0.026 = **$207.48**. The fill ratio is 7,980 ÷ 14,000 = **57%**.
- **Step 3.** With legs near 0.42 and 0.55, the fee per pair is 0.01 × 0.42 × 0.58 + 0.01 × 0.55 × 0.45 ≈ 0.49¢. 7,980 × $0.0049 = $39.10, leaving **$168.38**.
- **Step 4.** In five trades the second leg filled only partly. Selling the extra first-leg shares into the bid, with fees, cost $46.20 in total, leaving **$122.18**.
- **Step 5.** The naive dataset left out a market that was later disputed. Put back, it holds one of the 21 trades: 380 pairs on a question that venue A resolved NO and venue B resolved YES. Both legs paid nothing. The backtest had counted $380 of payouts for those pairs, so the correction is −$380.00, leaving **−$257.82**.
- **Step 6.** The filled pairs cost 7,980 × (1 − 0.026) = $7,772.52. At 4% a year for 45 days, the charge is $7,772.52 × 0.04 × 45 ÷ 365 = $38.33, leaving **−$296.15**.

Two points from the table. First, steps 1 to 4 are ordinary execution costs, and together they cut the naive result by 86%. Second, one resolution mismatch in 21 trades turned a small profit into a loss. Execution costs decide how much a strategy makes. Resolution risk decides whether it survives. A backtest that removes the bad pair because it was "a data problem" reports the wrong strategy.

## A checklist before you trust the number

- [ ] Quotes, trades and resolutions are stored separately, and resolutions join only after the price window closes.
- [ ] The universe was decided with information available at the time, and includes voided, disputed and delisted markets.
- [ ] Every signal checks the age difference between its legs' quotes.
- [ ] Events replay in a fixed order with a recorded seed, and orders arrive after a latency delay.
- [ ] Fills walk the book at your size, respect queue position, and keep partial fills.
- [ ] Each venue's fee schedule is applied as it was on the trade date.
- [ ] Unfilled legs are unwound at the bid, or reported separately as directional positions.
- [ ] Cross-venue pairs record whether their resolution rules match, and mismatches stay in the results.
- [ ] Results include net P&L, drawdown, fill ratio, capital-days and, where relevant, a Brier score.
- [ ] Every result has a run manifest, and thresholds were chosen before the out-of-sample period was run.

## What real data has shown

Arbitrage gaps on prediction markets are real. ["Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets"](https://arxiv.org/abs/2508.03474) (Saguillo, Ghafouri, Kiffer and Suarez-Tangil, 2025) studies Polymarket using on-chain historical order-book data for markets resolved between 1 April 2024 and 1 April 2025. It separates arbitrage within a single market or condition from *combinatorial arbitrage* across related markets, and estimates that about 40 million USD of profit was actually extracted. That figure is a measurement of realized profit across all traders. It is not a backtest result, and it says nothing about what a new strategy would earn after today's fees and competition.

## Where Consensusarb fits

Consensusarb's [paper portfolio](https://consensusarb.com/portfolio) is a demonstration, and it has none of the safeguards above. In the source code, a paper trade fills its full size at once at a single price, with no fee, latency, depth or partial fill. The prediction leg is priced at the event's probability, not at an ask. On the public site, paper trading is turned off and every price is simulated sample data. Treat any number it shows as a user-interface example, not as performance.

Review those limitations on the [portfolio page](https://consensusarb.com/portfolio) and the [methodology page](https://consensusarb.com/settings). If you want to follow future research tooling, such as point-in-time data capture and replay, watch the [Consensusarb repository on GitHub](https://github.com/EricGrill/consensusarb).

## Sources

- Polymarket, [Fees](https://docs.polymarket.com/polymarket-learn/trading/fees), checked 8 December 2026.
- Polymarket, [Timeseries (price history)](https://docs.polymarket.com/developers/CLOB/timeseries), [Prices and order books](https://docs.polymarket.com/market-data/prices-order-books) and [Market WebSocket channel](https://docs.polymarket.com/api-reference/wss/market), checked 8 December 2026.
- Polymarket, [Resolution](https://docs.polymarket.com/concepts/resolution), checked 8 December 2026.
- Kalshi Help Center, [Fees](https://help.kalshi.com/trading/fees), checked 8 December 2026.
- Kalshi API docs: [market candlesticks](https://docs.kalshi.com/api-reference/market/get-market-candlesticks), [trades](https://docs.kalshi.com/api-reference/market/get-trades), [order book](https://docs.kalshi.com/api-reference/market/get-market-orderbook) and [historical data](https://docs.kalshi.com/getting_started/historical_data), checked 8 December 2026.
- Saguillo, Ghafouri, Kiffer and Suarez-Tangil, ["Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets"](https://arxiv.org/abs/2508.03474), arXiv:2508.03474, 2025.
- Assymetrix, ["Avoid Paper Winners: 5 Backtesting Rules for Prediction Market Engineers"](https://www.assymetrix.com/learn/prediction-market-backtesting-a-quant-framework), 28 August 2026. Vendor content.
- Bailey, Borwein, López de Prado and Zhu, ["The Probability of Backtest Overfitting"](https://www.davidhbailey.com/dhbpapers/backtest-prob.pdf), revised February 2015.
