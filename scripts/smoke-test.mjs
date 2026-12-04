// Smoke test for the production build, run after `npm run build`.
//
// Starts `next start` the way the public site runs (no DATABASE_URL, writes off),
// then checks every page, every internal link on those pages, the read-only API,
// that write endpoints refuse, and the metadata routes. It only talks to the
// local server it starts; nothing here calls production or external services.
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'

const PAGES = ['/', '/events', '/scanner', '/portfolio', '/settings']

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
  return { status: res.status, text: await res.text() }
}

try {
  await waitForServer()

  const signals = JSON.parse((await get('/api/signals')).text)
  check(Array.isArray(signals.signals) && signals.signals.length > 0, 'GET /api/signals returns signals without a database')

  const events = JSON.parse((await get('/api/markets/predictions')).text)
  check(Array.isArray(events.events) && events.events.length > 0, 'GET /api/markets/predictions returns events')

  const links = new Set()
  for (const page of PAGES) {
    const { status, text } = await get(page)
    check(status === 200, `GET ${page} -> 200 (got ${status})`)
    check(/<title>[^<]*Consensusarb[^<]*<\/title>/.test(text), `${page} has a Consensusarb <title>`)
    check(/<meta name="description" content="[^"]+"/.test(text), `${page} has a meta description`)
    check(text.includes('Preview with simulated data'), `${page} shows the simulated-data notice`)
    check(!text.includes('Paper Trade'), `${page} offers no Paper Trade button`)

    if (['/', '/events', '/scanner'].includes(page)) {
      const expectedTitle = page === '/scanner' ? signals.signals[0]?.event.title : events.events[0]?.title
      check(text.includes(expectedTitle), `${page} server-renders a seed event title`)
      check(text.includes('How it works') && text.includes('href="/settings"'), `${page} server-renders intro text with a How it works link`)
      check(!text.includes('Loading…') && !text.includes('0 signals'), `${page} server HTML has no loading or zero-signal empty state`)

      const h1 = text.indexOf('<h1')
      const h2 = text.indexOf('<h2')
      const h3 = text.indexOf('<h3')
      check((text.match(/<h1\b/g) || []).length === 1, `${page} has exactly one H1`)
      check(h1 >= 0 && h2 > h1 && (h3 === -1 || h3 > h2), `${page} places H2 before any H3`)
    }

    for (const m of text.matchAll(/href="(\/[^"#]*)"/g)) links.add(m[1])
  }

  for (const link of [...links].sort()) {
    const { status } = await get(link)
    check(status === 200, `internal link ${link} -> 200 (got ${status})`)
  }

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
  check(sitemap.status === 200 && sitemap.text.includes('https://consensusarb.com/scanner'), '/sitemap.xml lists the pages')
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
