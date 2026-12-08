---
title: "Prediction Market Odds vs Options-Implied Probability: A Worked Example"
slug: prediction-market-vs-options-implied-probability
primary_keyword: prediction market options implied probability
description: "How to read a second probability estimate from an options chain, line it up with a prediction-market contract, and compare the two without mistaking a gap for free money."
draft: true
linear: CHA-7000
sources_checked: 2026-12-08
---

# Prediction Market Odds vs Options-Implied Probability: A Worked Example

> **Draft. Not published.** The contract, prices and dates in the worked example are **hypothetical** and were made up for this article. They are not quotes, forecasts or levels anyone has traded. Consensusarb shows **simulated sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

A prediction market gives you one number for an event: the price of a YES share. If the event is about an asset that also has listed options, such as a stock index finishing above some level, the options chain gives you a second estimate of the same thing. When the two numbers disagree, it is worth asking why.

This article shows how to get that second number and compare it fairly. It uses one fully labeled hypothetical contract and walks through four steps: what each probability means, how to match the event to the right option expiry and strikes, how to turn a call spread into a probability, and how to read the gap. The short version: a gap is a research lead, not an arbitrage.

## Two probabilities that mean different things

**Prediction-market probability.** A binary contract pays $1 if the event happens and $0 if it does not. If YES trades at 42¢, the market as a whole is pricing the event at roughly 42%. Polymarket's help center states this directly under the heading "Prices = Probabilities", and adds a detail that matters for comparisons: the displayed price is the midpoint of the bid and ask, unless the spread is wider than 10¢, in which case the last trade is shown instead ([Polymarket](https://help.polymarket.com/en/articles/13364488-how-are-prices-calculated)). So the headline number can be a midpoint or a stale trade. Check which before you compare it with anything.

