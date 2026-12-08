#!/usr/bin/env node
// Recomputes every figure in the CHA-7002 draft's hypothetical examples and checks
// that the draft prints the same values, carries the required labels, links and
// sources, and is not imported by the app. Run: node scripts/check-cha-7002-draft.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7002/prediction-market-resolution-risk-contract-wording-checklist.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const usd = (x) => `${x < 0 ? '−' : ''}$${Math.abs(x).toFixed(2)}`
const signed = (x) => (x > 0 ? '+' : '') + usd(x)

// ---- Side-by-side example (hypothetical) ----
const A_YES = 0.38
const B_YES = 0.52
const PAIRS = 100
const bNo = 1 - B_YES
const bundle = A_YES + bNo
const stake = bundle * PAIRS
const apparent = (1 - bundle) * PAIRS
// [A resolves YES?, B resolves YES?] -> pair pays (A YES leg) + (B NO leg)
const scenarios = [
  ['Stays below $100k throughout', false, false],
  ['Touches in December and finishes above', true, true],
  ['Touches in December, finishes below', false, true],
  ['First reaches $100k after 23:59 UTC on Dec 31, still above at 04:59 UTC on Jan 1', true, false],
]
const scenarioResults = scenarios.map(([name, a, b]) => {
  const pays = (a ? 1 : 0) + (b ? 0 : 1)
  return [name, a, b, pays, (pays - bundle) * PAIRS]
})

// ---- Dispute example (hypothetical) ----
const V1_YES = 0.45
const V2_NO = 0.52
const N = 1000
const RATE = 0.05
const DELAY_DAYS = 4
const cost = (V1_YES + V2_NO) * N
const edge = N - cost
const delayCost = cost * RATE * DELAY_DAYS / 365
const fiftyFifty = 0.5 * N // NO shares on Venue 2 at $0.50 each
const divergeNo = 0 + fiftyFifty - cost // Venue 1 NO, Venue 2 50-50
const divergeYes = N + fiftyFifty - cost // Venue 1 YES, Venue 2 50-50

const expected = {
  'B NO price': bNo.toFixed(2),
  'bundle': bundle.toFixed(2),
  'stake for 100 pairs': usd(stake),
  'apparent edge': usd(apparent),
  'dispute pair cost': `${(V1_YES + V2_NO).toFixed(2)} per pair`,
  'dispute stake': usd(cost),
  'dispute edge': usd(edge),
  'delay cost': usd(delayCost),
  '50-50 payout': usd(fiftyFifty),
  'diverge NO': usd(divergeNo),
  'diverge YES': signed(divergeYes),
  'collect total': `$${N.toLocaleString('en-US')}.00`,
}
// Each scenario row is rebuilt in full (resolutions, leg payouts, total, result) and
// must appear exactly once, so a wrong YES/NO cell or a duplicated row fails.
const yn = (x) => (x ? 'YES' : 'NO')
scenarioResults.forEach(([name, a, b, pays, result], i) => {
  const legA = a ? 1 : 0
  const legB = b ? 0 : 1
  const row = `| ${name} | ${yn(a)} | ${yn(b)} | ${legA} + ${legB} = $${pays.toFixed(2)} | **${signed(result)}** |`
  const count = text.split('\n').filter((line) => line.trim() === row).length
  check(count === 1, `scenario ${i + 1} row must appear exactly once (found ${count}): ${row}`)
  expected[`scenario ${i + 1} row`] = row
})
// The draft's table must not carry extra scenario rows the script doesn't know about
const tableStart = text.indexOf('| Hypothetical scenario |')
const tableRows = text.slice(tableStart).split('\n').slice(2).filter((l, i, all) => all.slice(0, i + 1).every((x) => x.startsWith('|')))
check(tableRows.length === scenarios.length, `scenario table has ${tableRows.length} rows, expected ${scenarios.length}`)
// The draft's point: a pair that looks like a locked gain loses the stake in one scenario
check(scenarioResults[2][4] === -stake && apparent > 0, 'side-by-side example no longer loses the whole stake in the fade scenario')
check(divergeNo < 0 && divergeYes > 0 && delayCost < 1, 'dispute example no longer shows small delay cost vs large divergence swing')
// Timezone claim: 11:59 p.m. EST on Dec 31 is 04:59 UTC on Jan 1
const et = new Date('2026-12-31T23:59:00-05:00')
check(et.getUTCDate() === 1 && et.getUTCHours() === 4 && et.getUTCMinutes() === 59, 'ET to UTC conversion is wrong')
check(text.includes('04:59 UTC on January 1'), 'draft is missing the ET to UTC conversion')

if (process.argv.includes('--print')) console.table(expected)

for (const [label, value] of Object.entries(expected)) {
  check(text.includes(value), `draft is missing ${label} = ${value}`)
}

// Required labels, links, sources and reader action
for (const phrase of [
  'draft: true',
  'prediction market resolution risk',
  'hypothetical',
  'sample data',
  'not investment advice',
  'https://consensusarb.com/events',
  'https://consensusarb.com/scanner',
  'https://docs.polymarket.com/polymarket-learn/markets/how-are-markets-resolved',
  'https://help.polymarket.com/en/articles/13364518-how-are-prediction-markets-resolved',
  'https://help.polymarket.com/en/articles/13364551-how-are-markets-disputed',
  'https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work',
  'https://help.kalshi.com/en/articles/13823823-rules-summary',
  'challenge period of 2 hours',
  'Unknown/50-50',
  'terminal',
  'touch',
  'printable contract-equivalence checklist',
]) check(text.toLowerCase().includes(phrase.toLowerCase()), `draft is missing required text: ${phrase}`)

// The draft must not be served: nothing under src/ may import content/drafts
function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : [p]
  })
}
for (const f of files('src')) {
  check(!readFileSync(f, 'utf8').includes('content/drafts'), `${f} imports a draft`)
}

if (failures.length) {
  console.error(`CHA-7002 draft check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log(`CHA-7002 draft check passed (${Object.keys(expected).length} figures, required text, not served).`)
