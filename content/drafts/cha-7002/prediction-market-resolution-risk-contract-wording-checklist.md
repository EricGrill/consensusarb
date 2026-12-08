---
title: "Prediction Market Resolution Risk: A Contract-Wording Checklist"
slug: prediction-market-resolution-risk-contract-wording-checklist
primary_keyword: prediction market resolution risk
description: "Before you trust a prediction-market price or compare it with another contract, check the wording: event, deadline, timezone, source, observation method, cancellations and the dispute path."
draft: true
linear: CHA-7002
sources_checked: 2026-12-08
---

# Prediction Market Resolution Risk: A Contract-Wording Checklist

> **Draft. Not published.** Both contracts in the side-by-side example, and every price and payoff in this article, are **hypothetical** and were made up for illustration. Consensusarb's events and scanner pages show **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

A prediction-market price is a probability for one exact sentence: the contract's resolution rules. It is not a probability for the headline above it. Two markets can share a headline, settle on different sentences, and both be priced correctly.

**Prediction market resolution risk** is the chance that a contract settles in a way you did not expect. That can happen because the wording differs from what you assumed, because the source or deadline behaves differently, or because the settlement process is slow or disputed. Most writing on the subject tells one dispute story. This article gives you a checklist to run *before* you rely on a price or line it up against another contract.

## Why resolution wording matters before you compare prices

If you compare two contracts, you are betting that they pay out in the same states of the world. When they do, a price gap may be worth a closer look. When they don't, the gap may only be the price of the difference in wording. Buying one and selling the other is then a new position on that difference. It is not a hedge.

So the first question is not "which one is cheaper?" It is "do these two contracts resolve the same way in every scenario I can think of?"

## Step 1: Read the exact event wording

Read the full rules, not the title or the summary. Kalshi's help center says plainly that its "Rules Summary" covers the value being measured, the timeline and the verification source, but that "rules summaries do not contain the entire text of the full rules" ([Kalshi: Rules Summary](https://help.kalshi.com/en/articles/13823823-rules-summary)). The same caution applies on any venue.

For each contract, write down six things:

