#!/usr/bin/env node
// Checks the CHA-7007 draft ("Prediction Market API Data Model").
// 1. Extracts the normalized JSON example from the article and runs the same
//    validation checks the article describes. The example must pass.
// 2. Breaks the example in the ways the article warns about (a duplicate title,
//    a changed rules text, a non-exhaustive event, a price in the wrong unit, a
//    missing source ID) and confirms each one is caught.
// 3. Checks required labels, links and the reader action, and that src/ does
//    not import the draft.
// Run: node scripts/check-cha-7007-draft.mjs
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DRAFT = 'content/drafts/cha-7007/prediction-market-api-data-model.md'
const text = readFileSync(DRAFT, 'utf8')
const failures = []
const check = (ok, msg) => { if (!ok) failures.push(msg) }

const blocks = [...text.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => m[1])
check(blocks.length >= 1, 'draft has no ```json example')
const example = JSON.parse(blocks[0])
const clone = () => JSON.parse(JSON.stringify(example))

export const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex')
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/

// The validator the article describes, in plain code.
export function validate(doc) {
  const errors = []
  const err = (m) => errors.push(m)
  const markets = new Map(doc.markets.map((m) => [m.market_key, m]))
  const events = new Map(doc.events.map((e) => [e.event_key, e]))

  for (const m of doc.markets) {
    const k = m.market_key
    // Source identity is preserved, and the internal key is derived from it, not from the title.
    if (!m.venue_id || !m.source || !Object.values(m.source).some(Boolean)) err(`${k}: missing source IDs`)
    if (!k.startsWith(`mkt:${m.venue_id}:`)) err(`${k}: key is not venue-scoped`)
    if (!events.has(m.event_key)) err(`${k}: unknown event ${m.event_key}`)
    // Rules are stored verbatim with a fingerprint.
    if (!m.rules?.text || m.rules.sha256 !== sha256(m.rules.text)) err(`${k}: rules fingerprint does not match rules text`)
    for (const t of [m.rules?.fetched_at, m.times?.close_time]) if (!ISO_UTC.test(t ?? '')) err(`${k}: timestamp not ISO 8601 UTC: ${t}`)
    // Binary markets: outcomes are exhaustive and exclusive.
    const labels = m.outcomes.map((o) => o.side)
    if (labels.length !== 2 || !labels.includes('yes') || !labels.includes('no')) err(`${k}: binary market needs exactly one yes and one no outcome`)
    if (new Set(m.outcomes.map((o) => o.outcome_key)).size !== m.outcomes.length) err(`${k}: duplicate outcome keys`)
  }

  // Duplicate titles must never collapse into one market.
  const byTitle = new Map()
  for (const m of doc.markets) {
    const t = `${m.venue_id}|${m.question.trim().toLowerCase()}`
    byTitle.set(t, [...(byTitle.get(t) ?? []), m])
  }
  for (const [t, ms] of byTitle) {
    if (ms.length > 1 && new Set(ms.map((m) => m.times.close_time)).size < ms.length) {
      err(`duplicate title with the same close time on one venue: ${t}`)
    } else if (ms.length > 1 && !ms.every((m) => m.disambiguation)) {
      err(`duplicate title without a disambiguation note: ${t}`)
    }
  }

  // Mutually exclusive events: YES legs partition the declared outcome space.
  for (const e of doc.events) {
    if (!e.mutually_exclusive) continue
    const covered = e.market_keys.map((mk) => markets.get(mk)?.yes_if)
    const space = [...e.outcome_space].sort()
    const sorted = [...covered].sort()
    if (JSON.stringify(space) !== JSON.stringify(sorted)) err(`${e.event_key}: YES legs do not cover the outcome space exactly once`)
  }

  // Quotes: normalized unit, sane ranges, source time kept separately from observation time.
  for (const q of doc.quotes) {
    if (q.unit !== 'probability') err(`${q.outcome_key}: quote unit is ${q.unit}, expected probability`)
    for (const p of [q.bid, q.ask]) if (!(p >= 0 && p <= 1)) err(`${q.outcome_key}: price ${p} outside 0..1`)
    if (q.bid > q.ask) err(`${q.outcome_key}: crossed quote`)
    if (!ISO_UTC.test(q.observed_at) || !q.raw) err(`${q.outcome_key}: missing observed_at or raw payload`)
  }

  // Equivalence links: still valid only while every member's rules are unchanged since review.
  for (const l of doc.equivalence_links) {
    for (const mem of l.members) {
      const m = markets.get(mem.market_key)
      if (!m) { err(`${l.link_id}: unknown member ${mem.market_key}`); continue }
      if (l.relation === 'equivalent' && m.rules.sha256 !== mem.rules_sha256_at_review) err(`${l.link_id}: ${mem.market_key} rules changed since review`)
    }
  }
  return errors
}

// ---- 1. the example passes ----
const baseErrors = validate(example)
check(baseErrors.length === 0, `example fails validation:\n  ${baseErrors.join('\n  ')}`)

// ---- 2. each failure case is caught ----
function expectCaught(name, mutate, pattern) {
  const doc = clone()
  mutate(doc)
  const errs = validate(doc)
  check(errs.some((e) => pattern.test(e)), `failure case not caught: ${name} (got: ${errs.join('; ') || 'no errors'})`)
}
const first = (d) => d.markets[0]
expectCaught('rules text changed after review', (d) => {
  const m = d.markets.find((x) => d.equivalence_links[0].members.some((mem) => mem.market_key === x.market_key))
  m.rules.text += ' Clarification: an intermeeting cut also counts.'
  m.rules.sha256 = sha256(m.rules.text)
}, /rules changed since review/)
expectCaught('rules edited without refreshing the fingerprint', (d) => { first(d).rules.text += ' (edited)' }, /fingerprint/)
expectCaught('duplicate title with the same close time', (d) => {
  const dup = JSON.parse(JSON.stringify(first(d)))
  dup.market_key = `${dup.market_key}-copy`
  delete dup.disambiguation; delete first(d).disambiguation
  d.markets.push(dup)
}, /duplicate title/)
expectCaught('non-exhaustive event', (d) => {
  const e = d.events.find((x) => x.mutually_exclusive)
  e.market_keys = e.market_keys.slice(0, -1)
}, /outcome space/)
expectCaught('price left in cents', (d) => { d.quotes[0].bid = 41; d.quotes[0].ask = 43; d.quotes[0].unit = 'cents' }, /unit|outside/)
expectCaught('source IDs dropped', (d) => { first(d).source = {} }, /missing source IDs/)
expectCaught('title used as key', (d) => { first(d).market_key = 'mkt:fed-cut-march' }, /venue-scoped|unknown member/)

// ---- 3. required text, links, labels ----
for (const phrase of [
  'draft: true',
  'prediction market API data model',
  'hypothetical',
  'sample data',
  'not investment advice',
  'https://consensusarb.com/events',
  'https://github.com/EricGrill/consensusarb',
  'https://docs.polymarket.com/',
  'https://docs.kalshi.com/',
]) check(text.toLowerCase().includes(phrase.toLowerCase()), `draft is missing required text: ${phrase}`)

function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : [p]
  })
}
for (const f of files('src')) check(!readFileSync(f, 'utf8').includes('content/drafts'), `${f} imports a draft`)

if (process.argv.includes('--print')) {
  for (const m of example.markets) console.log(m.market_key, sha256(m.rules.text))
}

if (failures.length) {
  console.error(`CHA-7007 draft check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log(`CHA-7007 draft check passed (example valid, 7 failure cases caught, required text, not served).`)
