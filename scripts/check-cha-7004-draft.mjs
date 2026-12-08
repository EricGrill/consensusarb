#!/usr/bin/env node
// CHA-7004 draft check. Recomputes every figure in the hypothetical examples of
// "Risk-Neutral vs Real-World Probability", checks that the draft prints the same
// numbers, labels and links, regenerates the bar-chart SVG from the same inputs,
// and checks the app does not import the draft.
//   node scripts/check-cha-7004-draft.mjs          check (used by npm test)
//   node scripts/check-cha-7004-draft.mjs --write  rewrite the SVG figure
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'content/drafts/cha-7004'
const DRAFT = `${DIR}/risk-neutral-vs-real-world-probability.md`
const FIG1 = `${DIR}/figure-1-real-world-vs-risk-neutral.svg`
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const has = (s, why) => check(text.includes(s), `draft is missing "${s}" (${why})`)
const close = (a, b, tol, why) => check(Math.abs(a - b) <= tol, `${why}: computed ${a}, expected ${b}`)
const pct = (x, d = 0) => `${(x * 100).toFixed(d)}%`
const usd = (x) => `$${x.toFixed(3)}`

// ---- Two-state world (hypothetical) ----
const S0 = 100, UP = 130, DOWN = 80, R = 1.05, P = 0.7
const q = (R * S0 - DOWN) / (UP - DOWN)
close(q, 0.5, 1e-12, 'risk-neutral q')
has(`(1.05 × 100 − 80) ÷ (130 − 80) = **${q.toFixed(2)}**`, 'q derivation')
has(`**$${S0}**`, 'index price'); has(`**$${UP}**`, 'up price'); has(`**$${DOWN}**`, 'down price')
has(`**${pct(R - 1)}**`, 'rate'); has(`**${pct(P)}**`, 'real-world p')

// Replicating the digital: delta shares + borrowing
const delta = 1 / (UP - DOWN)
const borrow = (delta * DOWN) / R
const digital = delta * S0 - borrow
close(digital, q / R, 1e-12, 'replication cost equals q/R')
has(`Buy **${delta.toFixed(2)}** of the index`, 'delta')
has(`worth $${(delta * UP).toFixed(2)} if up and $${(delta * DOWN).toFixed(2)} if down`, 'delta payoffs')
has(`Borrow **${usd(borrow)}** today. You owe $${(borrow * R).toFixed(2)} in a year`, 'loan')
has(`${delta.toFixed(2)} × $${S0} − ${usd(borrow)} = **${usd(digital)}**`, 'replication cost')
has(`${q.toFixed(2)} × $1 ÷ 1.05 = ${usd(digital)}`, 'digital via q')
const bid = 0.6
has(`If someone would pay $${bid.toFixed(2)} for it, you could sell it to them`, 'mispriced bid')
has(`keep **$${(bid - digital).toFixed(3)}** with no risk`, 'arbitrage profit')
has(`They are ${((P - q) * 100).toFixed(0)} points apart`, 'p − q gap')

// Step 3 table: the same option prices for any belief
for (const p of [0.6, 0.7, 0.8]) {
  const expRet = (p * UP + (1 - p) * DOWN) / S0 - 1
  const prem = expRet - (R - 1)
  has(`| ${pct(p)} | ${pct(expRet)} | ${Math.round(prem * 100)} pts | ${pct(q)} | ${usd(digital)} |`, `belief row ${p}`)
}