1. **Event.** What exactly has to happen? Look for qualifiers such as "officially announced", "confirmed by", "at least" or "more than". Check whether the threshold is strict (`>`) or inclusive (`≥`). A contract on "above $100,000" and one on "$100,000 or higher" disagree when the reading is exactly $100,000.00.
2. **Deadline.** When does the observation window open and close? "By June 30" and "on June 30" are different questions.
3. **Timezone.** "11:59 p.m. ET on December 31" is 04:59 UTC on January 1. A contract that closes at 23:59 UTC on December 31 stops watching five hours earlier.
4. **Source.** Which publisher, exchange, index or agency decides the answer? Two Bitcoin prices from two exchanges, or one quoted in USD and one in a stablecoin, are not the same number.
5. **Observation method.** Which print counts: a closing value, an intraday high, an average, or the first official release? Is a later revision ignored or used?
6. **Cancellations and edge cases.** What happens if the event is postponed, cancelled or redefined, or if the source stops publishing? Some venues have a fallback outcome. Polymarket, for example, lists a rarely used "Unknown/50-50" outcome in which "the market price resolves to 50 yes and 50 no" ([Polymarket: How Are Markets Disputed?](https://help.polymarket.com/en/articles/13364551-how-are-markets-disputed)).

If a rule is silent on any of these, treat that as a risk, not as a detail you can fill in yourself.

## Step 2: Terminal, touch, average or intra-period?

Most wording mistakes come down to *how* the value is observed. Four common shapes:

| Shape | Typical wording | Resolves YES when |
| --- | --- | --- |
| **Terminal** | "above X on [date] at [time]" | One reading, at one moment, is past the level |
| **Touch** | "reaches X by [date]", "hits X at any time" | Any qualifying reading during the window is past the level |
| **Average** | "averages above X in [month]" | The mean of many readings is past the level |
| **Intra-period count or condition** | "closes above X on at least 3 days", "is announced during Q2" | A condition holds inside the window, however the rule defines it |

These are different bets. If both contracts use the same source and the same window, a touch contract can never be *less* likely to pay than a terminal one. Every path that ends above the level must have touched it. So a touch contract trading above a similar-sounding terminal contract is what you would expect. It is not, by itself, a mispricing.

Headlines blur this all the time. One of the sample rows on the Consensusarb [events page](https://consensusarb.com/events) is titled "Bitcoin reaches $100k in 2026". "Reaches" suggests a touch, but the title alone does not tell you the source, the timezone, or whether a single wick counts.

## Side-by-side: two similar titles, two different contracts

Here are two **hypothetical** contracts on two unnamed venues. Neither is a real listing.

| Check | Contract A (Venue 1) | Contract B (Venue 2) | Same? |
| --- | --- | --- | --- |
| Title | "Bitcoin above $100k at year end?" | "Bitcoin $100k by year end?" | Looks alike |
| Event | BTC price **greater than** $100,000 | BTC price **at or above** $100,000 | No (`>` vs `≥`) |
| Window | One moment: Dec 31, 11:59 p.m. ET | Dec 1, 00:00 UTC to Dec 31, 23:59 UTC | No |
| Timezone | ET (that moment is 04:59 UTC on Jan 1) | UTC | No |
| Source | Exchange X, BTC-USD | Exchange Y, BTC-USDT | No |
| Observation | 1-minute candle **close** | Any 1-minute candle **high** | No (terminal vs touch) |
| If the source is down | Next available print | Venue picks a substitute source | No |
| Settlement | Proposal, challenge period, possible vote | Venue determines and settles | No |
| Hypothetical YES price | 0.38 | 0.52 | - |

On the titles alone, B looks 14 points "too high" next to A. A naive trader buys YES on A at 0.38 and NO on B at 0.48 (the complement of 0.52). That is 0.86 per pair, or **$86.00** for 100 pairs, and it looks like a locked-in **$14.00**. (Fees are ignored here to keep the point clear.)

Now walk through what can actually happen:

| Hypothetical scenario | A resolves | B resolves | Pair pays | Result on 100 pairs |
| --- | --- | --- | --- | --- |
| Stays below $100k throughout | NO | NO | 0 + 1 = $1.00 | **+$14.00** |
| Touches in December and finishes above | YES | YES | 1 + 0 = $1.00 | **+$14.00** |
| Touches in December, finishes below | NO | YES | 0 + 0 = $0.00 | **−$86.00** |
| First reaches $100k after 23:59 UTC on Dec 31, still above at 04:59 UTC on Jan 1 | YES | NO | 1 + 1 = $2.00 | **+$114.00** |

The "arbitrage" is really a bet on the price *path*: on whether a December spike fades. The third row loses the whole stake. Both legs lose because the two contracts were asking different questions. The source difference adds a smaller version of the same problem. If Exchange Y's high prints $100,010 while Exchange X never trades above $99,990, the two contracts disagree on what happened.

## Step 3: How settlement actually happens

The rules tell you *what* is measured. The settlement process tells you *when* you get paid and *who* decides if there is an argument.

**Optimistic oracle model (Polymarket and UMA).** Polymarket says an outcome must first be "proposed", which means putting up a bond in USDC.e. A proposer who proposes too early or loses forfeits the bond, which the help page gives as $750. A proposed market then enters "a challenge period of 2 hours" ([Polymarket: How Are Prediction Markets Resolved?](https://help.polymarket.com/en/articles/13364518-how-are-prediction-markets-resolved)). Anyone can dispute by posting a matching bond. A dispute starts a debate period of 24 to 48 hours, then a UMA token-holder vote that "takes approximately 48 hours". The possible results are proposer wins, disputer wins, too early, or Unknown/50-50 ([Polymarket: How Are Markets Disputed?](https://help.polymarket.com/en/articles/13364551-how-are-markets-disputed)).

UMA's own documentation describes the mechanism underneath. Each request names a bond and a minimum challenge period. If nobody disputes during that period, "the proposal is settled as correct". Disputes go to UMA's DVM, where stakers commit secret votes over 24 hours and reveal them over the next 24 hours, and a dispute resolves when at least 65% of staked UMA votes for one outcome ([UMA: How does UMA's Oracle work?](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work)). Polymarket adds that once UMA finalizes an outcome, it is immutable.

**Venue-determined model (Kalshi).** Kalshi's market rules name an outcome verification source. Kalshi also notes that "a market remaining open or undetermined is in no way an indication of the resolution criteria being met or not being met" ([Kalshi: Market Rules](https://help.kalshi.com/en/articles/13823822-market-rules)). Markets close either when the outcome occurs or at a listed date and time ([Kalshi: Timeline and Payout](https://help.kalshi.com/en/articles/13823825-timeline-and-payout)).

### What a dispute costs you

A dispute rarely costs much in interest. The real costs are that your capital is stuck and that the two legs of a "hedge" can come apart.

Take a **hypothetical** pair that really does look identical: YES on Venue 1 at 0.45 and NO on Venue 2 at 0.52. That is 0.97 per pair, or **$970.00** for 1,000 pairs, with a **$30.00** expected edge if both settle the same way.

- **Delay.** Suppose Venue 2's result is disputed and settlement slips by about four days in the typical case (a 24- to 48-hour debate period and a roughly 48-hour vote, on top of the 2-hour challenge period every market has). No maximum is published: a vote that fails to reach the required majority, or a fresh proposal and second dispute, can take longer. At a 5% annual rate, four extra days on $970.00 costs about **$0.53**. That is small. The bigger cost is that the $970.00 can't be used for anything else until both legs pay.
- **Divergent outcome.** Now suppose Venue 1 resolves NO but Venue 2 resolves Unknown/50-50. Your NO shares on Venue 2 pay $0.50 each, so the pair returns **$500.00** against $970.00 paid: a **−$470.00** result.
- **The other way round.** If Venue 1 resolves YES and Venue 2 resolves 50-50, you collect $1,000.00 plus $500.00 and end **+$530.00**. Either way, this is no longer the $30.00 trade you planned.

The edge was $30.00. One unusual settlement on one leg swings the result by hundreds of dollars. That is why the fallback-outcome line in the rules belongs on your checklist, next to the price.

## The printable contract-equivalence checklist

Use this before you compare two contracts, whether across venues (two prediction markets) or across assets (a prediction market against an options-implied or futures-implied probability). Fill in one column per contract. A single "No" in the last column means the two prices answer different questions.

| # | Check | Contract A | Contract B | Same? |
| --- | --- | --- | --- | --- |
| 1 | Full rules read (not just title or summary) | ☐ | ☐ | ☐ |
| 2 | Event wording and qualifiers | | | ☐ |
| 3 | Threshold: strict (`>`) or inclusive (`≥`); units and currency | | | ☐ |
| 4 | Window open and close, with date and time | | | ☐ |
| 5 | Timezone, converted to UTC | | | ☐ |
| 6 | Resolution source (publisher, exchange, index, pair) | | | ☐ |
| 7 | Observation method: terminal, touch, average or intra-period | | | ☐ |
| 8 | Which print counts: close, high, first release; revisions used? | | | ☐ |
| 9 | Fallback if the source is unavailable | | | ☐ |
| 10 | Cancellation, postponement or redefinition of the event | | | ☐ |
| 11 | Fallback or "unknown" outcome and what it pays | | | ☐ |
| 12 | Who settles: venue, oracle proposal, vote | | | ☐ |
| 13 | Challenge or dispute period, typical dispute delay, and whether any maximum is published | | | ☐ |
| 14 | When capital is released after settlement | | | ☐ |
| 15 | Rules can be clarified or amended after listing? | | | ☐ |

**Cross-asset comparisons need three more rows.** An options- or futures-implied probability has its own resolution terms:

| # | Check | Prediction market | Derivative or model |
| --- | --- | --- | --- |
| 16 | Expiry time vs contract deadline | | |
| 17 | Settlement index vs resolution source | | |
| 18 | Terminal (most options) vs touch (contract wording) | | |

Most listed options settle on one terminal price. A "reaches X by" contract is a touch. Comparing the two directly is the Contract A and Contract B problem again.

## What to do next

Open the Consensusarb [events page](https://consensusarb.com/events) and pick one row. The rows are **sample data**, not live markets. For that row, fill in rows 2 to 11 of the checklist, and note every item the title does not tell you. Then go to the [sample scanner](https://consensusarb.com/scanner). Before you treat any gap there as meaningful, ask whether the two probabilities it compares would pass the checklist.

A price is only comparable to another price once you know both contracts are asking the same question.

## Sources

- Polymarket, [How Are Prediction Markets Resolved?](https://help.polymarket.com/en/articles/13364518-how-are-prediction-markets-resolved), page dated 11 January 2026. The brief cited [docs.polymarket.com/polymarket-learn/markets/how-are-markets-resolved](https://docs.polymarket.com/polymarket-learn/markets/how-are-markets-resolved), which now redirects there.
- Polymarket, [How Are Markets Disputed?](https://help.polymarket.com/en/articles/13364551-how-are-markets-disputed), page dated 5 April 2026.
- UMA, [How does UMA's Oracle work?](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work).
- Kalshi, [Rules Summary](https://help.kalshi.com/en/articles/13823823-rules-summary), [Market Rules](https://help.kalshi.com/en/articles/13823822-market-rules) and [Timeline and Payout](https://help.kalshi.com/en/articles/13823825-timeline-and-payout), pages dated March 2026.

All sources were checked on 8 December 2026. Platform rules change, so re-check them before you publish or rely on this article.
