#!/usr/bin/env node
// Recomputes every figure in the CHA-7000 draft's hypothetical call-spread example,
// checks that the draft prints the same rounded figures, carries the required labels,
// links and brief sections, and is not imported by the app.
// Run: node scripts/check-cha-7000-draft.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7000/prediction-market-vs-options-implied-probability.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const pct = (x) => `${(x * 100).toFixed(1)}%`

// ---- Hypothetical inputs (must match the article) ----
const LOW = { bid: 147.4, mid: 148.2, ask: 149.0 } // 6,975 call
const HIGH = { bid: 123.3, mid: 124.1, ask: 124.9 } // 7,025 call
const WIDTH = 50, RATE = 0.04, DAYS = 100
const PM = { bid: 0.40, mid: 0.42, ask: 0.44 }

// Dates: 19 March 2027 is a Friday, the third Friday of March, 100 days after 9 Dec 2026.
const expiry = new Date(Date.UTC(2027, 2, 19))
check(expiry.getUTCDay() === 5, '19 March 2027 is not a Friday')
check(Math.ceil(19 / 7) === 3, '19 March 2027 is not the third Friday')
check((expiry - Date.UTC(2026, 11, 9)) / 86400000 === DAYS, 'pricing date is not 100 days before expiry')

const df = Math.exp(-RATE * DAYS / 365)
const prob = (spread) => spread / WIDTH / df
const buy = LOW.ask - HIGH.bid, mid = LOW.mid - HIGH.mid, sell = LOW.bid - HIGH.ask
const pMid = prob(mid), pBuy = prob(buy), pSell = prob(sell)
const midDelta = (pMid - PM.mid) * 100
const tradeDelta = (pSell - PM.ask) * 100

const expected = [
  ['discount factor', `**${df.toFixed(4)}**`],
  ['mid spread', `148.20 − 124.10 = **${mid.toFixed(2)}** points`],
  ['mid ÷ width', `24.10 ÷ 50 = **${(mid / WIDTH).toFixed(3)}**`],
  ['mid probability', `0.482 ÷ 0.9891 = **${pMid.toFixed(4)}**, or about **${pct(pMid)}**`],
  ['buy row', `| Buy the spread | 149.00 − 123.30 = ${buy.toFixed(2)} | ${(buy / WIDTH).toFixed(3)} | ${pBuy.toFixed(4)} | **${pct(pBuy)}** |`],
  ['mid row', `| Mid | 148.20 − 124.10 = ${mid.toFixed(2)} | ${(mid / WIDTH).toFixed(3)} | ${pMid.toFixed(4)} | **${pct(pMid)}** |`],
  ['sell row', `| Sell the spread | 147.40 − 124.90 = ${sell.toFixed(2)} | ${(sell / WIDTH).toFixed(3)} | ${pSell.toFixed(4)} | **${pct(pSell)}** |`],
  ['range', `between **${pct(pSell)} and ${pct(pBuy)}**, with a midpoint of ${pct(pMid)}`],
  ['comparison row', `| Options, 6,975/7,025 call spread (hypothetical) | ${pct(pSell)} | ${pct(pMid)} | ${pct(pBuy)} |`],
  ['pm row', `| Prediction market YES (hypothetical) | ${pct(PM.bid)} | ${pct(PM.mid)} | ${pct(PM.ask)} |`],
  ['midpoint delta', `${pct(pMid)} − ${pct(PM.mid)} = **${midDelta.toFixed(1)} percentage points**`],
  ['tradeable delta', `${pct(pSell)} − ${pct(PM.ask)} = **${tradeDelta.toFixed(1)} percentage points**`],
  ['shrink', `from ${midDelta.toFixed(1)} points to ${tradeDelta.toFixed(1)} points`],
]
for (const [name, s] of expected) check(text.includes(s), `${name}: expected the draft to contain "${s}"`)

// ---- Required labels, links and brief coverage ----
const required = [
  'draft: true',
  'primary_keyword: prediction market options implied probability',
  '**hypothetical**',
  '**simulated sample data**',
  '**not investment advice**',
  // internal link + reader action
  'https://consensusarb.com/settings',
  'https://consensusarb.com/scanner',
  'inspect a simulated comparison',
  // sources
  'https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/',
  'https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices',
  'https://econpapers.repec.org/article/ucpjnlbus/v_3a51_3ay_3a1978_3ai_3a4_3ap_3a621-51.htm',
  'https://cdn.cboe.com/resources/spx/Settlement_of_Standard_AM_Settled_SP_500_Index_Options.pdf',
  'https://www.cboe.com/tradable_products/sp_500/spx_options/',
  'https://help.polymarket.com/en/articles/13364488-how-are-prices-calculated',
  // brief points
  'Prediction-market probability',
  'risk-neutral',
  'Observation date',
  'Settlement source',
  'Threshold',
  'call spread',
  'What this approximation assumes',
  'Midpoint delta',
  'Model risk',
  'Liquidity',
  'Basis risk',
  'research signal, not arbitrage',
]
for (const s of required) check(text.includes(s), `missing required text: "${s}"`)
check(!/guarantee/i.test(text), 'draft must not use the word "guarantee"')

// ---- Not served: nothing under src/ may reference the draft ----
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(t|j)sx?$|\.mdx?$/.test(name) && /cha-7000|content\/drafts/.test(readFileSync(p, 'utf8'))) {
      failures.push(`${p} references the draft; it must stay unpublished`)
    }
  }
}
walk('src')

if (failures.length) {
  console.error(`CHA-7000 draft check: ${failures.length} failure(s)`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(`CHA-7000 draft check: passed (${expected.length} figures, ${required.length} required strings, not served)`)
