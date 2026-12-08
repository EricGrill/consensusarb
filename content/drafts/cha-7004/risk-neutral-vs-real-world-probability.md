---
title: "Risk-Neutral vs Real-World Probability: What Option Prices Actually Tell You"
slug: risk-neutral-vs-real-world-probability
primary_keyword: risk neutral probability vs real world probability
description: "An option-implied probability is a pricing weight, not the market's forecast. A two-state example shows where risk-neutral weights come from, why they differ from real-world odds, and what that means when you compare option prices with prediction markets."
draft: true
linear: CHA-7004
sources_checked: 2026-12-08
---

# Risk-Neutral vs Real-World Probability: What Option Prices Actually Tell You

> **Draft. Not published.** Every price, probability and return in the worked examples is **Hypothetical** and was made up for this article. Consensusarb's pages show **sample data**, not live markets. Nothing here is a trade signal, and this is **not investment advice**.

Option traders talk about "the probability the market is pricing". A prediction market also shows a price that looks like a probability. Put the two side by side and it is tempting to read both as forecasts and treat the gap as a mistake.

Usually that is the wrong reading. The probability you get from option prices is a **risk-neutral probability**. It is the set of weights that makes prices consistent with each other. It is not what traders expect to happen. This article builds the difference from a two-state example, then shows what it means when you compare option-implied odds with prediction-market odds.

## Two kinds of probability

**Real-world probability** (also called *physical* or *subjective* probability, written *P*) is how likely an outcome actually is, or how likely people believe it is. It is the number a forecaster tries to get right.

**Risk-neutral probability** (written *Q*) is a set of weights defined by prices. Take the price of a claim, grow it at the risk-free rate, and you get its payoff averaged with these weights. You do not need to know what anyone believes or how much they dislike risk to find them. You only need prices and the rule that there is no free money.