**Option-implied (risk-neutral) probability.** Option prices also contain probabilities, but of a specific kind. In 1978, Breeden and Litzenberger showed that the prices of options across many strikes imply the prices of "state-contingent claims": securities that pay off only if the asset ends in a given range ([Breeden and Litzenberger, *Journal of Business* 51(4)](https://econpapers.repec.org/article/ucpjnlbus/v_3a51_3ay_3a1978_3ai_3a4_3ap_3a621-51.htm)). Central banks use the same idea to read market expectations; the Bank of England's 1997 working paper by Bhupinder Bahra estimates the market's "risk-neutral probability density function" from option prices ([Bank of England Staff Working Paper No. 66](https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices)).

"Risk-neutral" is the important word. These probabilities are the ones that price options correctly if nobody demanded extra pay for bearing risk. Real investors do demand it, and they pay more to protect against falls than they charge for exposure to rises. So a risk-neutral probability is not a forecast. For an equity index, it tends to put more weight on bad outcomes than a real-world forecast would.

A prediction-market price is not a pure forecast either. It includes fees, the bid-ask spread, the cost of tying up money until settlement and the views of whoever happens to be trading. Neither number is "the truth". Comparing them is useful because they come from different traders, using different instruments, with different frictions.

## Step 1: Line up the event before you compare numbers

Most bad comparisons fail here, before any maths. Write the prediction-market contract and the option side by side and check five things.

Here is the **hypothetical** contract used in this article:

> **Hypothetical contract:** "Will the S&P 500 close above 7,000 on Friday, 19 March 2027?" YES pays $1. Settlement source: the index's official closing value for that day. Pricing date: Wednesday, 9 December 2026, 100 days before settlement.

| Check | Prediction market (hypothetical) | Option side | Match? |
| --- | --- | --- | --- |
| Event | S&P 500 above 7,000 | S&P 500 index (SPX) | Yes |
| Observation date | 19 March 2027 | Options expiring 19 March 2027 | Yes |
| Observation time | Official close | Depends on the option series (see below) | Only for PM-settled options |
| Threshold | Strictly above 7,000 | Strikes around 7,000 | Approximately; see Step 2 |
| Settlement source | Official closing value | Cboe settlement value for the series | Only for PM-settled options |

The observation-time row is where the trap is. 19 March 2027 is the third Friday of the month, the usual expiry date for standard monthly SPX options. Those standard options are **AM-settled**: their settlement value is a special opening quotation built from the opening prices of the index's constituents that morning ([Cboe settlement guide](https://cdn.cboe.com/resources/spx/Settlement_of_Standard_AM_Settled_SP_500_Index_Options.pdf)). Cboe also lists **PM-settled** SPX Weeklys (symbol SPXW), which settle on the closing value ([Cboe SPX options](https://www.cboe.com/tradable_products/sp_500/spx_options/)). A contract about the close must be compared with the PM-settled series. Use the AM-settled one and you are comparing two different numbers, measured hours apart.

Two other details are easy to miss:

- **Exercise style.** SPX options are European: they can only be exercised at expiration, and they settle in cash ([Cboe](https://www.cboe.com/tradable_products/sp_500/spx_options/)). That matters for the maths below. Options on single stocks and ETFs are usually American-style, and early exercise makes the spread approximation less clean.
- **The prediction market's own rules.** Read the contract rules on the venue, not just the title. Check which source is named, what happens if the market is closed that day, and whether "above" means strictly above. Platforms write these rules per market, so do not assume one market works like another.

## Step 2: Turn a call spread into a probability

A **call spread** (or vertical spread) is long a call at a lower strike and short a call at a higher strike, with the same expiry. At expiry it pays nothing if the index finishes below the lower strike. It pays the full gap between the strikes if the index finishes above the higher one. In between, it pays part of that gap.

Divide that payoff by the strike width and it looks almost like a binary contract: it pays 0 below the lower strike, 1 above the upper strike and a straight-line amount in between. So the spread's price divided by its width is approximately the price of a binary that pays 1 if the index finishes above the middle of the two strikes. Moontower makes the same point in a short practitioner piece: "Vertical spread price/Distance between the strikes ~ probability of asset expiring above" the midpoint of the spread ([Moontower, "Prediction Market Arbitrage: Using Option Chains to Find Mispriced Bets", 26 Nov 2025](https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/)).

One adjustment finishes it. An option's price is paid today but its payoff arrives at expiry. A prediction-market share also pays at settlement, but its price is quoted as a plain probability. To put the option figure on the same footing, divide by a discount factor:

```
probability(index > K) ≈ (C(K − w/2) − C(K + w/2)) ÷ w ÷ DF
DF = e^(−r × T)
```

where `C` is a call price, `K` the threshold, `w` the strike width, `r` the risk-free rate and `T` the time to expiry in years.

### The hypothetical inputs

All option prices below are **hypothetical**. They are internally consistent, but nobody quoted them. Each option is a PM-settled SPXW call expiring 19 March 2027, priced in index points.

| Strike | Bid | Mid | Ask |
| --- | --- | --- | --- |
| 6,975 call | 147.40 | 148.20 | 149.00 |
| 7,025 call | 123.30 | 124.10 | 124.90 |

- Strike width `w` = 50 points, centered on the 7,000 threshold.
- Risk-free rate `r` = 4.0% a year (hypothetical), `T` = 100 ÷ 365 years.
- Discount factor: DF = e^(−0.04 × 100 ÷ 365) = **0.9891**.

### The calculation

Using mid prices:

1. Spread price: 148.20 − 124.10 = **24.10** points.
2. Divide by the width: 24.10 ÷ 50 = **0.482**.
3. Remove the discount: 0.482 ÷ 0.9891 = **0.4873**, or about **48.7%**.

That is the options market's risk-neutral estimate that the index finishes above about 7,000.

Now repeat it with prices you could actually trade at. Buying the spread means paying the ask on the 6,975 call and receiving the bid on the 7,025 call. Selling it is the reverse.

| | Spread price | ÷ 50 | ÷ DF | Implied probability |
| --- | --- | --- | --- | --- |
| Buy the spread | 149.00 − 123.30 = 25.70 | 0.514 | 0.5197 | **52.0%** |
| Mid | 148.20 − 124.10 = 24.10 | 0.482 | 0.4873 | **48.7%** |
| Sell the spread | 147.40 − 124.90 = 22.50 | 0.450 | 0.4550 | **45.5%** |

So the honest answer from the options chain is not "48.7%". It is "somewhere between **45.5% and 52.0%**, with a midpoint of 48.7%".

### What this approximation assumes

- **European exercise and cash settlement.** True for SPX; check for anything else.
- **A smooth distribution across the strike gap.** The spread estimates the probability of finishing above the middle of the gap, blurred across 50 points. A narrower spread blurs less but usually has wider bid-ask spreads compared with its price. Try two widths and see whether the answer moves.
- **The same expiry and settlement as the event.** That is why Step 1 comes first.
- **No dividends or borrowing effects that differ between the strikes.** Both calls share the same underlying and expiry, so these mostly cancel in the spread.

One thing it does *not* assume is a single volatility for every strike. If you instead plug one implied volatility into the Black-Scholes formula to get a probability, you ignore the volatility skew, which can move the answer by several points. Moontower notes the same issue: the simple lognormal estimate can understate a probability when skew is present. The spread uses the market's actual prices at each strike, so the skew is already in it.

## Step 3: Compare the two estimates

Suppose the **hypothetical** prediction market shows YES at 40¢ bid and 44¢ ask, so its midpoint is 42%.

| Estimate | Low | Mid | High |
| --- | --- | --- | --- |
| Prediction market YES (hypothetical) | 40.0% | 42.0% | 44.0% |
| Options, 6,975/7,025 call spread (hypothetical) | 45.5% | 48.7% | 52.0% |

- **Midpoint delta:** 48.7% − 42.0% = **6.7 percentage points**. The options market prices the index finishing above 7,000 as more likely than the prediction market does.
- **Tradeable delta:** the most favorable comparison is the prediction market's ask against the options market's sell side: 45.5% − 44.0% = **1.5 percentage points**.

The gap shrinks from 6.7 points to 1.5 points as soon as you use prices you could trade at. Fees on either side, which this example leaves out, would shrink it further. That pattern is common, and it is the main reason to always compute both.

## Step 4: Why a gap is a research signal, not arbitrage

Even the 1.5-point gap is not free money. A true arbitrage has no way to lose once it is on. This comparison has several.

- **Model risk.** The risk-neutral probability includes a risk premium. For an equity index, the options market tends to charge extra for downside outcomes, so it is not trying to forecast the real-world chance of finishing above 7,000. A gap can simply be that premium.
- **Approximation error.** The spread estimates the probability above roughly 7,000, smeared across 6,975 to 7,025. The contract pays only strictly above 7,000. Close to the threshold the two can differ.
- **Liquidity.** The table uses one bid and one ask. Larger orders walk the order book on both venues. Prediction-market books can be thin, and Polymarket's displayed price falls back to the last trade when the spread is wider than 10¢, which can be well away from what you could get now.
- **Basis risk.** If the settlement source, time or rules differ in any way, the two positions can pay off differently on the same day. Picking AM-settled options for a contract about the close is the obvious case. A closed market, a delayed official close or a rule about how ties are handled are less obvious ones.
- **Payoff shape.** Hedging a binary with a 50-point call spread leaves a gap: if the index finishes between 6,975 and 7,025, the spread pays part of its width while the binary pays all or nothing.
- **Costs and capital.** Exchange and venue fees, margin on the option side and money tied up on the prediction-market side until settlement all come out of the gap.
- **Timing.** Quotes from two venues need to be taken at the same moment. A fresh options quote next to a prediction-market price from an hour ago is not a comparison.

What the gap *is* good for is telling you where to look. A persistent difference after you have matched the contract, used tradeable prices and allowed for fees can point to a thin prediction market, a contract rule most traders have not read, or a real difference of opinion between two groups of traders. Each of those is worth researching. None of them has to close in your favor.

## A checklist you can reuse

1. Write the event, date, time, threshold and settlement source for the prediction-market contract, from its rules page.
2. Find the option series with the same date **and** the same settlement time and source. For SPX, contracts about the close need PM-settled options.
3. Pick two strikes either side of the threshold and compute `(C_low − C_high) ÷ width ÷ DF` at the bid, mid and ask.
4. Note how the prediction market's displayed price is calculated, and record its bid and ask.
5. Compare midpoints, then compare tradeable edges. Report both.
6. List what could make the gap disappear: risk premium, approximation, liquidity, basis, fees and timing.

## See how Consensusarb approaches the same question

Consensusarb is built around this kind of comparison: it lists events where prediction-market odds and the probability implied by related assets disagree. Read how its current probability-gap method works on the [method and settings page](https://consensusarb.com/settings). That page explains that a signal needs a gap of at least 15 percentage points and that the preview runs on simulated sample values, not live feeds. Its current preview uses a simplified model of related asset moves, not the option-spread method described here.

Then open the [scanner](https://consensusarb.com/scanner) to inspect a simulated comparison, and ask the questions from Step 4 of each row: are the events matched, are the prices tradeable, and what would make the gap disappear?

## Sources

- Breeden, D. T. and Litzenberger, R. H. (1978). "Prices of State-contingent Claims Implicit in Option Prices." *The Journal of Business*, 51(4), 621–651. https://econpapers.repec.org/article/ucpjnlbus/v_3a51_3ay_3a1978_3ai_3a4_3ap_3a621-51.htm
- Bahra, B. (1997). "Implied risk-neutral probability density functions from option prices: theory and application." Bank of England Staff Working Paper No. 66. https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices
- Cboe. "Settlement of Standard, A.M.-Settled S&P 500 Index Options." https://cdn.cboe.com/resources/spx/Settlement_of_Standard_AM_Settled_SP_500_Index_Options.pdf
- Cboe. "SPX Options." https://www.cboe.com/tradable_products/sp_500/spx_options/
- Polymarket Help Center. "How are prices calculated?" https://help.polymarket.com/en/articles/13364488-how-are-prices-calculated
- Moontower. "Prediction Market Arbitrage: Using Option Chains to Find Mispriced Bets" (26 Nov 2025). https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/
