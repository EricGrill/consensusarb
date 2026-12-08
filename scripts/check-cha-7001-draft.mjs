#!/usr/bin/env node
// CHA-7001 draft check. Recomputes every figure in "Kalshi vs Polymarket vs CME
// FedWatch: Why Fed Odds Disagree" (the hypothetical two-meeting tree and CME's
// September 2022 worked example), checks that the draft prints the same numbers,
// labels, sourced figures and links, and checks the app does not import the draft.
// Usage: node scripts/check-cha-7001-draft.mjs  (run by npm test)
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7001/kalshi-vs-polymarket-vs-cme-fedwatch-fed-odds.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const has = (s, why) => check(text.includes(s), `draft is missing "${s}" (${why})`)
const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2)
const f4 = (x) => (Math.round(x * 1e4) / 1e4).toFixed(4)

// ---- Hypothetical two-meeting tree (cut 25 bps or hold at A, then at B) ----
const pCutA = 0.6, pHoldA = 1 - pCutA
const pHoldBgivenCut = 0.7, pHoldBgivenHold = 0.4
has(`| Cut at A | ${f2(pCutA)} |`, 'input row')
has(`| Hold at A | ${f2(pHoldA)} |`, 'input row')
has(`| Hold at B, if A was a cut | ${f2(pHoldBgivenCut)} |`, 'input row')
has(`| Hold at B, if A was a hold | ${f2(pHoldBgivenHold)} |`, 'input row')

const perMeetingHoldB = pCutA * pHoldBgivenCut + pHoldA * pHoldBgivenHold
has(`${f2(pCutA)} × ${f2(pHoldBgivenCut)} + ${f2(pHoldA)} × ${f2(pHoldBgivenHold)} = **${f2(perMeetingHoldB)}**`, 'per-meeting hold at B')

const unchanged = pHoldA * pHoldBgivenHold // hold, hold
const down25 = pCutA * pHoldBgivenCut + pHoldA * (1 - pHoldBgivenHold) // cut-hold or hold-cut
const down50 = pCutA * (1 - pHoldBgivenCut) // cut, cut
check(Math.abs(unchanged + down25 + down50 - 1) < 1e-9, 'level probabilities must sum to 1')
has(`| Unchanged from today | hold, hold | **${f2(unchanged)}** |`, 'level row')
has(`| 25 bps lower | cut then hold, or hold then cut | **${f2(down25)}** |`, 'level row')
has(`| 50 bps lower | cut, cut | **${f2(down50)}** |`, 'level row')

const gapPts = Math.round((perMeetingHoldB - unchanged) * 100)
has(`(${f2(perMeetingHoldB)}) against FedWatch's "unchanged" row for B (${f2(unchanged)}) sees a ${gapPts}-point gap`, 'naive gap')

// After A resolves, the per-meeting and level questions coincide.
has(`| A was a cut | ${f2(pHoldBgivenCut)} | ${f2(pHoldBgivenCut)} |`, 'convergence after cut')
has(`| A was a hold | ${f2(pHoldBgivenHold)} | ${f2(pHoldBgivenHold)} |`, 'convergence after hold')
has(`(${f2(pHoldBgivenCut)} and ${f2(pHoldBgivenHold)})`, 'conditional rows')

// ---- CME's worked example: 21 September 2022 meeting ----
const octPrice = 96.94, sepPrice = 97.4475, N = 21, M = 9
const sepEnd = 100 - octPrice
const sepAvg = 100 - sepPrice
const sepStart = (sepAvg - (M / (M + N)) * sepEnd) / (N / (M + N))
const change = sepEnd - sepStart
const steps = change / 0.25
const whole = Math.floor(steps + 1e-9), frac = steps - whole
check(f4(sepStart) === '2.3350', `CME start rate recomputes to ${f4(sepStart)}, expected 2.3350`)
has(`October 2022 futures at ${f4(octPrice)} gave an October average of ${f4(sepEnd)}`, 'CME October')
has(`September futures at ${f4(sepPrice)} gave a September average of ${f4(sepAvg)}, with ${N} days before the meeting and ${M} after`, 'CME September')
has(`start rate of ${f4(sepStart)} and an expected change of ${f4(change)}, which is ${steps.toFixed(1)} steps of 25 bps`, 'CME change')
has(`a ${Math.round((1 - frac) * 100)}% chance of ${whole * 25} bps and a ${Math.round(frac * 100)}% chance of ${(whole + 1) * 25} bps`, 'CME probabilities')
has('EFFR(Avg) = 100 − price', 'CME formula')
has('EFFR(Start) = { EFFR(Avg) − [M / (M + N)] × EFFR(End) } / [N / (M + N)]', 'CME formula')

// ---- Sourced figures (see fact-check.md) ----
for (const s of [
  '20¢ richer than CME FedWatch', 'The gap held for six weeks', 'converged to within 1¢',
  '5–15¢ on the January meeting, 8–14¢ on the March meeting, and 20+¢ on the April meeting',
  '~1¢ on average', '21 May 2026',
  '| 9–10 December 2025 | Cut 25 bps | 3.75% |', '| 27–28 January 2026 | Hold | 3.75% |',
  '| 17–18 March 2026 | Hold | 3.75% |', '| 28–29 April 2026 | Hold | 3.75% |',
  'greater than 3.50% following the Federal Reserve\'s Apr 29, 2026 meeting',
  'are mutually exclusive: at most one can resolve to Yes', 'up to the nearest 25',
  'no statement is released by the end date of the next scheduled meeting',
  'wider than $0.10', 'multiples of 25 bps', 'unconditional probabilities',
]) has(s, 'sourced figure or quote')

// ---- Brief coverage, labels, links, reader action ----
for (const s of [
  'draft: true', 'Hypothetical', 'not investment advice', 'sample data', 'simulated sample values',
  '## Comparison checklist', '| **Meeting** |', '| **Target range** |', '| **Path** |',
  '| **Timestamp** |', '| **Contract rules** |',
  'https://consensusarb.com/events', 'https://consensusarb.com/settings',
  'https://dune.com/blog/pricing-the-fed-kalshi-polymarket-cme-fedwatch',
  'https://www.cmegroup.com/articles/2023/understanding-the-cme-group-fedwatch-tool-methodology.html',
  'https://assets.kalshi.com/regulatory/product-certifications/FEDDECISION.pdf',
  'https://gamma-api.polymarket.com/events?slug=fed-decision-in-april',
  'https://docs.polymarket.com/concepts/prices-orderbook.md',
  'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
  'https://fred.stlouisfed.org/series/DFEDTARU',
]) has(s, 'required label, section, source or link')
check(/^primary_keyword: Kalshi Polymarket CME FedWatch$/m.test(text), 'primary keyword missing from front matter')
check(!/guarantee(d)? (profit|return)/i.test(text), 'draft implies guaranteed returns')
check(!/search volume|monthly searches|ranks? #?\d/i.test(text), 'draft claims search volume or rankings')
check(!/\b(more|most) accurate\b/i.test(text), 'draft declares one source more accurate')

// ---- The app must not import the draft ----
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
for (const file of walk('src')) check(!readFileSync(file, 'utf8').includes('cha-7001'), `${file} references the draft`)

if (failures.length) {
  console.error(`CHA-7001 draft check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('CHA-7001 draft check passed')
