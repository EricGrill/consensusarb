---
title: "Kalshi vs Polymarket vs CME FedWatch: Why Fed Odds Disagree"
slug: kalshi-vs-polymarket-vs-cme-fedwatch-fed-odds
primary_keyword: Kalshi Polymarket CME FedWatch
description: "Kalshi, Polymarket and CME FedWatch often show different odds for what looks like the same Fed meeting. Most of the gap comes from what each number asks: one meeting's decision, or where the rate ends up after every meeting before it. Here is how to read each one and a checklist for comparing them."
draft: true
linear: CHA-7001
sources_checked: 2026-12-08
---

# Kalshi vs Polymarket vs CME FedWatch: Why Fed Odds Disagree

> **Draft. Not published.** The two-meeting probability tree below is **Hypothetical** and was made up to explain the math. The dated 2025–2026 figures come from the sources linked next to them. Consensusarb shows **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

Open Kalshi, Polymarket and the CME FedWatch Tool on the same day, look up the same Fed meeting, and you can get three different numbers for "no change." It is tempting to ask which one is right. That is usually the wrong question. The three numbers often answer **different questions**, and they only become the same question as the meetings before the one you care about are decided.

This article explains what each number asks, why the answers drift apart, and why they come back together. It ends with a checklist you can run before you call a gap a disagreement.

## What a per-meeting prediction contract asks

Kalshi and Polymarket both list a market for each scheduled meeting of the Federal Open Market Committee (FOMC). Each outcome is a binary contract. If the outcome happens, a YES share pays $1. If it does not, it pays nothing. So a price of 62¢ is read as roughly a 62% chance, before you account for the bid–ask spread and fees.

The key word is **change**. These markets ask what the Fed does **at that meeting**, measured from the rate in effect going into it:

- **Kalshi's** Fed decision contract is certified with the CFTC as "Will the Federal Reserve do <action> at <meeting>?" Its outcomes are hike more than 25 bps, hike 25 bps, maintain, cut 25 bps and cut more than 25 bps. Its rules say the outcomes "are mutually exclusive: at most one can resolve to Yes."
- **Polymarket's** "Fed decision" events resolve on "the amount of basis points the upper bound of the target federal funds rate is changed by versus the level it was prior to" that meeting. The April 2026 event had four outcomes: decrease 50+ bps, decrease 25 bps, no change, and increase 25+ bps.

