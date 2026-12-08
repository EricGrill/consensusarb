---
title: "Prediction Market Arbitrage After Fees: A Net-Edge Checklist"
slug: prediction-market-arbitrage-fees-net-edge-checklist
primary_keyword: prediction market arbitrage fees
description: "Take a displayed prediction-market spread and reduce it, line by line, to a net figure: depth, fees, funding, capital lock, stale quotes, partial fills and unwinds."
draft: true
linear: CHA-6999
sources_checked: 2026-12-08
---

# Prediction Market Arbitrage After Fees: A Net-Edge Checklist

> **Draft. Not published.** Every order book, price and fee rate in the worked example is **hypothetical** and was made up for this article. Consensusarb's scanner shows **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

A YES contract at 41¢ and a NO contract on the same question at 55¢ add up to 96¢. One of the two will pay $1, so the bundle looks like 4¢ of free money per pair. Most explainers stop there. This one starts there. It takes that displayed spread and subtracts each real cost of executing it until a net figure is left, and then asks what happens when the trade does not go to plan.

The short answer: a displayed gap is a **screening signal**. It becomes **executable arbitrage** only after it survives size-aware pricing, fees, funding, the cost of locked capital, and a plan for a leg that moves or does not fill.

## Step 1: Gross edge on a complementary pair

In a binary market, one YES share and one NO share on the same outcome form a complete set. When the market resolves, exactly one of them pays $1.00. If you can buy both for less than $1.00 in total, the difference is your gross edge per pair.

Our hypothetical market shows these best asks:

| Leg | Best ask | Size at best ask |
| --- | --- | --- |
| YES | 0.41 | 60 shares |
| NO | 0.55 | 50 shares |

The bundle costs 0.41 + 0.55 = **0.96**, so the gross edge is 0.04 per pair. At a target size of 200 pairs, the displayed edge is 200 × 0.04 = **$8.00**.