// Discounting and risk premia
has(`off by the interest. Here that is ${((q - digital) * 100).toFixed(1)} points`, 'discount error')
const expRetP = (P * UP + (1 - P) * DOWN) / S0 - 1
has(`expected to return ${pct(expRetP)} against ${pct(R - 1)} for cash`, 'index expected return')
const upRet = P / digital - 1, downRet = (1 - P) / digital - 1
has(`about **+${Math.round(upRet * 100)}%**`, 'up digital expected return')
has(`about **−${Math.round(-downRet * 100)}%**`, 'down digital expected return')
has(`costs ${usd(digital)} for a 30% chance, about **${(digital / (1 - P)).toFixed(3)}**`, 'down kernel')
has(`costs ${usd(digital)} for a 70% chance, about **${(digital / P).toFixed(3)}**`, 'up kernel')
// Rescaling: the state prices (not the per-unit-probability prices) normalise to q
const kUp = Number((digital / P).toFixed(3)), kDown = Number((digital / (1 - P)).toFixed(3))
const stateSum = digital + digital
close(digital / stateSum, q, 1e-12, 'state prices rescaled to one give q (up)')
check(Math.abs(kDown / (kUp + kDown) - q) > 0.1, 'sanity: rescaling the per-unit prices would not give q')
has(`the state prices (${usd(digital)} each) rescaled to add to one, which gives **${pct(q)}** for each state`, 'rescaling sentence')
const qUp = P * kUp * R, qDown = (1 - P) * kDown * R
close(qUp, q, 0.005, 'p × kernel × R (up)'); close(qDown, 1 - q, 0.005, 'p × kernel × R (down)')
has(`${P.toFixed(2)} × ${kUp.toFixed(3)} × 1.05 ≈ ${qUp.toFixed(2)} for up and ${(1 - P).toFixed(2)} × ${kDown.toFixed(3)} × 1.05 ≈ ${qDown.toFixed(2)} for down`, 'kernel × p × R sentence')
check(!/those relative prices rescaled/.test(text), 'old rescaling sentence is back')

// ---- Option-chain extraction (hypothetical) ----
const C98 = 12.4, C102 = 10.5
const spread = C98 - C102, width = 102 - 98
const perDollar = spread / width
has(`costs **$${C98.toFixed(2)}**`, 'C98'); has(`costs **$${C102.toFixed(2)}**`, 'C102')
has(`costs $${spread.toFixed(2)} and pays up to $${width}`, 'call spread')
has(`$${spread.toFixed(2)} ÷ ${width} = **$${perDollar.toFixed(3)}**`, 'digital approx')
has(`${perDollar.toFixed(3)} × 1.05 ≈ **${(perDollar * R * 100).toFixed(1)}%**`, 'chain-implied probability')

// ---- Prediction-market comparison (hypothetical) ----
const PM = 0.66
has(`at **${Math.round(PM * 100)}¢**`, 'prediction-market price')
has(`| Option-implied, read naively (no interest adjustment) | ${(digital * 100).toFixed(1)}% |`, 'naive row')
has(`| Option-implied, adjusted for interest | ${(q * 100).toFixed(1)}% |`, 'adjusted row')
has(`| Prediction-market price | ${pct(PM)} |`, 'pm row')
has(`| Real-world probability (assumed) | ${pct(P)} |`, 'real-world row')
has(`looks ${((PM - digital) * 100).toFixed(1)} points "too high"`, 'naive gap')
has(`it is ${Math.round((PM - q) * 100)} points apart`, 'adjusted gap')
has(`it is ${Math.round((P - PM) * 100)} points *below*`, 'gap to real-world')

// ---- Consensusarb claims, checked against the app source ----
const engine = readFileSync('src/lib/signals/engine.ts', 'utf8')
const thr = Number(engine.match(/DELTA_THRESHOLD = ([0-9.]+)/)[1])
has(`at least ${Math.round(thr * 100)} percentage points`, 'scanner threshold from engine.ts')
has(`clear the demo's ${Math.round(thr * 100)}-point bar`, 'threshold in example')
check(Math.round((PM - q) * 100) >= thr * 100, 'example gap should clear the demo threshold')
check(/const baseProb = 0\.5/.test(engine), 'engine no longer starts at 50%; update the draft')
const settings = readFileSync('src/app/settings/page.tsx', 'utf8').replace(/\s+/g, ' ')
for (const s of ['the probability the asset moves imply', 'come from a simplified model applied to sample data']) {
  check(settings.includes(s), `settings page no longer says "${s}"`)
  has(s, 'quoted settings wording')
}

