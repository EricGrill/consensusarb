---
title: "Why YES and NO Prices Do Not Always Add Up to $1"
slug: why-yes-and-no-prices-do-not-add-up-to-1
primary_keyword: prediction market yes no prices add up to 1
description: "YES and NO should cost $1 together in theory. Here is why the prices you see add up to more or less than $1, what bids, asks and last trades each mean, and a diagnostic table for deciding whether a gap is a real opportunity."
draft: true
linear: CHA-7005
sources_checked: 2026-12-08
---

# Why YES and NO Prices Do Not Always Add Up to $1

> **Draft. Not published.** Every price, size and fee rate in the worked examples is **Hypothetical** and was made up for this article. Consensusarb's scanner shows **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

You open a prediction market. YES shows 61¢. NO shows 43¢. That adds up to $1.04, but exactly one of them will pay $1. Is the market broken, or is someone leaving money on the table?

Usually neither. The **theory** says the prices of a complete set of outcomes should add up to $1. The **numbers on the screen** are often not the numbers that theory is about. They may be last trades from different times, midpoints, or one side's bid next to the other side's ask. This article separates the two, then shows the few cases where a gap is worth a second look and the checks to run before you call it an opportunity.

## The theory: one complete set pays exactly $1

A binary market has two outcomes, YES and NO. They are:

- **mutually exclusive:** both cannot happen, and
- **exhaustive:** one of them must happen.

So if you hold one YES share and one NO share of the same contract, you hold a **complete set**. When the market settles, exactly one share pays $1 and the other pays $0. The set is worth $1 whatever happens.

