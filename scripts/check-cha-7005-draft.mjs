#!/usr/bin/env node
// CHA-7005 draft check. Recomputes every figure in the hypothetical examples of
// "Why YES and NO Prices Do Not Always Add Up to $1", checks that the draft prints
// the same numbers, labels, sources and links, and checks the app does not import
// the draft.  Usage: node scripts/check-cha-7005-draft.mjs  (run by npm test)
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7005/why-yes-and-no-prices-do-not-add-up-to-1.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }
const has = (s, why) => check(text.includes(s), `draft is missing "${s}" (${why})`)
const r = (x, d) => Math.round(x * 10 ** d) / 10 ** d
const f2 = (x) => r(x, 2).toFixed(2)
const signed = (x, d) => (x < 0 ? '−' : '+') + Math.abs(r(x, d)).toFixed(d)
const usd = (x) => (x < 0 ? '−$' : '+$') + Math.abs(r(x, 2)).toFixed(2)

// ---- Example 1: one linked binary book (hypothetical) ----
const yesBid = 0.55, yesAsk = 0.58, yesLast = 0.61, noLast = 0.43
const noBid = 1 - yesAsk, noAsk = 1 - yesBid // YES bid X == NO ask 1 - X
const yesMid = (yesBid + yesAsk) / 2, noMid = (noBid + noAsk) / 2
has(`| YES | ${f2(yesBid)} | ${f2(yesAsk)} | ${r(yesMid, 3).toFixed(3)} | ${f2(yesLast)} `, 'YES row')
has(`| NO | ${f2(noBid)} | ${f2(noAsk)} | ${r(noMid, 3).toFixed(3)} | ${f2(noLast)} `, 'NO row')
has(`| **Sum** | **${f2(yesBid + noBid)}** | **${f2(yesAsk + noAsk)}** | **${f2(yesMid + noMid)}** | **${f2(yesLast + noLast)}** |`, 'sum row')
check(r(yesMid + noMid, 9) === 1, 'midpoints of one linked book must sum to 1')
has(`Asks sum to ${f2(yesAsk + noAsk)}`, 'ask sum')
has(`You lose the spread, ${f2(yesAsk - yesBid)}`, 'spread')
has(`Bids sum to ${f2(yesBid + noBid)}`, 'bid sum')
has(`61¢ + 43¢ = $${f2(yesLast + noLast)}`, 'opening example')
has(`YES shows 61¢. NO shows 43¢. That adds up to $${f2(yesLast + noLast)}`, 'opening example')

// ---- Example 2: wide spread switches display to last trade (hypothetical) ----
const tBid = 0.2, tAsk = 0.34, tYesLast = 0.31, tNoLast = 0.74
const spread = tAsk - tBid
check(spread > 0.1, 'thin-market spread must exceed $0.10 for the last-trade rule to apply')
has(`YES bid ${f2(tBid)}, ask ${f2(tAsk)}; so NO bid ${f2(1 - tAsk)}, ask ${f2(1 - tBid)}`, 'thin book')
has(`The spread is ${f2(spread)}`, 'thin spread')
has(`add up to ${f2(tYesLast + tNoLast)}`, 'thin last-trade sum')
has(`${f2(tAsk)} + ${f2(1 - tBid)} = ${f2(tAsk + 1 - tBid)}`, 'thin cost of both sides')

// ---- Example 3: four-outcome set, depth and fees (hypothetical) ----
const LEGS = [['Candidate A', 0.41, 500, 0.42], ['Candidate B', 0.33, 1200, 0.34],
  ['Candidate C', 0.17, 300, 0.19], ['Candidate D', 0.06, 2000, 0.07]]
for (const [n, a, sz, nx] of LEGS) has(`| ${n} | ${f2(a)} | ${sz.toLocaleString('en-US')} | ${f2(nx)} |`, `row ${n}`)
const cost = LEGS.reduce((s, l) => s + l[1], 0)
has(`| **Sum** | **${f2(cost)}** | | |`, 'set cost')
const gross = 1 - cost
has(`gross edge of ${signed(gross, 2)} per set`, 'gross edge')
const sets = Math.min(...LEGS.map((l) => l[2]))
has(`**${sets} complete sets**`, 'depth cap')
has(`$${(gross * sets).toFixed(0)} of gross edge`, 'gross dollars')
const thin = LEGS.find((l) => l[2] === sets)
const cost2 = cost - thin[1] + thin[3]
has(`the set then costs ${f2(cost2)}, leaving ${signed(1 - cost2, 2)}`, 'next level')
for (const rate of [0.01, 0.05]) {
  const fee = LEGS.reduce((s, [, p]) => s + rate * p * (1 - p), 0) // fee = C × feeRate × p × (1 - p), C = 1
  const net = gross - fee
  has(`| ${f2(rate)} | ${r(fee, 4).toFixed(4)} | ${signed(net, 4)} | ${usd(net * sets)} |`, `fee row ${rate}`)
}

// ---- Sourced figures (see fact-check.md) ----
for (const s of ['$40 million', '662 of 1,578', '1 April 2024 and 1 April 2025', '4-6 days total',
  '"each token redeems for $0.50"', 'wider than $0.10', '15 points or more']) has(s, 'sourced figure')

// ---- Labels, links, reader action ----
for (const s of [
  'draft: true', 'Hypothetical', 'not investment advice', 'sample data',
  'https://consensusarb.com/scanner', 'https://arxiv.org/abs/2508.03474',
  'https://docs.polymarket.com/concepts/prices-orderbook.md',
  'https://docs.polymarket.com/concepts/positions-tokens.md',
  'https://docs.polymarket.com/trading/fees.md',
  'https://docs.polymarket.com/concepts/negative-risk.md',
  'https://docs.polymarket.com/concepts/resolution.md',
  'https://docs.kalshi.com/getting_started/orderbook_responses',
  'https://docs.kalshi.com/getting_started/market_settlement.md',
  '## Diagnostic table', 'Open the scanner and compare',
]) has(s, 'required label, source or link')
check(/^primary_keyword: prediction market yes no prices add up to 1$/m.test(text), 'primary keyword missing from front matter')
check(!/guarantee(d)? (profit|return)/i.test(text), 'draft implies guaranteed returns')
check(!/search volume|monthly searches|ranks? #?\d/i.test(text), 'draft claims search volume or rankings')

// ---- The app must not import the draft ----
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
for (const file of walk('src')) check(!readFileSync(file, 'utf8').includes('cha-7005'), `${file} references the draft`)

if (failures.length) {
  console.error(`CHA-7005 draft check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('CHA-7005 draft check passed')