[Dune's comparison of the three venues](https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch) puts it this way: the prediction markets ask "will the Fed change rates at this specific meeting? — conditional on whatever rate is in effect entering the meeting."

One more detail matters when you read a Polymarket price. Polymarket shows the midpoint of the bid and the ask, and switches to the last trade when the spread is wider than $0.10 ([Polymarket docs](https://docs.polymarket.com/concepts/prices-orderbook.md)). The headline number is not always a price you can trade at.

## What CME FedWatch asks

FedWatch does not trade a contract on the meeting. It **derives** probabilities from 30-Day Fed Funds futures, which settle on the average effective federal funds rate (EFFR) for a calendar month. The [CME methodology article](https://www.cmegroup.com/articles/2023/understanding-the-cme-group-fedwatch-tool-methodology.html) describes the steps:

1. The futures price gives the month's expected average rate: **EFFR(Avg) = 100 − price**.
2. In a month with no FOMC meeting, the rate should not move. So that month's average is also the previous month's end rate and the next month's start rate.
3. In a month with a meeting on day N + 1 of an (N + M)-day month, the average is a day-weighted blend of the rate before and after the meeting. Solve for the rate before: **EFFR(Start) = { EFFR(Avg) − [M / (M + N)] × EFFR(End) } / [N / (M + N)]**.
4. Divide the expected change, EFFR(End) − EFFR(Start), by 25 bps. The whole number is the smaller move. The remainder is the probability of the next 25 bps step.

CME's own worked example is the 21 September 2022 meeting. October 2022 futures at 96.9400 gave an October average of 3.0600, which is also September's end rate. September futures at 97.4475 gave a September average of 2.5525, with 21 days before the meeting and 9 after. That gives a start rate of 2.3350 and an expected change of 0.7250, which is 2.9 steps of 25 bps: a 10% chance of 50 bps and a 90% chance of 75 bps.

FedWatch then chains meetings into a tree. CME says the tool "calculates unconditional probabilities of Federal Open Market Committee (FOMC) meeting outcomes to generate a binary probability tree," and it combines successive meetings by "multiplying the probabilities of each outcome on the first upcoming FOMC meeting with those of the following meeting." What you see for a later meeting is the probability of each **target range after that meeting**. A hike or cut probability is the sum over "all target rate levels above (or below) the current target rate," so the tool counts moves from today's range.

CME lists the assumptions this rests on, including:

- rate moves come in **multiples of 25 bps**;
- the EFFR "will react proportionally to the size of the hike/cut," so its spread to the target range is treated as fixed;
- each month's projected end rate equals the next month's start rate;
- the EFFR is bounded below by zero.

CME adds that the probabilities "may be subject to variation if any tenet is compromised." If the EFFR drifts within the range around a month end, the derived probabilities move even when nobody's view of the Fed has changed.

Dune's summary: FedWatch asks "what is the probability the terminal rate after this meeting is X%? — marginalized over the path of all intermediate meetings between today and the target meeting."

## Same meeting, different question: a two-meeting example

The difference between "the change at this meeting" and "the level after this meeting" is easiest to see with a small tree.

**Hypothetical example.** Two meetings are ahead, A and then B. The Fed can only cut 25 bps or hold at each one. Suppose:

| Hypothetical input | Probability |
| --- | --- |
| Cut at A | 0.60 |
| Hold at A | 0.40 |
| Hold at B, if A was a cut | 0.70 |
| Hold at B, if A was a hold | 0.40 |

**The per-meeting question** ("no change at B"), as Kalshi or Polymarket would list it:

0.60 × 0.70 + 0.40 × 0.40 = **0.58**

**The level question** (where the range is after B, counted from today), as FedWatch would show it:

| Range after B | Paths | Probability |
| --- | --- | --- |
| Unchanged from today | hold, hold | **0.16** |
| 25 bps lower | cut then hold, or hold then cut | **0.66** |
| 50 bps lower | cut, cut | **0.18** |

Both views come from the same beliefs. But a reader who lines up "no change at B" on a prediction market (0.58) against FedWatch's "unchanged" row for B (0.16) sees a 42-point gap that is not a disagreement at all. One number says "the Fed holds at B." The other says "the Fed holds at A **and** at B."

Now let meeting A happen.

| After A | Per-meeting "hold at B" | Level "range after B = range after A" |
| --- | --- | --- |
| A was a cut | 0.70 | 0.70 |
| A was a hold | 0.40 | 0.40 |

Once A is known, there is no path left to average over, and the two questions become one. Dune says the same: the two "coincide on the meeting date and when no intermediate meetings exist in between. They diverge in earlier windows when intermediate FOMC outcomes are still uncertain."

There is also no way to turn the FedWatch level table back into the per-meeting number without the conditional rows (0.70 and 0.40). Futures prices do not reveal those, so a per-meeting probability and a FedWatch probability for a far-off meeting cannot be lined up by arithmetic alone.

## A dated example: the April 2026 meeting

Dune tracked all three sources ahead of the January, March and April 2026 meetings and [published the results on 21 May 2026](https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch). Its main example:

> "In November 2025, Polymarket and Kalshi priced 'no change at the April 29 Fed meeting' 20¢ richer than CME FedWatch did. The gap held for six weeks. By April 28 — the day before the decision — all three sources had converged to within 1¢."

Dune also reports peak gaps of "5–15¢ on the January meeting, 8–14¢ on the March meeting, and 20+¢ on the April meeting in November–December," and that Kalshi and Polymarket stayed "~1¢ on average" apart from each other, with the sign switching over time. Dune does not publish each venue's level at each date, so this article does not either.

The path explains the shape. In November 2025, four meetings stood between the market and the April answer: December, January, March and April. Dune notes that "Polymarket was pricing the April action only, while FedWatch was pricing the full path through December, January, March, and April." Here is what those meetings decided:

| FOMC meeting | Decision | Target range upper bound after |
| --- | --- | --- |
| 9–10 December 2025 | Cut 25 bps | 3.75% |
| 27–28 January 2026 | Hold | 3.75% |
| 17–18 March 2026 | Hold | 3.75% |
| 28–29 April 2026 | Hold | 3.75% |

Each decision removed a branch from FedWatch's tree. By late April, only the April meeting was left, and "no change at April" meant the same thing in all three places. Dune is careful about what the early gap means: it "shouldn't be read as 'prediction markets called the hold before FedWatch did.'"

## The same venue can ask both questions

Kalshi lists two different Fed products. Its **Fed decision** markets ask about the change at one meeting. Its **Fed funds rate** markets ask about the level: for example, whether "the upper bound of the target federal funds rate ... is greater than 3.50% following the Federal Reserve's Apr 29, 2026 meeting." That market resolved YES, because the upper bound stayed at 3.75%.

The level ladder is the closer match to FedWatch. To compare a Kalshi "above X%" price with FedWatch, add up FedWatch's probabilities for every range whose upper bound is above X%. Comparing a Kalshi **decision** price with FedWatch for a meeting several months away runs into the path problem above.

## Smaller reasons the numbers differ

Once you match the question, gaps usually shrink. What remains often comes from these:

- **Outcome buckets.** Kalshi splits hikes and cuts into 25 bps and "more than 25 bps." Polymarket's April 2026 event used "50+ bps" decrease and "25+ bps" increase. Polymarket rounds an odd-sized move "up to the nearest 25," so a 12.5 bps cut counts as 25 bps.
- **Edge cases.** If the meeting is cancelled, Kalshi resolves "Fed maintains rate" to YES. Polymarket resolves to "No change" if "no statement is released by the end date of the next scheduled meeting." Most of the time these rules never come into play, but traders price the chance that they will.
- **Displayed price vs tradable price.** A midpoint, a last trade and an ask are different numbers. Compare the ask on one venue with the bid on another before you call anything a gap.
- **Timestamps.** Futures and prediction markets update at different moments. A FedWatch snapshot from the morning and a prediction-market price from the evening are not a comparison.
- **FedWatch's assumptions.** If the EFFR moves inside the range for reasons unrelated to policy, the derived probabilities move with it.

## Comparison checklist

Before you say two sources disagree, check each line.

| Check | Question to ask |
| --- | --- |
| **Meeting** | Is it the same FOMC meeting, with the same decision date? |
| **Target range** | Is "no change" measured from the range going into that meeting, or from today's range? Upper bound or the whole range? |
| **Path** | Are there meetings before the target meeting that are still undecided? If yes, a per-meeting price and a FedWatch level probability answer different questions. |
| **Timestamp** | Were all prices taken at the same time, and after the same data releases? |
| **Contract rules** | How are odd-sized moves, emergency cuts between meetings and cancelled meetings handled? Which price is shown: midpoint, last trade, bid or ask? |

If every line matches and a gap remains, it may reflect a real difference in views, fees, liquidity or who trades on each venue. If one line does not match, fix that first.

## See how Consensusarb groups events

Consensusarb groups prediction-market events and compares each event's probability with the probability implied by related assets. That is the same "is this the same question?" problem, one step further. **[Browse the events page](https://consensusarb.com/events)** to see how events are grouped, then read the [method on the Settings page](https://consensusarb.com/settings) to see how the site compares probabilities. All prices and probabilities on the site are simulated sample values, not live markets, and the site places no orders.

## Sources

- Dune, "Pricing the Fed: Kalshi, Polymarket, and CME FedWatch," Filippo Armani, 21 May 2026: https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch
- CME Group, "Understanding the CME Group FedWatch Tool Methodology," Arthur Lobao: https://www.cmegroup.com/articles/2023/understanding-the-cme-group-fedwatch-tool-methodology.html
- Kalshi, "Will the Federal Reserve do <action> at <meeting>?" contract certification (FEDDECISION): https://assets.kalshi.com/regulatory/product-certifications/FEDDECISION.pdf
- Kalshi public market data, Fed decision and Fed funds rate series: https://api.elections.kalshi.com/trade-api/v2/series/KXFEDDECISION and https://api.elections.kalshi.com/trade-api/v2/series/KXFED
- Polymarket, "Fed decision in April?" market rules: https://gamma-api.polymarket.com/events?slug=fed-decision-in-april
- Polymarket docs, prices and order book: https://docs.polymarket.com/concepts/prices-orderbook.md
- Federal Reserve FOMC calendar: https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm
- Federal Reserve Bank of St. Louis, FRED series DFEDTARU (target range upper bound): https://fred.stlouisfed.org/series/DFEDTARU
