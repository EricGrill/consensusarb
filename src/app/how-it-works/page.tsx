import type { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Card, CardContent } from '@/components/ui/card'

const title = 'How Consensusarb compares prediction-market odds with asset-implied probability'
const description =
  'The Consensusarb methodology: its asset-implied probability formula, 15-point signal threshold, confidence score, worked example, limitations, and research sources.'
const datePublished = '2026-12-04'
const sourceUrl = 'https://github.com/EricGrill/consensusarb'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/how-it-works' },
  openGraph: {
    title,
    description,
    url: '/how-it-works',
    type: 'article',
    publishedTime: datePublished
  }
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  datePublished,
  dateModified: datePublished,
  author: { '@type': 'Organization', name: 'Consensusarb' },
  publisher: { '@type': 'Organization', name: 'Consensusarb' },
  mainEntityOfPage: 'https://consensusarb.com/how-it-works'
}

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <Header
        title={title}
        subtitle="The formula, signal rules, assumptions, and limits behind the public preview"
      />
      <article className="mx-auto max-w-4xl px-4 py-8 text-sm leading-7 md:px-8">
        <Card hover={false}>
          <CardContent className="space-y-8 py-6 md:p-8">
            <section aria-labelledby="what-it-compares" className="space-y-3">
              <h2 id="what-it-compares" className="text-xl font-semibold">
                What the site compares
              </h2>
              <p>
                Consensusarb looks for disagreements between two ways of pricing an event.
                The first is a prediction-market price. A YES contract trading at 70 cents
                can be read as an implied probability of 70 percent, before accounting for
                fees and the bid-ask spread. The second is an estimate derived from price
                moves in assets that tend to respond to the same event, such as a bond ETF
                when interest-rate expectations change.
              </p>
              <p>
                The engine matches an event title to a mapping, retrieves the mapped asset
                quotes, converts their daily moves into a probability proxy, and subtracts
                that proxy from the prediction-market probability. A large gap becomes a
                signal for review. It does not mean that a risk-free arbitrage exists, and
                it does not establish which market is wrong.
              </p>
              <p>
                This distinction matters: the current model uses ordinary asset price
                changes, not an options chain. Its asset-implied probability is a simple
                experimental proxy, not a risk-neutral probability recovered from option
                prices. The public preview also uses simulated sample values rather than
                live prediction-market or asset feeds.
              </p>
            </section>

            <section aria-labelledby="formula" className="space-y-3">
              <h2 id="formula" className="text-xl font-semibold">
                The formula and the 15-point threshold
              </h2>
              <p>
                Each mapping assigns an asset a direction and a weight. A positive asset
                is expected to rise when the event becomes more likely. A negative asset
                is expected to fall. For asset <code>i</code>, the engine divides its
                percentage change by 100, multiplies it by +1 for a positive mapping or -1
                for a negative mapping, then multiplies by the mapping weight. It takes the
                weighted average across the available quotes:
              </p>
              <div className="overflow-x-auto rounded-lg bg-[var(--muted-light)] p-4 font-mono text-xs leading-6">
                <p>a = sum((changePercent / 100) x direction x weight) / sum(weight)</p>
                <p>P_asset = clamp(0.50 + 5a, 0, 1)</p>
                <p>delta = P_prediction - P_asset</p>
              </div>
              <p>
                Starting from a neutral 50 percent, each weighted 1 percent daily move adds
                5 percentage points to the proxy after direction is applied. The clamp keeps
                the result between 0 and 100 percent. These constants are modeling choices,
                not estimates fitted to historical data.
              </p>
              <p>
                A signal appears only when <code>abs(delta) &gt;= 0.15</code>. That is a
                gap of at least 15 percentage points, in either direction. A positive delta
                means the prediction market prices the event above the asset proxy. A
                negative delta means it prices the event below the proxy. The threshold is
                a screening rule, not evidence that 15 points represents expected profit.
              </p>
            </section>

            <section aria-labelledby="worked-example" className="space-y-3">
              <h2 id="worked-example" className="text-xl font-semibold">
                Worked example: Fed cut odds and a bond ETF
              </h2>
              <p>
                <strong>Illustrative only:</strong> the following numbers are invented to
                demonstrate the arithmetic. They are not a dated market observation.
              </p>
              <p>
                Suppose a prediction market prices a Fed rate cut at 70 percent. The Fed-cut
                mapping treats the long-duration bond ETF TLT as a positive asset because
                falling rates can raise existing bond prices. Suppose TLT is up 1.00 percent
                and, to isolate the calculation, it is the only available mapped quote.
              </p>
              <ol className="list-decimal space-y-2 pl-5">
                <li>Convert the move to decimal form: 1.00 / 100 = 0.01.</li>
                <li>Apply the positive direction: 0.01 x +1 = 0.01.</li>
                <li>
                  Calculate the proxy: P_asset = 0.50 + 5 x 0.01 = 0.55, or 55 percent.
                </li>
                <li>Calculate the gap: delta = 0.70 - 0.55 = 0.15.</li>
              </ol>
              <p>
                The absolute gap is exactly 15 points, so this example passes the signal
                threshold. The output says that the prediction-market price is higher than
                this simplified asset proxy. It does not say to buy either instrument, and
                it does not calculate a hedge ratio or a guaranteed payoff.
              </p>
            </section>

            <section aria-labelledby="confidence" className="space-y-3">
              <h2 id="confidence" className="text-xl font-semibold">
                How confidence is scored
              </h2>
              <p>
                Confidence is a data-quality heuristic. Every signal starts at 50 percent.
                Event volume above 1 million adds 15 points, and volume above 5 million adds
                another 10 points. Three or more returned asset quotes add 10 points. An
                event updated within the last hour adds 10 points. The score is capped at
                95 percent.
              </p>
              <p>
                This score reflects activity, coverage, and freshness. It is not the
                probability that a signal will make money, and it has not been calibrated
                against realized returns. The expected-value field is likewise a simplified
                ranking calculation, not a forecast of profit and loss.
              </p>
            </section>

            <section aria-labelledby="limits" className="space-y-3">
              <h2 id="limits" className="text-xl font-semibold">
                Limits and risks
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Basis risk:</strong> an asset and an event contract can respond
                  to different information. TLT also reflects inflation, growth, supply,
                  duration, and positioning. A Fed decision may not move it in the assumed
                  direction, so the two prices may not form a useful hedge.
                </li>
                <li>
                  <strong>Model risk:</strong> daily changes are not option-implied
                  probabilities. Fixed directions, weights, the 50 percent base, and the
                  multiplier ignore volatility, time to expiry, historical correlation, and
                  the shape of the payoff. Sample data adds another layer of unreality.
                </li>
                <li>
                  <strong>Costs and execution:</strong> exchange fees, bid-ask spreads,
                  slippage, market depth, financing, and collateral on separate venues can
                  erase a displayed gap. One leg may fill while the other moves. The scanner
                  does not test executable prices or size a trade.
                </li>
                <li>
                  <strong>Contract wording and resolution:</strong> similar headlines can
                  conceal different deadlines, settlement sources, price thresholds,
                  cancellation rules, and dispute processes. Even an exactly matched event
                  and an asset hedge can resolve differently than the model assumes.
                </li>
              </ul>
            </section>

            <section aria-labelledby="sources" className="space-y-3">
              <h2 id="sources" className="text-xl font-semibold">
                Research and further reading
              </h2>
              <p>
                These public sources explain options-based comparisons, cross-venue pricing,
                and the practical difficulties that Consensusarb does not attempt to solve:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <a className="font-medium text-[var(--primary)] underline" href="https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/">
                    Moontower: Prediction Market Arbitrage Using Option Chains to Find Mispriced Bets
                  </a>
                </li>
                <li>
                  <a className="font-medium text-[var(--primary)] underline" href="https://www.alphanume-research.com/p/arbitraging-options-against-prediction">
                    Alphanume Research: Arbitraging Options Against Prediction Markets Is Harder Than You Think
                  </a>
                </li>
                <li>
                  <a className="font-medium text-[var(--primary)] underline" href="https://www.oddsshopper.com/articles/prediction-markets/prediction-market-arbitrage">
                    OddsShopper: Prediction Market Arbitrage, How It Works
                  </a>
                </li>
                <li>
                  <a className="font-medium text-[var(--primary)] underline" href="https://arxiv.org/abs/2606.19517">
                    arXiv: Do Prediction Markets Match Option Prices? Bitcoin Threshold Evidence
                  </a>
                </li>
              </ul>
              <p>
                The implementation, including the seed mappings and signal engine, is
                available in the{' '}
                <a className="font-medium text-[var(--primary)] underline" href={sourceUrl}>
                  public Consensusarb GitHub repository
                </a>
                .
              </p>
            </section>

            <section aria-labelledby="not-advice" className="rounded-lg border border-[var(--warning)] bg-[var(--warning-light)] p-4">
              <h2 id="not-advice" className="text-xl font-semibold">
                Not investment advice
              </h2>
              <p className="mt-3">
                Consensusarb is an open-source experiment. The public site is read-only,
                collects no accounts, and has no brokerage or exchange connection. Signals
                are model outputs from simulated data, not recommendations or offers to
                trade. Do not use them to make financial decisions.
              </p>
            </section>
          </CardContent>
        </Card>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  )
}
