#!/usr/bin/env node
// CHA-7003 draft check. Recomputes every figure in the hypothetical examples of
// "Cross-Market Hedging Is Not Arbitrage", checks that the draft prints the same
// numbers, labels and links, regenerates the two payoff-diagram SVGs from the same
// inputs, and checks the app does not import the draft.
//   node scripts/check-cha-7003-draft.mjs          check (used by npm test)
//   node scripts/check-cha-7003-draft.mjs --write  rewrite the SVG figures
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'content/drafts/cha-7003'
const DRAFT = `${DIR}/prediction-market-basis-risk-cross-market-hedging.md`
const FIG1 = `${DIR}/figure-1-matched-vs-mismatched.svg`
const FIG2 = `${DIR}/figure-2-fed-bond-hedge.svg`
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const has = (s, why) => check(text.includes(s), `draft is missing "${s}" (${why})`)
const money = (x) => (x < 0 ? '−$' : '+$') + Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 0 })

// ---- Example 1: matched vs mismatched binary pairs (hypothetical prices) ----
const OUTCOMES = ['Cut 50+ bps', 'Cut 25 bps', 'No change', 'Hike 25+ bps']
const sameYes = 0.6, sameNo = 0.37 // YES and NO of one "cut 25 bps" contract
const aCut25 = 0.58, bHold = 0.38 // venue A "cut 25" YES, venue B "no change" YES
const matched = OUTCOMES.map(() => 1 - (sameYes + sameNo))
const mismatched = OUTCOMES.map((o) => (o === 'Cut 25 bps' || o === 'No change' ? 1 : 0) - (aCut25 + bHold))
const c2 = (x) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(2)
has(`${sameYes.toFixed(2)} + ${sameNo.toFixed(2)} = ${(sameYes + sameNo).toFixed(2)}`, 'matched bundle cost')
has(`${aCut25.toFixed(2)} + ${bHold.toFixed(2)} = ${(aCut25 + bHold).toFixed(2)}`, 'mismatched bundle cost')
for (let i = 0; i < OUTCOMES.length; i++) {
  has(`| ${OUTCOMES[i]} | ${c2(matched[i])} | ${c2(mismatched[i])} |`, `example 1 row ${OUTCOMES[i]}`)
}

// ---- Example 2: NO on a cut + long bond fund (hypothetical) ----
const N = 1000, NO_PRICE = 0.38 // NO contracts on "Fed cuts at this meeting"
const NOTIONAL = 20000, DURATION = 16 // hypothetical long-duration Treasury fund
const perBp = NOTIONAL * DURATION / 10000 // dollars lost per +1 bp in the fund's yield
const noLeg = (cut) => (cut ? 0 : N) - N * NO_PRICE
const fundLeg = (bp) => -perBp * bp
const net = (cut, bp) => noLeg(cut) + fundLeg(bp)
has(`$${(N * NO_PRICE).toFixed(0)}`, 'NO stake')
has(`$${perBp.toFixed(0)} per basis point`, 'fund sensitivity')
has(`12 basis points would add about $${(perBp * 12).toFixed(0)}`, 'hedge sizing')
const SCEN = [
  ['A', 'No cut', false, 10], ['B', 'No cut', false, -10],
  ['C', 'Cut', true, -10], ['D', 'Cut', true, 15],
]
for (const [k, label, cut, bp] of SCEN) {
  const bpTxt = (bp > 0 ? '+' : '−') + Math.abs(bp)
  has(`| ${k} | ${label} | ${bpTxt} bp | ${money(noLeg(cut))} | ${money(fundLeg(bp))} | **${money(net(cut, bp))}** |`, `scenario ${k}`)
}
const beCut = -(N * NO_PRICE) / perBp // yield change at which the cut case breaks even
const beHold = (N - N * NO_PRICE) / perBp
has(`about ${Math.abs(beCut).toFixed(1)} basis points`, 'cut breakeven')
has(`about ${beHold.toFixed(1)} basis points`, 'no-cut breakeven')