// ---- Labels, links, sources ----
for (const s of [
  'draft: true', 'Hypothetical', 'not investment advice', 'sample data',
  'https://consensusarb.com/settings', '**Reader action:**',
  'https://www.esma.europa.eu/sites/default/files/library/2015/11/esma-wp_3_structured_products_0113.pdf',
  'https://www.bankofengland.co.uk/working-paper/1997/implied-risk-neutral-probability-density-functions-from-option-prices',
  'https://doi.org/10.1086/296025', 'https://doi.org/10.1111/j.1540-6261.2004.00637.x',
  'https://doi.org/10.2139/ssrn.301334', 'https://doi.org/10.3386/w12200',
  'is acceptable for pricing, but not to forecast the future value of an asset',
  'does not depend on the subjective (real-world) probability p',
  'various techniques for estimating the market\'s ex ante risk-neutral probability density function',
  'risk-neutral PDFs differ from market expectations due to risk premia',
  'accurately forecast the distribution of realizations, while risk-neutral PDFs do not',
  'figure-1-real-world-vs-risk-neutral.svg',
]) has(s, 'required label, source, quote or figure')
check(/^primary_keyword: risk neutral probability vs real world probability$/m.test(text), 'primary keyword missing from front matter')
check(!/guarantee(d)? (profit|return)/i.test(text), 'draft implies guaranteed returns')
check(!/search volume|monthly searches|ranks? #?\d/i.test(text), 'draft claims search data')

// ---- SVG figure (generated from the inputs above) ----
const INK = '#191919', INK2 = '#666666', GRID = '#e5e5e5', S1 = '#257de0', S2 = '#f47230'
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`
function fig1() {
  const W = 560, H = 300, x0 = 60, y0 = 245, h = 160
  const groups = [['Up ($130)', P, q], ['Down ($80)', 1 - P, 1 - q]]
  const y = (v) => y0 - v * h
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="system-ui, sans-serif" font-size="12" role="img" aria-label="Hypothetical two-state example: real-world versus risk-neutral probability">`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    T(x0, 22, 'Hypothetical: real-world vs risk-neutral probability', `fill="${INK}" font-size="14" font-weight="600"`)]
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    out.push(`<line x1="${x0}" x2="${W - 20}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}"/>`)
    out.push(T(x0 - 8, y(v) + 4, `${v * 100}%`, `fill="${INK2}" text-anchor="end"`))
  }
  groups.forEach(([label, pv, qv], i) => {
    const gx = x0 + 50 + i * 220, bw = 60
    for (const [j, v, c] of [[0, pv, S1], [1, qv, S2]]) {
      const bx = gx + j * (bw + 10)
      out.push(`<rect x="${bx}" y="${y(v)}" width="${bw}" height="${(v * h).toFixed(1)}" fill="${c}"/>`)
      out.push(T(bx + bw / 2, y(v) - 6, pct(v), `fill="${INK}" text-anchor="middle"`))
    }
    out.push(T(gx + bw + 5, y0 + 18, label, `fill="${INK}" text-anchor="middle"`))
  })
  out.push(`<rect x="${W - 220}" y="36" width="10" height="10" fill="${S1}"/>`, T(W - 205, 45, 'Real-world (assumed beliefs)', `fill="${INK}"`))
  out.push(`<rect x="${W - 220}" y="54" width="10" height="10" fill="${S2}"/>`, T(W - 205, 63, 'Risk-neutral (from prices)', `fill="${INK}"`))
  out.push(T(x0, H - 12, 'Index $100 today; $130 or $80 in a year; 5% rate. Made-up numbers.', `fill="${INK2}" font-size="11"`))
  out.push('</svg>\n')
  return out.join('\n')
}
const svg = fig1()
if (process.argv.includes('--write')) writeFileSync(FIG1, svg)
else check(readFileSync(FIG1, 'utf8') === svg, `${FIG1} is stale; run with --write`)

// ---- The app must not import the draft ----
function walk(d) {
  return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p] })
}
for (const f of walk('src')) check(!readFileSync(f, 'utf8').includes('content/drafts'), `${f} imports a draft`)

if (failures.length) {
  console.error(`CHA-7004 draft check failed (${failures.length}):\n- ` + failures.join('\n- '))
  process.exit(1)
}
console.log(`CHA-7004 draft check passed: q=${q}, digital=${digital.toFixed(6)}, chain=${(perDollar * R).toFixed(5)}`)
