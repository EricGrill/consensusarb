// Checks the unpublished CHA-7006 draft. Does not start a server.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const draftPath = join(
  root,
  'content/drafts/cha-7006/prediction-market-liquidity-volume-open-interest.md'
)
const factCheckPath = join(root, 'content/drafts/cha-7006/fact-check.md')
const draft = readFileSync(draftPath, 'utf8')
const factCheck = readFileSync(factCheckPath, 'utf8')

const failures = []
function check(ok, label) {
  if (!ok) failures.push(label)
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
}

const cost500 = 150 * 0.5 + 350 * 0.53
const avg500 = cost500 / 500
const costBook = 150 * 0.5 + 400 * 0.53 + 1000 * 0.58
const sharesBook = 150 + 400 + 1000
const avgBook = costBook / sharesBook
const btcImplied = 0.5 + (1.87 / 100) * 5
const btcGap = Math.abs(0.45 - btcImplied)

check(cost500 === 260.5, `500-share cost is 260.50 (got ${cost500})`)
check(avg500 === 0.521, `500-share average is 0.521 (got ${avg500})`)
check(costBook === 867, `full ask costs 867 (got ${costBook})`)
check(sharesBook === 1550, `full ask size is 1550 (got ${sharesBook})`)
check(Math.abs(avgBook - 867 / 1550) < 1e-12, 'full-ask average matches 867/1550')
check(Math.abs(btcImplied - 0.5935) < 1e-12, `BTC implied probability is 0.5935 (got ${btcImplied})`)
check(Math.abs(btcGap - 0.1435) < 1e-12, `BTC gap is 0.1435 (got ${btcGap})`)
check(btcGap < 0.15, 'BTC gap stays under the 15-point signal rule')

const required = [
  'draft: true',
  'CHA-7006',
  'prediction market liquidity volume open interest',
  'https://consensusarb.com/settings',
  'Hypothetical',
  'hypothetical',
  'simulated',
  'e4b38bc',
  'lines 190–208',
  'open interest',
  '0.521',
  '$260.50',
  '0.559',
  '$867.00',
  '1,550',
  '14.35',
  'not a live signal',
  'not recommendations'
]
for (const phrase of required) {
  check(draft.includes(phrase), `draft contains ${JSON.stringify(phrase)}`)
}

check(!/src\/app\/blog/.test(draft), 'draft does not point at a blog route')
check(factCheck.includes('https://docs.polymarket.com/concepts/prices-orderbook'), 'fact check cites the concept page')
check(factCheck.includes('priced gross open interest'), 'fact check records the open-interest definition')
check(factCheck.includes('179–196'), 'fact check records the line-number correction')

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, found)
    else if (/\.(ts|tsx|js|mjs|jsx)$/.test(name)) found.push(path)
  }
  return found
}

const appFiles = walk(join(root, 'src/app'))
const linked = appFiles.filter((path) => readFileSync(path, 'utf8').includes('content/drafts'))
check(linked.length === 0, `app routes do not import the draft (found ${linked.length})`)

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\ncontent draft checks passed')