// ---- Real-world anchor (sourced figures, see fact-check.md) ----
for (const s of ['3.63%', '4.57%', '5.25–5.50%', '4.25–4.50%']) has(s, 'FRED / Federal Reserve figure')

// ---- Labels, links, reader action ----
for (const s of [
  'draft: true', 'Hypothetical', 'not investment advice', 'sample data',
  'https://consensusarb.com/scanner', 'https://consensusarb.com/settings',
  'https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch',
  'https://moontowermeta.com/prediction-market-arbitrage-using-option-chains-to-find-mispriced-bets/',
  'https://assets.kalshi.com/contract_terms/FEDDECISION.pdf',
  'https://polymarket.com/event/fed-decision-in-december',
  'https://fred.stlouisfed.org/series/DGS10',
  'https://www.federalreserve.gov/monetarypolicy/openmarket.htm',
  'figure-1-matched-vs-mismatched.svg', 'figure-2-fed-bond-hedge.svg',
]) has(s, 'required label, source or figure')
check(/^primary_keyword: prediction market basis risk$/m.test(text), 'primary keyword missing from front matter')
check(!/guarantee(d)? (profit|return)/i.test(text.replace(/no guaranteed/gi, '')), 'draft implies guaranteed returns')

// ---- SVG payoff diagrams (generated from the inputs above) ----
const INK = '#191919', INK2 = '#666666', GRID = '#e5e5e5', S1 = '#257de0', S2 = '#f47230'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`

function fig1() {
  const W = 640, H = 340, L = 64, R = 16, TOP = 60, B = 44
  const y = (v) => TOP + (0.1 - v) / 1.15 * (H - TOP - B) // range +0.10 .. −1.05
  const gw = (W - L - R) / OUTCOMES.length, bw = 40
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t1 d1" font-family="system-ui, sans-serif" font-size="12">`,
    `<title id="t1">Payoff per $1 pair at settlement, by Fed outcome (hypothetical prices)</title>`,
    `<desc id="d1">Matched pair pays +0.03 in every outcome. Mismatched pair pays +0.04 if the Fed cuts 25 bps or holds, and loses 0.96 if it cuts 50+ bps or hikes.</desc>`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    T(L, 22, 'Payoff per pair at settlement, before fees (hypothetical prices)', `fill="${INK}" font-size="14" font-weight="600"`),
    `<rect x="${L}" y="34" width="10" height="10" rx="2" fill="${S1}"/>`, T(L + 16, 43, 'Matched: YES + NO of one contract', `fill="${INK}"`),
    `<rect x="${L + 250}" y="34" width="10" height="10" rx="2" fill="${S2}"/>`, T(L + 266, 43, 'Mismatched: "cut 25" on A + "no change" on B', `fill="${INK}"`)]
  for (const v of [0, -0.25, -0.5, -0.75, -1]) {
    out.push(`<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? INK2 : GRID}" stroke-width="1"/>`)
    out.push(T(L - 8, y(v) + 4, v.toFixed(2), `fill="${INK2}" text-anchor="end"`))
  }
  OUTCOMES.forEach((o, i) => {
    const cx = L + gw * i + gw / 2
    for (const [j, v, c] of [[0, matched[i], S1], [1, mismatched[i], S2]]) {
      const x = cx - bw - 2 + j * (bw + 4), top = Math.min(y(v), y(0)), h = Math.max(2, Math.abs(y(v) - y(0)))
      out.push(`<rect x="${x}" y="${top}" width="${bw}" height="${h}" rx="3" fill="${c}"><title>${esc(o)}: ${c2(v)}</title></rect>`)
      out.push(T(x + bw / 2, v >= 0 ? top - 4 : top + h + 13, c2(v), `fill="${INK}" text-anchor="middle" font-size="11"`))
    }
    out.push(T(cx, H - 14, o, `fill="${INK}" text-anchor="middle"`))
  })
  out.push('</svg>')
  return out.join('\n') + '\n'
}

