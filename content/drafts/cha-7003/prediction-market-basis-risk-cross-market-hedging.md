---
title: "Cross-Market Hedging Is Not Arbitrage: Basis Risk Explained"
slug: prediction-market-basis-risk-cross-market-hedging
primary_keyword: prediction market basis risk
description: "Why a prediction-market position plus an ETF, future or option hedge is not risk-free arbitrage: six kinds of basis risk, two payoff diagrams, and a checklist for calling a gap an arbitrage candidate."
draft: true
linear: CHA-7003
sources_checked: 2026-12-08
---

# Cross-Market Hedging Is Not Arbitrage: Basis Risk Explained

> **Draft. Not published.** All prices, position sizes and the bond fund in the worked examples are **Hypothetical** and were made up for this article. Consensusarb's scanner shows **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

A prediction market says a Fed cut is 62% likely. A bond fund's recent moves seem to say something closer to 40%. That is a 22-point gap, and it is tempting to call it arbitrage: bet against the cut in the prediction market, buy the bond fund as a hedge, and collect the difference.

It is not arbitrage. It is a hedged bet, and the gap between what the bet pays and what the hedge pays has a name: **basis risk**. This article explains what that risk is, where it comes from in prediction markets, and works through a hypothetical Fed trade in which both legs lose at the same time.

## Arbitrage, relative value and hedging are different things

These three words get used as if they were the same. They are not.

- **Arbitrage (locked payoff).** You hold positions whose combined payoff is fixed in *every* possible outcome, and you paid less than that fixed payoff. The profit is known on the day you trade. Nothing about the world has to go your way; only the contracts have to settle as written.
- **Relative value.** You think one price is too high compared with another. You expect the two to converge, but nothing forces them to. If they do not, you lose.
- **Hedging.** You hold a position you want and add a second one that *tends* to move against it, to shrink the range of outcomes. A hedge reduces risk. It does not remove it.

The test is simple: **list every way the event can resolve and write down what the combined position pays in each.** If any line can be negative, it is not arbitrage.

## A matched pair versus a mismatched pair

Start with two binary positions that look the same on a screen.

**Matched pair.** On one venue, a single contract asks "Will the Fed cut by 25 bps at this meeting?" YES costs 0.60 and NO costs 0.37. One share of each costs 0.60 + 0.37 = 0.97, and exactly one of them pays $1.00 whatever happens. That is a locked +0.03 per pair before fees.

**Mismatched pair.** Venue A lists "Fed cuts by 25 bps" YES at 0.58. Venue B lists "No change" YES at 0.38. Together they cost 0.58 + 0.38 = 0.96, and if you think of the meeting as "cut or hold", that looks like +0.04. But those two contracts only cover two of the possible results.

Payoff per pair at settlement, before fees (Hypothetical prices):

| Fed outcome | Matched pair | Mismatched pair |
| --- | --- | --- |
| Cut 50+ bps | +0.03 | −0.96 |
| Cut 25 bps | +0.03 | +0.04 |
| No change | +0.03 | +0.04 |
| Hike 25+ bps | +0.03 | −0.96 |

![Bar chart of payoff per pair by Fed outcome. The matched pair pays +0.03 in all four outcomes. The mismatched pair pays +0.04 for a 25 bps cut or no change and −0.96 for a 50+ bps cut or a hike.](figure-1-matched-vs-mismatched.svg)

*Figure 1. Hypothetical prices. The matched pair is flat: that flat line is what arbitrage looks like. The mismatched pair has two holes.*

The mismatched pair is a bet that the Fed does one of two things. It might be a good bet. It is not arbitrage, because the payoff is not the same in every row.

## Six kinds of basis risk

Basis risk is the chance that your position and your hedge do not pay the same thing. In prediction markets it comes from six places.

### 1. Event definition

Two contracts with similar titles can settle on different facts. Real Fed markets show how precise the wording is:

- Polymarket's [Fed decision market](https://polymarket.com/event/fed-decision-in-december) defines rates "by the upper bound of the target federal funds range", resolves on the change in that upper bound, and says a move not shown in its buckets is "rounded up to the nearest 25" (so a 12.5 bps cut counts as 25 bps).
- Kalshi's [FEDDECISION contract terms](https://assets.kalshi.com/contract_terms/FEDDECISION.pdf) define the underlying as FOMC "decisions to change (or not change) the target federal funds rate range", and say that if the Fed cancels the meeting, "No change" resolves Yes.

