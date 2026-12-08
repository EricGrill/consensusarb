#!/usr/bin/env node
// Recomputes every number in the CHA-6999 draft's hypothetical worked example and
// checks that the draft prints the same rounded figures, carries the required
// labels and links, and is not imported by the app. Run: node scripts/check-cha-6999-draft.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-6999/prediction-market-arbitrage-fees-net-edge-checklist.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }

// ---- Hypothetical inputs (must match the article) ----
const SIZE = 200 // target matched pairs
const FEE_RATE = 0.01 // taker rate in the shape C * rate * p * (1 - p)
const FUNDING = 0.6 // hypothetical on/off-ramp and transfer cost, dollars
const DAYS = 60 // days until resolution
const HURDLE = 0.04 // annual return the capital could earn elsewhere
const yesAsks = [[0.41, 60], [0.42, 90], [0.44, 150]]
const noAsks = [[0.55, 50], [0.56, 100], [0.58, 200]]
const noAsksAfterMove = [[0.56, 100], [0.58, 200]] // the 0.55 level is gone
const noAsksThin = [[0.55, 50], [0.56, 70]] // only 120 NO available at or below your 0.56 limit
const yesBids = [[0.4, 50], [0.39, 100]]

const r2 = (x) => Math.round(x * 100 + 1e-9) / 100
const fee = (p, c) => c * FEE_RATE * p * (1 - p)
function walk(levels, qty) {
  let left = qty, cost = 0, fees = 0, filled = 0
  for (const [p, size] of levels) {
    const take = Math.min(left, size)
    cost += take * p; fees += fee(p, take); filled += take; left -= take
    if (!left) break
  }
  return { cost, fees, filled }
}
const capitalCharge = (capital) => capital * HURDLE * DAYS / 365

// Step 1: displayed edge
const bundle = yesAsks[0][0] + noAsks[0][0]
const displayed = (1 - bundle) * SIZE
// Step 2: size-aware fill
const yes = walk(yesAsks, SIZE), no = walk(noAsks, SIZE)
const fillCost = yes.cost + no.cost
const afterDepth = SIZE - fillCost
const fees = yes.fees + no.fees
const afterFees = afterDepth - fees
const afterFunding = afterFees - FUNDING
const capital = fillCost + fees
const charge = capitalCharge(capital)
const modeled = afterFunding - charge

// Scenario A: second leg moves after YES fills
const noMoved = walk(noAsksAfterMove, SIZE)
const capA = yes.cost + yes.fees + noMoved.cost + noMoved.fees
const scenA = SIZE - yes.cost - noMoved.cost - yes.fees - noMoved.fees - FUNDING - capitalCharge(capA)

// Scenario B: partial fill on NO, unwind the extra YES at the bid
const noThin = walk(noAsksThin, 120)
const extra = SIZE - noThin.filled
const unwind = walk(yesBids, extra) // cost here = sale proceeds
const capB = yes.cost + yes.fees + noThin.cost + noThin.fees - unwind.cost + unwind.fees
const scenB = noThin.filled - yes.cost - noThin.cost + unwind.cost - yes.fees - noThin.fees - unwind.fees - FUNDING - capitalCharge(capB)
// Scenario B': keep the extra 80 YES instead of unwinding (directional exposure)
const avgYes = yes.cost / SIZE
const capKeep = yes.cost + yes.fees + noThin.cost + noThin.fees
const keepBase = noThin.filled - yes.cost - noThin.cost - yes.fees - noThin.fees - FUNDING - capitalCharge(capKeep)
const keepIfYes = keepBase + extra
const keepIfNo = keepBase

const expected = {
  'gross bundle': bundle.toFixed(2),
  'displayed edge': `$${displayed.toFixed(2)}`,
  'YES fill cost': `$${yes.cost.toFixed(2)}`,
  'NO fill cost': `$${no.cost.toFixed(2)}`,
  'avg YES': avgYes.toFixed(3),
  'avg NO': (no.cost / SIZE).toFixed(4),
  'total fill cost': `$${fillCost.toFixed(2)}`,
  'edge after depth': `$${afterDepth.toFixed(2)}`,
  'fees': `$${r2(fees).toFixed(2)}`,
  'edge after fees': `$${r2(afterFees).toFixed(2)}`,
  'edge after funding': `$${r2(afterFunding).toFixed(2)}`,
  'capital locked': `$${r2(capital).toFixed(2)}`,
  'capital charge': `$${r2(charge).toFixed(2)}`,
  'modeled edge': `$${r2(modeled).toFixed(2)}`,
  'scenario A': `$${Math.abs(r2(scenA)).toFixed(2)}`,
  'NO cost after move': `$${noMoved.cost.toFixed(2)}`,
  'scenario B': `$${Math.abs(r2(scenB)).toFixed(2)}`,
  'NO partial cost': `$${noThin.cost.toFixed(2)}`,
  'unwind proceeds': `$${unwind.cost.toFixed(2)}`,
  'keep if YES': `$${r2(keepIfYes).toFixed(2)}`,
  'keep if NO': `$${Math.abs(r2(keepIfNo)).toFixed(2)}`,
}

if (process.argv.includes('--print')) {
  console.log({ scenA, scenB, keepIfYes, keepIfNo, modeled, charge, capital, fees, yesFees: yes.fees, noFees: no.fees, unwindFees: unwind.fees })
  console.table(expected)
}

for (const [label, value] of Object.entries(expected)) {
  check(text.includes(value), `draft is missing ${label} = ${value}`)
}
check(scenA < 0 && scenB < 0 && modeled > 0, 'example no longer shows a thin positive base case that turns negative')

// Required labels, links and reader action
for (const phrase of [
  'draft: true',
  'prediction market arbitrage fees',
  'hypothetical',
  'sample data',
  'not investment advice',
  'https://consensusarb.com/scanner',
  'https://consensusarb.com/settings',
  'https://docs.polymarket.com/polymarket-learn/trading/fees',
  'https://arxiv.org/abs/2508.03474',
  'https://www.hunch.trade/journal/prediction-market-arbitrage-fees-slippage-fill-risk',
  'screening signal',
  'executable arbitrage',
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
  console.error(`CHA-6999 draft check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log(`CHA-6999 draft check passed (${Object.keys(expected).length} figures, required text, not served).`)