function fig2() {
  const W = 640, H = 360, L = 64, R = 110, TOP = 60, B = 48
  const xs = [-30, 30], ys = [-1400, 1600]
  const x = (bp) => L + (bp - xs[0]) / (xs[1] - xs[0]) * (W - L - R)
  const y = (v) => TOP + (ys[1] - v) / (ys[1] - ys[0]) * (H - TOP - B)
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t2 d2" font-family="system-ui, sans-serif" font-size="12">`,
    `<title id="t2">Net P&amp;L of 1,000 NO contracts plus a $20,000 bond-fund position (hypothetical)</title>`,
    `<desc id="d2">Two straight lines falling as the fund's yield rises. The no-cut line crosses zero near +19 bp; the cut line crosses zero near −12 bp. Scenario D, a cut with rising yields, loses on both legs.</desc>`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    T(L, 22, 'Net P&L vs change in the bond fund\'s yield (hypothetical)', `fill="${INK}" font-size="14" font-weight="600"`),
    `<line x1="${L}" x2="${L + 18}" y1="39" y2="39" stroke="${S1}" stroke-width="2"/>`, T(L + 24, 43, 'Fed does not cut', `fill="${INK}"`),
    `<line x1="${L + 150}" x2="${L + 168}" y1="39" y2="39" stroke="${S2}" stroke-width="2" stroke-dasharray="6 3"/>`, T(L + 174, 43, 'Fed cuts', `fill="${INK}"`)]
  for (let v = -1200; v <= 1600; v += 400) {
    out.push(`<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? INK2 : GRID}" stroke-width="1"/>`)
    out.push(T(L - 8, y(v) + 4, (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US'), `fill="${INK2}" text-anchor="end"`))
  }
  for (let bp = -30; bp <= 30; bp += 10) out.push(T(x(bp), H - 26, (bp > 0 ? '+' : bp < 0 ? '−' : '') + Math.abs(bp) + ' bp', `fill="${INK2}" text-anchor="middle"`))
  out.push(T(L + (W - L - R) / 2, H - 8, 'Change in the fund\'s yield by the time you close it (basis points)', `fill="${INK2}" text-anchor="middle"`))
  for (const [cut, c, dash, name] of [[false, S1, '', 'No cut'], [true, S2, ' stroke-dasharray="6 3"', 'Cut']]) {
    out.push(`<line x1="${x(xs[0])}" y1="${y(net(cut, xs[0]))}" x2="${x(xs[1])}" y2="${y(net(cut, xs[1]))}" stroke="${c}" stroke-width="2"${dash}/>`)
    out.push(T(x(xs[1]) + 6, y(net(cut, xs[1])) + 4, `${name} ${money(net(cut, xs[1]))}`, `fill="${INK}"`))
  }
  for (const [k, , cut, bp] of SCEN) {
    const c = cut ? S2 : S1, cx = x(bp), cy = y(net(cut, bp))
    out.push(`<circle cx="${cx}" cy="${cy}" r="5" fill="${c}" stroke="#ffffff" stroke-width="2"><title>Scenario ${k}: ${money(net(cut, bp))}</title></circle>`)
    out.push(T(cx, cy - 9, k, `fill="${INK}" text-anchor="middle" font-weight="600"`))
  }
  out.push(T(x(15) - 12, y(net(true, 15)) + 20, 'D: cut and yields up, both legs lose', `fill="${INK2}" text-anchor="end" font-size="11"`))
  out.push('</svg>')
  return out.join('\n') + '\n'
}

const figs = [[FIG1, fig1()], [FIG2, fig2()]]
if (process.argv.includes('--write')) for (const [p, s] of figs) writeFileSync(p, s)
for (const [p, s] of figs) {
  let cur = ''
  try { cur = readFileSync(p, 'utf8') } catch { /* missing */ }
  check(cur === s, `${p} is stale or missing; run with --write`)
}

// ---- The app must not import the draft ----
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
for (const f of walk('src')) check(!readFileSync(f, 'utf8').includes('content/drafts'), `${f} imports a draft`)

if (failures.length) {
  console.error(`CHA-7003 draft check failed (${failures.length}):\n- ` + failures.join('\n- '))
  process.exit(1)
}
console.log(`CHA-7003 draft check passed (${SCEN.length} hedge scenarios, ${OUTCOMES.length} outcomes, 2 figures).`)