Both are clear on their own terms. They are not written the same way, so before you pair them you need to check that each possible outcome settles the same way on both sides, including the strange ones: an off-grid move, a cancelled meeting, an emergency move between meetings.

A futures-based probability is a third kind of question. Dune's comparison of Kalshi, Polymarket and CME FedWatch, ["Pricing the Fed"](https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch) (Filippo Armani, May 2026), found that the prediction markets price whether the Fed moves at one meeting, while FedWatch prices where the rate ends up after a meeting, across every meeting before it. In its words: "The three sources are not asking the same question." It found gaps of 20¢ or more months before a meeting that closed in the final weeks, which is what you would expect from different questions, not free money.

### 2. Timing

A binary contract settles at a fixed time. Kalshi's terms set expiration at 2:05 PM ET after the decision is released. An ETF, a future or an option is marked to market every second the market is open, and you choose when to close it. If the two legs are not closed at the same moment, you are exposed to whatever happens in between. A futures contract can also expire on a different date from the event contract it is hedging.

### 3. Correlation

Most cross-market "hedges" rest on a statistical relationship: when traders expect a cut, bond funds usually rise. Usually is the problem. The relationship is estimated from the past, it changes, and it can break exactly when the event happens. Consensusarb's own model is an example. The [methodology page](https://consensusarb.com/settings) explains that it maps events to related assets, such as bond funds, and estimates the probability those assets' moves imply. That is a useful research signal. It is a correlation, not a contract that pays $1.

### 4. Nonlinear payoffs