The European Securities and Markets Authority put the difference plainly in a 2015 working paper. The probabilities used to price derivatives "do not represent 'real' probabilities of future events", and the risk-neutrality assumption "is acceptable for pricing, but not to forecast the future value of an asset" ([Giordano and Siciliano, ESMA Working Paper No. 1, 2015](https://www.esma.europa.eu/sites/default/files/library/2015/11/esma-wp_3_structured_products_0113.pdf)).

## A two-state world

Here is the smallest example that shows the idea. All numbers are **Hypothetical**.

- A stock index trades at **$100** today.
- In one year it will be at either **$130** ("up") or **$80** ("down"). Nothing else can happen.
- You can borrow or lend for one year at **5%**, so $1 today grows to $1.05.
- Most investors think "up" has a **70%** chance. That is the real-world probability, *p*. It never appears in the pricing below.

Now price a **digital option** that pays $1 if the index ends up and $0 if it ends down. That is the same payoff as a YES share on "Will the index finish the year above $100?"

### Step 1: copy the option with things you can already price

You can build the same payoff from the index and a loan.

- Buy **0.02** of the index. It is worth $2.60 if up and $1.60 if down.
- Borrow **$1.524** today. You owe $1.60 in a year in both states.

The combined position pays $2.60 − $1.60 = $1.00 if up and $1.60 − $1.60 = $0.00 if down. That is exactly the digital option. Building it costs 0.02 × $100 − $1.524 = **$0.476**.

So the digital must cost $0.476. If someone would pay $0.60 for it, you could sell it to them, build your own for $0.476, and keep **$0.124** with no risk. Nobody forecast anything to get this price. It follows from the index price, the two possible outcomes and the interest rate.

### Step 2: read the weights off the prices

Every no-arbitrage price in this world can be written the same way. Average the payoff with a weight *q* on "up" and 1 − *q* on "down", then discount at 5%. For the index itself:

$100 = [*q* × $130 + (1 − *q*) × $80] ÷ 1.05

Solving gives *q* = (1.05 × 100 − 80) ÷ (130 − 80) = **0.50**. The digital checks out the same way: 0.50 × $1 ÷ 1.05 = $0.476.

So the **risk-neutral probability of "up" is 50%**. The real-world probability we assumed is **70%**. They are 20 points apart, and nothing is mispriced.

![Bar chart: the "up" state has a 70% real-world probability and a 50% risk-neutral probability; the "down" state has 30% and 50%.](figure-1-real-world-vs-risk-neutral.svg)

*Figure 1. Hypothetical two-state example. Real-world probability (what investors expect) against risk-neutral weight (what prices imply).*

### Step 3: the price cannot tell you *p*

The 50% does not depend on the 70%. Keep the index at $100 and change what investors believe:

| Real-world chance of "up" | Expected index return | Risk premium over 5% cash | Risk-neutral chance of "up" | Digital price |
| --- | --- | --- | --- | --- |
| 60% | 10% | 5 pts | 50% | $0.476 |
| 70% | 15% | 10 pts | 50% | $0.476 |
| 80% | 20% | 15 pts | 50% | $0.476 |

Each row is a world where investors believe something different and demand a different reward for holding the index. Every row produces the same option prices. Looking at option prices alone, you cannot tell which row you are in. This is what ESMA's paper means when it notes that the two-state pricing formula "does not depend on the subjective (real-world) probability p".

## Where the gap comes from: risk premia and discounting

Two things pull an option-implied number away from a forecast.

**Discounting.** The digital costs $0.476, not $0.50, because you pay today and collect in a year. If you read a price as a probability without growing it at the risk-free rate first, you are off by the interest. Here that is 2.4 points. Over short horizons or at low rates it is small, but it never helps.

**Risk premia.** This is the bigger effect. Investors will only hold the index if it is expected to beat cash. In this example it is expected to return 15% against 5% for cash. The index can only offer that premium if its price is below what the real-world odds alone would justify, and risk-neutral weights fold that discount into the probabilities. In practice that means more weight on the outcome people fear and less on the one they hope for.

You can see it in the expected returns of the two digitals, using the real-world 70/30 odds:

- The **"up" digital** costs $0.476 and pays $1 with a 70% chance. Its expected return is about **+47%**. It pays in the good state, when an extra dollar is worth less to most investors, so it has to offer a high return.
- The **"down" digital** also costs $0.476 and pays $1 with a 30% chance. Its expected return is about **−37%**. It is insurance. People pay up for a dollar that arrives when everything else is falling.

Another way to say the same thing: a dollar in the "down" state costs $0.476 for a 30% chance, about **1.587** per unit of probability. A dollar in the "up" state costs $0.476 for a 70% chance, about **0.680** per unit. Bad-state dollars are more expensive. Risk-neutral probabilities are the state prices ($0.476 each) rescaled to add to one, which gives **50%** for each state. Equivalently, multiply each real-world probability by its per-unit price and by 1.05: 0.70 × 0.680 × 1.05 ≈ 0.50 for up and 0.30 × 1.587 × 1.05 ≈ 0.50 for down.

The evidence agrees with the theory. Robert Bliss and Nikolaos Panigirtzoglou adjusted option-implied distributions for FTSE 100 and S&P 500 options with a utility function. In their working-paper abstract they report that "risk-neutral PDFs differ from market expectations due to risk premia", and that the adjusted distributions "accurately forecast the distribution of realizations, while risk-neutral PDFs do not" ([SSRN working paper](https://doi.org/10.2139/ssrn.301334); published as ["Option-Implied Risk Aversion Estimates", *Journal of Finance*, 2004](https://doi.org/10.1111/j.1540-6261.2004.00637.x)).

Converting risk-neutral odds back to real-world odds is possible, but only with a model of how much investors dislike risk. That model is an assumption you add. The option prices do not supply it.

## From a two-state toy to a real option chain

Real markets have many possible prices at expiry, not two. The same logic still works, using many strikes.

In 1978 Douglas Breeden and Robert Litzenberger showed how to read the prices of state-contingent claims from option prices (["Prices of State-Contingent Claims Implicit in Option Prices"](https://doi.org/10.1086/296025), *Journal of Business*). The practical version for a single question goes like this. A tight call spread approximates a digital option, so the price of "finish above K" is roughly the drop in call price per dollar of strike around K.

A **Hypothetical** chain, with one year to expiry and 5% rates:

- The 98-strike call costs **$12.40**. The 102-strike call costs **$10.50**.
- Buying the 98 call and selling the 102 call costs $1.90 and pays up to $4. Per $1 of payoff that is $1.90 ÷ 4 = **$0.475**, close to a digital on "finish above $100".
- Growing that at 5% gives 0.475 × 1.05 ≈ **49.9%**.

That 49.9% is a **risk-neutral** probability. It has the same meaning as the 50% in the two-state example: a price, adjusted for interest, not a forecast. Central bank researchers were already doing this extraction in the 1990s. A 1997 Bank of England staff working paper by Bhupinder Bahra develops "various techniques for estimating the market's ex ante risk-neutral probability density function" from option prices and uses them to gauge market sentiment ([Bank of England Staff Working Paper No. 66](https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices)). Note the words *risk-neutral* in the title.

Real chains add problems the toy hides. Bid-ask spreads are wide away from the money. Strikes are spaced unevenly. The result depends on how you smooth between strikes. Treat a single option-implied number as an estimate with a band around it, not a precise reading.

## Why this matters when you compare with prediction markets

A prediction-market YES share is also a digital option: pay a price now, get $1 if the event happens. So it is natural to set it next to the option-implied number and call the difference a signal.

Run the comparison in the **Hypothetical** world above. Suppose a prediction market lists "Index finishes the year above $100" at **66¢**.

| Number | Value | What it is |
| --- | --- | --- |
| Option-implied, read naively (no interest adjustment) | 47.6% | Discounted risk-neutral price |
| Option-implied, adjusted for interest | 50.0% | Risk-neutral probability |
| Prediction-market price | 66% | A price, with its own fees, liquidity and risk premia |
| Real-world probability (assumed) | 70% | What investors in this example actually expect |

Against the naive option reading, the prediction market looks 18.4 points "too high". Against the interest-adjusted number it is 16 points apart. Against the real-world probability, which no market prints, it is 4 points *below*. The gap people would call a signal is mostly the risk premium in the option price. It is not a mistake in either market.

Before you treat a gap between asset-implied and prediction-market odds as information, check four things:

1. **Same measure?** Option-implied numbers are risk-neutral. A prediction-market price is closer to a belief, but it is still a price. If the event is tied to how well the economy does, buyers may pay extra for contracts that pay off in bad times, just as they do in options.
2. **Interest adjusted?** Undo the discounting on the option side. Check whether the prediction-market stake earns anything while it waits.
3. **Same question?** An option settles on a price at a moment. A prediction market may resolve on an announcement, a level touched at any time, or a rule with edge cases. A mismatch here is not a probability gap at all.
4. **Is the gap bigger than the noise?** Extraction error, bid-ask spreads and thin prediction-market books can each be several points on their own.

A related line of research asks when prediction-market prices can be read as probabilities at all (for example, Wolfers and Zitzewitz, ["Interpreting Prediction Market Prices as Probabilities"](https://doi.org/10.3386/w12200), NBER Working Paper 12200, 2006). The short version for this article: neither number is a pure forecast, and they are not wrong in the same way.

## How Consensusarb labels "implied probability"

Consensusarb's demo compares prediction-market odds with "the probability the asset moves imply" and lists events where the two differ by at least 15 percentage points. Its [methodology page](https://consensusarb.com/settings) says those probabilities "come from a simplified model applied to sample data", and that its trade ideas are model outputs, not recommendations.

That simplified model does not extract a risk-neutral probability from option prices. It starts at 50% and shifts by a weighted average of the related assets' recent price changes. So the demo's "implied" number is neither of the two probabilities in this article. It is a placeholder for the kind of comparison an asset-implied estimate would allow. In the hypothetical table above, a 16-point gap would clear the demo's 15-point bar even though most of it is risk premium. That is the trap this article is about.

**Reader action:** Read [how the demo labels implied probability](https://consensusarb.com/settings) before you look at any scanner result. Whenever a page puts an "implied" probability next to market odds, ask whether it is risk-neutral, real-world, or a heuristic, and whether it was adjusted for interest. Carry that question into how you read any gap.

## Key takeaways

- A **risk-neutral probability** is a pricing weight. It comes from prices and the rule of no arbitrage. It does not tell you what anyone expects.
- A **real-world probability** is what is actually likely or believed. Option prices alone cannot reveal it, because the same prices fit many beliefs paired with different risk premia.
- Risk-neutral weights lean toward outcomes investors fear. In the hypothetical example, "up" is 70% likely but only 50% risk-neutral.
- Comparing option-implied odds with prediction-market odds mixes two kinds of number. Adjust for interest, match the contract terms, and allow for risk premia before calling a gap a signal.

## Sources

- Luca Giordano and Giovanni Siciliano, "Real-world and risk-neutral probabilities in the regulation on the transparency of structured products", ESMA Working Paper No. 1, 2015. https://www.esma.europa.eu/sites/default/files/library/2015/11/esma-wp_3_structured_products_0113.pdf
- Bhupinder Bahra, "Implied risk-neutral probability density functions from option prices: theory and application", Bank of England Staff Working Paper No. 66, August 1997. https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices
- Douglas T. Breeden and Robert H. Litzenberger, "Prices of State-Contingent Claims Implicit in Option Prices", *Journal of Business* 51(4), 1978. https://doi.org/10.1086/296025
- Robert R. Bliss and Nikolaos Panigirtzoglou, "Option-Implied Risk Aversion Estimates", *Journal of Finance* 59(1), 2004. https://doi.org/10.1111/j.1540-6261.2004.00637.x. Working-paper version: https://doi.org/10.2139/ssrn.301334
- Justin Wolfers and Eric Zitzewitz, "Interpreting Prediction Market Prices as Probabilities", NBER Working Paper 12200, 2006. https://doi.org/10.3386/w12200
- Consensusarb methodology page (sample data). https://consensusarb.com/settings
