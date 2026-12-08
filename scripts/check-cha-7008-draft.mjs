#!/usr/bin/env node
// Recomputes every figure in the CHA-7008 draft's hypothetical worked example and
// Brier-score example, checks that the draft prints the same rounded figures, carries
// the required labels, links and brief sections, and is not imported by the app.
// Run: node scripts/check-cha-7008-draft.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7008/prediction-market-arbitrage-backtest.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const usd = (x) => `${x < 0 ? '−' : ''}$${Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const r2 = (x) => Math.round(x * 100 + (x >= 0 ? 1e-9 : -1e-9)) / 100

// ---- Hypothetical inputs (must match the article) ----
const PAIRS = 500
const NAIVE_SIGNALS = 40, NAIVE_EDGE = 0.045
const STALE = 12, FRESH_EDGE = 0.04
const CLOSED = 7, AVG_FILLED = 380, EXEC_EDGE = 0.026
const FEE_RATE = 0.01, LEG_A = 0.42, LEG_B = 0.55, FEE_PER_PAIR_ROUNDED = 0.0049
const UNWIND_LOSS = 46.2
const DAYS = 45, HURDLE = 0.04

const naive = NAIVE_SIGNALS * PAIRS * NAIVE_EDGE
const fresh = NAIVE_SIGNALS - STALE
const step1 = fresh * PAIRS * FRESH_EDGE
const filledSignals = fresh - CLOSED
const pairs = filledSignals * AVG_FILLED
const step2 = pairs * EXEC_EDGE
const feePerPair = FEE_RATE * LEG_A * (1 - LEG_A) + FEE_RATE * LEG_B * (1 - LEG_B)
check(Math.abs(feePerPair - FEE_PER_PAIR_ROUNDED) < 0.00005, `fee per pair ${feePerPair} does not round to ${FEE_PER_PAIR_ROUNDED}`)
const fees = pairs * FEE_PER_PAIR_ROUNDED
const step3 = step2 - fees
const step4 = step3 - UNWIND_LOSS
const mismatch = AVG_FILLED * 1 // payouts counted for the mismatched pairs
const step5 = step4 - mismatch
const capital = pairs * (1 - EXEC_EDGE)
const charge = capital * HURDLE * DAYS / 365
const step6 = step5 - charge
const fillRatio = pairs / (fresh * PAIRS)
const cut = (naive - step4) / naive

const brier = ((0.7 - 1) ** 2 + (0.2 - 0) ** 2 + (0.6 - 0) ** 2) / 3

const expected = [
  ['naive P&L', `**${usd(naive)}**`],
  ['step 1 P&L', `**${usd(step1)}**`],
  ['step 2 P&L', `**${usd(step2)}**`],
  ['step 3 P&L', `**${usd(r2(step3))}**`],
  ['step 4 P&L', `**${usd(r2(step4))}**`],
  ['step 5 P&L', `**${usd(r2(step5))}**`],
  ['step 6 P&L', `**${usd(r2(step6))}**`],
  ['fills table', `| 21 | 7,980 |`],
  ['signals after stale filter', `| 28 | 14,000 |`],
  ['naive pairs', `| 40 | 20,000 |`],
  ['step 0 arithmetic', `40 signals × 500 pairs × an average displayed edge of 4.5¢`],
  ['step 1 arithmetic', `28 × 500 × $0.04`],
  ['step 2 arithmetic', `7,980 × $0.026`],
  ['fill ratio', `7,980 ÷ 14,000 = **${Math.round(fillRatio * 100)}%**`],
  ['fees', `7,980 × $0.0049 = ${usd(r2(fees))}`],
  ['unwind loss', `${usd(UNWIND_LOSS)} in total`],
  ['mismatch', `the correction is ${usd(-mismatch)}`],
  ['mismatch payouts', `counted ${usd(mismatch).replace('.00', '')} of payouts`],
  ['capital', `7,980 × (1 − 0.026) = ${usd(r2(capital))}`],
  ['capital charge', `${usd(r2(capital))} × 0.04 × 45 ÷ 365 = ${usd(r2(charge))}`],
  ['execution cut', `cut the naive result by ${Math.round(cut * 100)}%`],
  ['brier', `(0.09 + 0.04 + 0.36) ÷ 3 = **${brier.toFixed(3)}**`],
]
let figures = 0
for (const [name, s] of expected) {
  figures++
  check(text.includes(s), `${name}: expected the draft to contain "${s}"`)
}

// ---- Required labels, links and brief coverage ----
const required = [
  'draft: true',
  'primary_keyword: prediction market arbitrage backtest',
  '**hypothetical**',
  '**simulated sample data**',
  '**not investment advice**',
  'https://consensusarb.com/portfolio',
  'https://github.com/EricGrill/consensusarb',
  'https://arxiv.org/abs/2508.03474',
  'https://www.assymetrix.com/learn/prediction-market-backtesting-a-quant-framework',
  'https://docs.polymarket.com/polymarket-learn/trading/fees',
  'https://help.kalshi.com/trading/fees',
  // brief points
  'point-in-time',
  'deterministic replay',
  'Queue position',
  'Partial fills',
  'Latency',
  'Fees, per venue',
  'Settlement delay',
  'Delisted markets',
  'Conservative unwinds',
  'Net P&L',
  'drawdown',
  'Fill ratio',
  'Brier score',
  'run manifest',
  'out-of-sample',
  // angle: binary-contract failure modes
  'Resolution leakage',
  'Stale cross-venue timestamps',
  'Incomplete order books',
  'Delisted and disputed markets',
  'Capital lock-up',
]
for (const s of required) check(text.includes(s), `missing required text: "${s}"`)
check(!/guarantee/i.test(text), 'draft must not use the word "guarantee"')

// ---- Not served: nothing under src/ may reference the draft ----
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(t|j)sx?$|\.mdx?$/.test(name) && /cha-7008|content\/drafts/.test(readFileSync(p, 'utf8'))) {
      failures.push(`${p} references the draft; it must stay unpublished`)
    }
  }
}
walk('src')

if (failures.length) {
  console.error(`CHA-7008 draft check: ${failures.length} failure(s)`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(`CHA-7008 draft check: passed (${figures} figures, ${required.length} required strings, not served)`)