A binary contract pays all or nothing. A bond fund or a stock moves in a continuous line. An option has a kinked payoff, and a "touch" contract depends on the path the price takes, not just where it ends. You cannot make a straight line and a step function pay the same in every state with a fixed hedge. [Moontower's article on option chains and prediction markets](https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/) (November 2025) shows how vertical spreads can estimate a binary's fair price, and notes that the touch case is harder: "The mechanics of an arbitrage here are complicated as it requires dynamic hedging."

### 5. Liquidity

A displayed price is only good for the size shown at that price. Prediction-market books are often thin compared with the asset you hedge with: Dune cites about $12M of comparable notional on Kalshi and $232M on Polymarket, against daily Fed funds futures volume "in the hundreds of billions." You may fill the hedge and not the bet, or the reverse, and pay more than the screen showed to get out.

### 6. Settlement and venue

Each leg settles under its own rules, on its own timetable, with its own operator. An event contract can go into a review process (Kalshi's terms describe a "Market Outcome Review Process"). A crypto venue settles in a different asset and through a different chain of custody than a brokerage account. Funds sit in different places, and moving them costs time and money.

## A Fed trade where both legs lose

Here is a hypothetical cross-market trade built the way a gap on a scanner might suggest. **Every number below is Hypothetical.**

**The view.** A prediction market prices "Fed cuts at this meeting" at 62% (YES 0.62, NO 0.38). A long-duration Treasury fund's recent moves seem to imply only about 40%. You think the prediction market is too high.

**The position.**

1. Buy 1,000 NO contracts at 0.38. Cost: $380. They pay $1,000 if the Fed does not cut and $0 if it does.
2. Hedge the cut. If the Fed does cut, bond prices usually rise, so buy $20,000 of a bond fund with a duration of about 16 years. A fund with that duration loses roughly 16% of its value for each 1 percentage point rise in its yield, so this position gains or loses about $32 per basis point. You sized it so that a fall in the fund's yield of 12 basis points would add about $384 and cover the $380 NO stake.

To keep the arithmetic clear, the example uses the duration approximation and ignores convexity, fund distributions, fees and funding costs.

**The outcomes.** "Fund yield" is the change in the fund's yield between opening and closing the trade.

| Scenario | Fed | Fund yield | NO leg | Fund leg | Net |
| --- | --- | --- | --- | --- | --- |
| A | No cut | +10 bp | +$620 | −$320 | **+$300** |
| B | No cut | −10 bp | +$620 | +$320 | **+$940** |
| C | Cut | −10 bp | −$380 | +$320 | **−$60** |
| D | Cut | +15 bp | −$380 | −$480 | **−$860** |

![Line chart of net profit and loss against the change in the fund's yield, from −30 to +30 basis points. Two parallel falling lines: "Fed does not cut" and "Fed cuts". Scenarios A to D are marked. Scenario D, where the Fed cuts and yields rise, is labelled: both legs lose there.](figure-2-fed-bond-hedge.svg)

*Figure 2. Hypothetical position. Both lines slope down, because the fund leg loses as yields rise whatever the Fed does. An arbitrage would be a flat line above zero.*

Read the chart, not the table. If the Fed cuts, the trade only breaks even if the fund's yield falls by about 11.9 basis points or more. If the Fed holds, the trade still loses if yields rise by more than about 19.4 basis points. In scenario D the Fed cuts *and* long-term yields rise, and both legs lose together.

**Scenario D is not exotic.** Between September and December 2024 the FOMC lowered its target range by a total of 100 basis points, from 5.25–5.50% to 4.25–4.50% ([Federal Reserve](https://www.federalreserve.gov/monetarypolicy/openmarket.htm)). Over roughly the same period the 10-year Treasury yield rose from 3.63% on 16 September 2024 to 4.57% on 19 December 2024 ([FRED, DGS10](https://fred.stlouisfed.org/series/DGS10)). Short-term policy rates and long-term bond yields answer different questions: one is a decision, the other is the market's view of growth, inflation and risk over many years. A hedge that assumes they move together is a bet that they will.

## When can a scanner gap be called an arbitrage candidate?

Treat a gap as a research prompt. It becomes an **arbitrage candidate** only if you can answer yes to every line:

1. **Same event.** Both legs settle on the same fact, from the same source, under rules you have read in full, including edge cases such as cancelled meetings, off-grid moves and revisions.
2. **Complete coverage.** You have listed every possible outcome, and the combined payoff is positive in every one. No row is "very unlikely, so ignore it".
3. **Same time.** Both legs settle or can be closed at the same moment, or the gap between them cannot change the payoff.
4. **Fixed payoffs.** Each leg pays a known amount in each outcome. If one leg is a fund, a future or an option whose value depends on a price you do not control, it is a hedge, not a lock.
5. **Size-aware prices.** The combined cost uses prices for your actual size, not the top of the book.
6. **Net of costs.** The locked payoff still beats fees, funding, transfers and the cost of tying up capital until settlement.
7. **Execution plan.** You know what you will do if one leg fills and the other does not, and that plan does not turn a small edge into a large loss.

If any answer is no, you may still have a good trade. Call it relative value or a hedged view, size it as a risk, and do not call it arbitrage.

## What to do with a scanner delta

Consensusarb's [scanner](https://consensusarb.com/scanner) lists events where prediction-market odds and an asset-implied probability differ by 15 points or more. In this preview it runs on **sample data**, and its model ideas are outputs of a simplified heuristic, not recommendations.

Use the delta the way this article uses its 22-point gap:

1. Open the [scanner](https://consensusarb.com/scanner) and pick a delta.
2. Read the [methodology](https://consensusarb.com/settings) to see where the asset-implied probability comes from.
3. Write down the payoff of each leg in every outcome. If the payoffs do not match row by row, you are looking at basis risk, not arbitrage.

## Sources

- Filippo Armani, ["Pricing the Fed: Kalshi, Polymarket, and CME FedWatch"](https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch), Dune, 21 May 2026.
- ["Prediction Market Arbitrage: Using Option Chains to Find Mispriced Bets"](https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/), Moontower, 26 November 2025.
- Kalshi, [FEDDECISION contract terms](https://assets.kalshi.com/contract_terms/FEDDECISION.pdf).
- Polymarket, ["Fed decision in December?"](https://polymarket.com/event/fed-decision-in-december) market rules (December 2025 meeting).
- Board of Governors of the Federal Reserve System, [Open Market Operations: target federal funds rate changes](https://www.federalreserve.gov/monetarypolicy/openmarket.htm).
- Federal Reserve Bank of St. Louis, [FRED series DGS10, 10-year Treasury constant maturity rate](https://fred.stlouisfed.org/series/DGS10).