This is the kind of gap that research calls *market rebalancing arbitrage*. A 2025 study of Polymarket, ["Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets"](https://arxiv.org/abs/2508.03474) (Saguillo, Ghafouri, Kiffer and Suarez-Tangil), separates arbitrage within a single market or condition from *combinatorial arbitrage* across several related markets. Using on-chain order book data, the authors estimate that about 40 million USD of profit was actually extracted. So these gaps are real. The question is whether one you are looking at is still there after costs.

## Step 2: Replace the top of the book with your actual fill

The $8.00 assumes all 200 pairs fill at the best ask. The best ask only has 60 YES and 50 NO. Here is the rest of the hypothetical book:

| YES asks | Size | NO asks | Size |
| --- | --- | --- | --- |
| 0.41 | 60 | 0.55 | 50 |
| 0.42 | 90 | 0.56 | 100 |
| 0.44 | 150 | 0.58 | 200 |

Walk each side for 200 shares:

- **YES:** 60 × 0.41 + 90 × 0.42 + 50 × 0.44 = **$84.40** (average 0.422)
- **NO:** 50 × 0.55 + 100 × 0.56 + 50 × 0.58 = **$112.50** (average 0.5625)

Total cost is **$196.90** for a $200 payout. The edge after depth is **$3.10**. More than half of the displayed edge was never there at this size. This is spread and slippage together. The bid-ask spread is already priced in because you are buying at the ask. The slippage is the extra you pay for walking down the book.

Two practical points:

1. Size changes the answer. At 50 pairs this example would keep its full 4¢ before fees, because both best asks hold at least 50 shares. At 200 it does not. Always compute the edge at the size you intend to trade.
2. Check minimum order size and tick size. They can force you to buy more of one leg than the other.

## Step 3: Subtract venue fees, using the venue's own formula

Fees on prediction markets are often not a flat percentage. Polymarket's [fee documentation](https://docs.polymarket.com/polymarket-learn/trading/fees) (checked 8 December 2026) says it charges a taker fee on certain markets, calculated as `fee = C × feeRate × p × (1 − p)`, where C is the number of shares and p is the price. The rate depends on the market category: the page lists 0.05 for categories such as sports, finance and elections, 0.01 for categories such as economics, culture and weather, and 0 for geopolitics. Makers are not charged. Kalshi's [help center](https://help.kalshi.com/trading/fees) says Kalshi charges a transaction fee based on the contract's expected earnings, that some markets have different fees, and that some markets charge maker fees. Read the current schedule for the exact market before you trade. Both venues can change their rates.

Because `p × (1 − p)` is largest at 0.50, a fee with this shape costs the most per share near even odds and less near the extremes. Compute it per fill level, not once on the average price.

For our example we apply that formula shape at a hypothetical rate of 0.01 to every taker fill:

- YES fills: about $0.49
- NO fills: about $0.49
- Total fees: **$0.98**

Edge after fees: $3.10 − $0.98 = **$2.12**.

At a 0.05 rate the same fills would cost about $4.90 in fees, and the trade would be negative here. The fee category alone can decide whether a gap is worth a second look.

You can avoid taker fees by posting resting limit orders instead, if the venue does not charge makers. The cost is that you no longer control when, or whether, you fill. That turns a fee problem into the fill-risk problem covered in Step 5.

## Step 4: Add funding, network costs and the cost of locked capital

**Funding and network costs.** Getting money onto a venue and back off can cost money. Polymarket's fee page says it charges no fee to deposit or withdraw USDC, but that intermediaries such as Coinbase or MoonPay may charge their own. If your route uses a card, a bank transfer, a bridge or an on-chain transfer, add those costs and spread them over the trades they fund. Our example assumes **$0.60** for this trade's share. Edge after funding: **$1.52**.

**Capital locked until settlement.** You pay $196.90 plus $0.98 in fees today, which is **$197.88** of capital. You get $200 back only when the market resolves. Assume resolution is 60 days away and that the money could otherwise earn a hypothetical 4% a year. The cost of tying it up is $197.88 × 4% × 60 / 365 = **$1.30**.

Modeled net edge if both legs fill exactly as planned: $1.52 − $1.30 = **$0.22**.

That is $0.22 on almost $198 for two months. The displayed $8.00 is now a rounding error, and the trade has no room for anything to go wrong. Things can also go wrong before the payout: resolution can be delayed or disputed, which extends the lock-up. For pairs across two venues, the two markets' resolution rules may not describe the same event. If the rules differ, the "complete set" is not complete.

## Step 5: Model what happens when execution does not go to plan

Every number so far assumes both legs fill together at the prices you saw. In practice you usually send one order and then the other. These cases decide whether the trade is arbitrage or a directional bet.

### Stale quotes and second-leg movement

Order books update constantly, and the book you priced may be a few seconds old. Suppose YES fills as planned, and by the time your NO order arrives the 50 shares at 0.55 are gone. The NO side now costs 100 × 0.56 + 100 × 0.58 = **$114.00** instead of $112.50.

With the same fee, funding and capital assumptions, the trade now loses about **$1.29**. One missing price level added $1.50 to the second leg, less than a cent per share on average, and that was more than six times the modeled edge.

Mitigations, none free: price both legs from a fresh snapshot at the moment you act; send the thinner or faster-moving leg first; set a limit price on the second leg that you are willing to accept; and decide before you start what you will do if that limit is not met.

### Partial fills and unmatched exposure

Now suppose you set the NO limit at 0.56, and only 120 NO shares are available at or below it: 50 × 0.55 + 70 × 0.56 = **$66.70**. You hold 200 YES and 120 NO. Only 120 pairs are matched. The other 80 YES shares are unmatched exposure, which is a directional bet that YES wins.

You have two choices:

1. **Unwind the extra 80 YES.** In this hypothetical, the YES bids are 50 at 0.40 and 100 at 0.39. Selling 80 brings in 50 × 0.40 + 30 × 0.39 = **$31.70**, less taker fees of about $0.19. You bought those shares at a higher average than you sell them for. After funding and capital cost, the whole trade loses about **$1.77**.
2. **Keep the 80 YES.** Now the result depends on the outcome. If YES wins, you make about **$46.52**. If NO wins, you lose about **$33.48**. That range is not an arbitrage profit. It is the payoff of an 80-share YES position, and it should be sized and judged as one.

Generic arbitrage explainers often assume equal fills. Your checklist should not. Decide your unwind rule before the first order goes out. That rule needs a price limit and a time limit, and you should know the depth on the opposite side of the book you would be selling into.

## The net-edge worksheet

Copy this and fill it in at the size you intend to trade. Our hypothetical numbers are shown for reference.

| Line | How to compute it | Example |
| --- | --- | --- |
| Target size (pairs) | Your intended size | 200 |
| Displayed gross edge | (1 − best YES ask − best NO ask) × size | $8.00 |
| Executable cost | Walk each book for the full size and add both legs | $196.90 |
| Edge after depth | Payout − executable cost | $3.10 |
| Venue fees | Use the venue's formula per fill level, both legs | −$0.98 |
| Funding and network | On/off-ramp, transfer and bridge costs for this trade | −$0.60 |
| Capital charge | Capital × your hurdle rate × days to resolution / 365 | −$1.30 |
| **Modeled net edge** | | **$0.22** |
| Second-leg move | Re-price leg 2 at a realistic adverse move | result −$1.29 |
| Partial fill + unwind | Unmatched shares × (entry − exit) + exit fees | result −$1.77 |
| Resolution check | Do both legs settle on the same event, source and date? | Yes / No |

A gap is worth acting on only if the modeled net edge is still positive after you apply the adverse cases you think are realistic, and only if the resolution check passes. Otherwise it is still a screening signal.

## Screening signal versus executable arbitrage

A **screening signal** is any displayed difference that deserves a closer look. It is computed from top-of-book or mid prices, ignores your size and costs, and is often stale by the time you read it.

**Executable arbitrage** is a position you can enter at your size, at prices you can actually get, that still pays more than its full cost, including fees, funding, capital lock and a credible plan for legs that move or do not fill, across every outcome the resolution rules allow.

Most displayed gaps are the first kind. The worksheet is how you find out whether one is the second. [Hunch's walkthrough of a similar case](https://www.hunch.trade/journal/prediction-market-arbitrage-fees-slippage-fill-risk) reaches the same conclusion with different numbers: a displayed edge that looks clean at the top of the book becomes a loss once depth, fees and leg risk are included.

## Try it on the sample scanner

Consensusarb's [sample scanner](https://consensusarb.com/scanner) lists events where a prediction market's odds and the probability implied by related asset prices differ by 15 points or more. That delta is a gross, screening-level gap between two estimates of the same event. It is not a YES and NO bundle, and it is not executable. The scanner runs on **sample data**, not live markets, and places no orders.

Use it to compare gross deltas across events and to practise asking the worksheet's questions: what would it cost to act on this gap at size, and what could go wrong between legs? Then read the [methodology on the settings page](https://consensusarb.com/settings) for how thresholds and confidence are calculated before you treat any gap as actionable.

## Sources

- Polymarket, ["Trading fees"](https://docs.polymarket.com/polymarket-learn/trading/fees), checked 8 December 2026: taker fee formula, category rates, no maker fees, no Polymarket deposit or withdrawal fee.
- Kalshi Help Center, ["Fees"](https://help.kalshi.com/trading/fees), checked 8 December 2026: fees based on expected earnings, market-specific fees and maker fees in some markets.
- Saguillo, Ghafouri, Kiffer and Suarez-Tangil, ["Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets"](https://arxiv.org/abs/2508.03474), arXiv, 5 August 2025: market rebalancing versus combinatorial arbitrage, and the estimate of about 40 million USD of realized profit.
- Hunch, ["Why Prediction-Market Arbitrage Disappears After Fees, Slippage, and Fill Risk"](https://www.hunch.trade/journal/prediction-market-arbitrage-fees-slippage-fill-risk), 19 August 2026: a separate hypothetical worked example.