Venues build this into the product. Kalshi pays $1 per contract to holders of the winning side ([Kalshi market settlement](https://docs.kalshi.com/getting_started/market_settlement.md)). On Polymarket, "Splitting `1 pUSD` creates 1 Yes position and 1 No position", and merging an equal number of YES and NO shares turns them back into collateral ([Polymarket positions and tokens](https://docs.polymarket.com/concepts/positions-tokens.md)).

That gives the **no-arbitrage identity**:

- If you could **buy** a complete set for less than $1, you would lock in a profit at settlement.
- If you could **sell** a complete set for more than $1, you would also lock in a profit.

Traders who see either case buy or sell until it disappears. That is why the *tradable* prices of a complete set stay close to $1. It says nothing about the *displayed* prices.

The same rule holds for markets with more than two outcomes. In an election with four named candidates, if exactly one of them must win, one YES share of each is a complete set worth $1. A 2025 study of Polymarket puts it this way: the collective prices of all related outcomes "should be $1" ([Saguillo et al., *Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets*, arXiv:2508.03474](https://arxiv.org/abs/2508.03474)).

One edge case does not break the identity. Some markets can resolve 50-50. Polymarket says that in this case "each token redeems for $0.50" ([Polymarket resolution](https://docs.polymarket.com/concepts/resolution.md)). YES and NO still pay $1 between them.

## Four different "prices" for the same share

A market shows several numbers, and each one answers a different question.

| Price | What it means | Can you trade at it right now? |
| --- | --- | --- |
| **Bid** | The highest price someone is offering to *buy* at | Yes, if you are *selling*, for the size shown |
| **Ask** | The lowest price someone is offering to *sell* at | Yes, if you are *buying*, for the size shown |
| **Midpoint** | Halfway between bid and ask | No. It is a summary, not an order |
| **Last trade** | The price of the most recent fill | No. It may be minutes or days old |

The gap between the bid and the ask is the **bid-ask spread**. It is what market makers charge for being ready to trade with you.

Polymarket documents its rule for the headline number: "The displayed price is the **midpoint** of the bid-ask spread. If the spread is wider than $0.10, the last traded price is shown instead." It also warns that you will not necessarily trade at that number: "you'll pay the ask ... when buying or receive the bid ... when selling" ([Polymarket prices and order book](https://docs.polymarket.com/concepts/prices-orderbook.md)).

### YES and NO share one order book

On both major U.S.-facing venues, the YES book and the NO book are two views of the same orders.

- Kalshi: "A **YES BID** at price X is equivalent to a **NO ASK** at price ($1.00 - X)" ([Kalshi order book responses](https://docs.kalshi.com/getting_started/orderbook_responses)).
- Polymarket: a buy-YES order at $0.60 and a buy-NO order at $0.40 match, because "$0.60 + $0.40 = $1.00", and the matched collateral creates a complete set ([Polymarket prices and order book](https://docs.polymarket.com/concepts/prices-orderbook.md)).

That has a useful consequence. Take one hypothetical binary market where the best YES bid is 0.55 and the best YES ask is 0.58. The NO side then mirrors it:

| | Bid | Ask | Midpoint | Last trade |
| --- | --- | --- | --- | --- |
| YES | 0.55 | 0.58 | 0.565 | 0.61 (traded 2 hours ago) |
| NO | 0.42 | 0.45 | 0.435 | 0.43 (traded 5 minutes ago) |
| **Sum** | **0.97** | **1.03** | **1.00** | **1.04** |

*Hypothetical prices.* Read the bottom row one column at a time:

- **Midpoints sum to exactly 1.00.** On one linked book they always do.
- **Asks sum to 1.03.** Buying one YES and one NO costs $1.03 and pays $1.00. You lose the spread, 0.03.
- **Bids sum to 0.97.** Selling a set you already hold brings in $0.97. You lose the spread again.
- **Last trades sum to 1.04.** Each is the last print on its own side, and the two prints are two hours apart. The YES print at 0.61 came before news moved the market, and an old print does not update when the book moves.

The 61¢ + 43¢ = $1.04 from the opening is the last-trade row. It is not a price anyone will give you.

### When the headline number switches to last trade

Now a thin market. Hypothetical YES bid 0.20, ask 0.34; so NO bid 0.66, ask 0.80. The spread is 0.14, wider than $0.10, so under Polymarket's rule each side shows its last trade instead of its midpoint. If YES last traded at 0.31 and NO at 0.74, the two headline numbers add up to 1.05. Nothing is mispriced. The screen is showing two old trades, and buying both sides would cost 0.34 + 0.80 = 1.14.

## When a gap can be a real gross edge

A gap is worth looking at only when it shows up in **prices you can trade at, at the same time**:

- **Buy side:** the *asks* of a complete set add up to **less than $1**.
- **Sell side:** the *bids* of a complete set add up to **more than $1**, and you hold the set or can create it from collateral.

On a single binary book, the buy-side case means the book is crossed, and the matching engine normally fills those orders against each other before you see them. The cases that actually happen are mostly in **multi-outcome markets**, where each outcome has its own book and nothing forces the books to agree.

The arXiv study found exactly that on Polymarket. Looking at markets that resolved between 1 April 2024 and 1 April 2025, it estimated about $40 million of realized arbitrage profit across the strategies it measured, and in 662 of 1,578 multi-condition markets it found at least one opportunity within its thresholds ([Saguillo et al., arXiv:2508.03474](https://arxiv.org/abs/2508.03474)). Three caveats from the paper matter for anyone reading those numbers:

1. Its prices are **volume-weighted averages of executed trades**, not order-book snapshots. They are not quotes you could have hit.
2. Placing several orders is **non-atomic**: "only a subset of the attempts may succeed."
3. It did not model fees "because Polymarket currently does not charge per trade executed." That has changed (see below).

### A hypothetical four-outcome set

Four named candidates, one must win. Hypothetical best asks and sizes:

| Outcome | YES ask | Shares at that ask | Next ask |
| --- | --- | --- | --- |
| Candidate A | 0.41 | 500 | 0.42 |
| Candidate B | 0.33 | 1,200 | 0.34 |
| Candidate C | 0.17 | 300 | 0.19 |
| Candidate D | 0.06 | 2,000 | 0.07 |
| **Sum** | **0.97** | | |

Buying one YES of each costs 0.97 and pays 1.00, a **gross edge of +0.03 per set before costs**. Now run the costs.

**Depth.** Only 300 shares of C are offered at 0.17. That caps you at **300 complete sets** at these prices, or $9 of gross edge. The 301st set needs C at 0.19, and the set then costs 0.99, leaving +0.01.

**Fees.** Polymarket charges takers `fee = C × feeRate × p × (1 - p)`, where C is shares and p is the price, with the rate set by market category ([Polymarket fees](https://docs.polymarket.com/trading/fees.md)). On 8 December 2026 the page listed 0.05 for election markets and 0.01 for economics markets; makers pay no fee. Per complete set, buying all four legs as a taker costs:

| Fee rate | Fee per set | Net edge per set | Net on 300 sets |
| --- | --- | --- | --- |
| 0.01 | 0.0066 | +0.0234 | +$7.02 |
| 0.05 | 0.0330 | −0.0030 | −$0.91 |

*Hypothetical prices; fees calculated with the documented formula before the venue's rounding.* At the higher rate, the gross 3¢ becomes a small loss.

**Exhaustiveness.** The +0.03 assumes one of the four must win. Polymarket warns that some multi-outcome events can add outcomes after trading starts and tells traders to "Only trade on **named outcomes**" ([Polymarket negative risk](https://docs.polymarket.com/concepts/negative-risk.md)). If an unlisted candidate or an "Other" bucket can win, your four shares are not a complete set and can all pay $0.

**Execution.** You need four fills. If three fill and the fourth price moves, you are left holding an ordinary bet.

## Check the contracts before you trust the gap

Many "YES + NO" gaps come from adding up two prices that belong to **different contracts**: YES on one venue plus NO on another, or YES on "cut by 25 bps" plus NO on "any cut". These are only a complete set if both legs resolve on the same event, the same source, the same deadline and the same rules. If one leg can pay $0 while the other also pays $0, the bundle is not worth $1.

Before you treat any sum below $1 as an edge, check:

1. **Contract equivalence.** Same question, same resolution source, same cut-off time, same treatment of edge cases.
2. **Executable depth.** The asks you added up are for enough size to matter, at the same moment.
3. **Fees.** Taker fees on every leg, plus any deposit or withdrawal costs.
4. **Settlement.** How and when each contract resolves, whether it can resolve 50-50 or at another price, and how long your money is tied up. Polymarket notes that a disputed resolution takes "4-6 days total" ([Polymarket resolution](https://docs.polymarket.com/concepts/resolution.md)).

## Diagnostic table

| What you see | Most likely cause | What to check | Opportunity? |
| --- | --- | --- | --- |
| Headline YES + NO ≠ $1 on one binary market | Last trades at different times, or a wide spread switched the display to last trade | Look at the bids and asks, not the headline | Almost never |
| YES ask + NO ask > $1 | The bid-ask spread | Nothing; this is normal | No |
| YES bid + NO bid < $1 | The bid-ask spread | Nothing; this is normal | No |
| YES ask + NO ask < $1 on the same contract | A crossed or stale quote | Timestamps, depth, whether the orders still exist | Rare; check fees and size |
| Multi-outcome YES asks sum < $1 | Separate books drifting apart | Exhaustiveness, depth on every leg, taker fees, non-atomic fills | Possible gross edge before costs |
| Multi-outcome YES bids sum > $1 | Separate books drifting apart | Whether you can create or hold the set, fees, depth | Possible gross edge before costs |
| YES on venue A + NO on venue B < $1 | Two different contracts | Resolution source, wording, deadlines, edge cases | Not arbitrage until equivalence is proven |
| Prices from two feeds or two screenshots | Quotes taken at different times | Timestamps on every price | No, until re-quoted together |

## Try it on the scanner

Consensusarb's [scanner](https://consensusarb.com/scanner) asks a related question: it lists events where the market's odds and a probability implied from related assets differ by 15 points or more. It runs on **sample data**, and the site describes its model ideas as "outputs of a simplified heuristic on sample data", not recommendations.

Open the scanner and compare the simulated market probability with the implied probability for a few events. For each gap, ask the same questions as above: are both numbers about the same outcome, measured at the same time, from prices someone would actually trade at? If you cannot answer yes to all three, the gap is a question, not an opportunity.

## Summary

- In theory, a complete set of YES and NO shares is worth exactly $1, so its tradable prices should add up to about $1.
- Displayed prices often do not, because they are midpoints, last trades from different times, or bids and asks mixed together.
- The asks of a binary pair normally add up to **more** than $1 and the bids to **less**; the difference is the spread.
- A real gross edge needs asks below $1 (or bids above $1) for a complete set, at the same time, in enough size.
- Before calling it an opportunity, check contract equivalence, depth, fees and settlement. Most gaps do not survive.

## Sources

- Oriol Saguillo, Vahid Ghafouri, Lucianna Kiffer, Guillermo Suarez-Tangil, *Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets*, arXiv:2508.03474, submitted 5 August 2025: https://arxiv.org/abs/2508.03474
- Polymarket documentation (read 8 December 2026): [Prices and order book](https://docs.polymarket.com/concepts/prices-orderbook.md), [Positions and tokens](https://docs.polymarket.com/concepts/positions-tokens.md), [Fees](https://docs.polymarket.com/trading/fees.md), [Negative risk](https://docs.polymarket.com/concepts/negative-risk.md), [Resolution](https://docs.polymarket.com/concepts/resolution.md)
- Kalshi API documentation (read 8 December 2026): [Order book responses](https://docs.kalshi.com/getting_started/orderbook_responses), [Market settlement](https://docs.kalshi.com/getting_started/market_settlement.md)
