// Smoke test for the production build, run after `npm run build`.
//
// Starts `next start` the way the public site runs (no DATABASE_URL, writes off),
// then checks every page, every internal link on those pages, the read-only API,
// that write endpoints refuse, and the metadata routes. It only talks to the
// local server it starts; nothing here calls production or external services.
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'

const PAGES = ['/', '/events', '/scanner', '/portfolio', '/how-it-works']

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })
}

const port = await freePort()
const base = `http://127.0.0.1:${port}`
const env = { ...process.env, NODE_ENV: 'production', PORT: String(port) }
delete env.DATABASE_URL
delete env.CONSENSUSARB_ENABLE_WRITES

// Run Next's CLI directly (not through npx) in its own process group, so the
// whole server can be stopped when the checks finish.
const nextBin = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url))
const server = spawn(process.execPath, [nextBin, 'start', '-p', String(port), '-H', '127.0.0.1'], {
  env,
  stdio: ['ignore', 'pipe', 'pipe'],
  detached: true
})
let serverLog = ''
server.stdout.on('data', (d) => (serverLog += d))
server.stderr.on('data', (d) => (serverLog += d))

const failures = []
let passed = 0
function check(ok, label) {
  if (ok) passed++
  else failures.push(label)
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
}

async function waitForServer() {
  const deadline = Date.now() + 60_000
  while (Date.now() < deadline) {
    try {
      const res = await fetch(base + '/version.json')
      if (res.ok) return
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('next start did not come up within 60s\n' + serverLog)
}

async function get(path, init) {
  const res = await fetch(base + path, { redirect: 'manual', ...init })
  return { status: res.status, headers: res.headers, text: await res.text() }
}

try {
  await waitForServer()

  const links = new Set()
  for (const page of PAGES) {
    const { status, text } = await get(page)
    check(status === 200, `GET ${page} -> 200 (got ${status})`)
    check(/<title>[^<]*Consensusarb[^<]*<\/title>/.test(text), `${page} has a Consensusarb <title>`)
    check(/<meta name="description" content="[^"]+"/.test(text), `${page} has a meta description`)
    check(text.includes('Preview with simulated data'), `${page} shows the simulated-data notice`)
    check(!text.includes('Paper Trade'), `${page} offers no Paper Trade button`)
    for (const m of text.matchAll(/href="(\/[^"#]*)"/g)) links.add(m[1])
  }

  const methodology = await get('/how-it-works')
  check(
    methodology.text.includes('<link rel="canonical" href="https://consensusarb.com/how-it-works"/>'),
    '/how-it-works is self-canonical'
  )
  check((methodology.text.match(/<h1\b/g) || []).length === 1, '/how-it-works has one H1')
  check(
    methodology.text.includes('"@type":"Article"') && methodology.text.includes('"datePublished":"2026-12-04"'),
    '/how-it-works has dated Article JSON-LD'
  )
  check(methodology.text.includes('Illustrative only:'), 'worked example is labeled illustrative in server HTML')
  const article = methodology.text.match(/<article[^>]*>([\s\S]*?)<\/article>/)?.[1] || ''
  const wordCount = article
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  check(wordCount >= 800 && wordCount <= 1200, `methodology article has 800-1,200 words (${wordCount})`)

  const settings = await get('/settings')
  check(settings.status === 301 || settings.status === 308, `/settings redirects permanently (got ${settings.status})`)
  check(settings.headers.get('location') === '/how-it-works', '/settings redirects directly to /how-it-works')

  for (const link of [...links].sort()) {
    const { status } = await get(link)
    check(status === 200, `internal link ${link} -> 200 (got ${status})`)
  }

  const signals = JSON.parse((await get('/api/signals')).text)
  check(Array.isArray(signals.signals) && signals.signals.length > 0, 'GET /api/signals returns signals without a database')

  const events = JSON.parse((await get('/api/markets/predictions')).text)
  check(Array.isArray(events.events) && events.events.length > 0, 'GET /api/markets/predictions returns events')

  const portfolio = JSON.parse((await get('/api/portfolio')).text)
  check(portfolio.portfolio?.id === 'preview' && portfolio.portfolio.cash === 100000, 'GET /api/portfolio returns the untouched preview portfolio')

  const mappings = JSON.parse((await get('/api/mappings')).text)
  check(Array.isArray(mappings.mappings) && mappings.mappings.length > 0, 'GET /api/mappings returns seed mappings')

  const json = { method: 'POST', headers: { 'content-type': 'application/json' } }
  const trade = await get('/api/portfolio/trade', {
    ...json,
    body: JSON.stringify({ portfolioId: 'preview', ticker: 'TLT', side: 'buy', quantity: 1, price: 1, type: 'asset' })
  })
  check(trade.status === 403, `POST /api/portfolio/trade refused (got ${trade.status})`)
  const mapPost = await get('/api/mappings', {
    ...json,
    body: JSON.stringify({ eventPattern: 'x', assets: [{ ticker: 'TLT', direction: 'positive' }] })
  })
  check(mapPost.status === 403, `POST /api/mappings refused (got ${mapPost.status})`)
  const seed = await get('/api/mappings/seed', { method: 'POST' })
  check(seed.status === 403, `POST /api/mappings/seed refused (got ${seed.status})`)

  const version = JSON.parse((await get('/version.json')).text)
  check(typeof version.commit === 'string' && version.commit.length > 0, `/version.json names a commit (${version.commit})`)

  check((await get('/robots.txt')).status === 200, '/robots.txt -> 200')
  const sitemap = await get('/sitemap.xml')
  check(
    sitemap.status === 200 &&
      sitemap.text.includes('https://consensusarb.com/how-it-works') &&
      !sitemap.text.includes('https://consensusarb.com/settings'),
    '/sitemap.xml lists /how-it-works and omits /settings'
  )
  check((await get('/does-not-exist')).status === 404, 'unknown path -> 404')
} catch (err) {
  failures.push(String(err))
  console.error(err)
} finally {
  try {
    process.kill(-server.pid, 'SIGTERM')
  } catch {
    server.kill('SIGTERM')
  }
}

console.log(`\n${passed} passed, ${failures.length} failed`)
if (failures.length) console.log(serverLog.slice(-4000))
process.exit(failures.length ? 1 : 0)
