// Run against a local production build (docs/analytics.md). Fetch the real
// Google tag but intercept all collection, including beacons from the frame.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = 'http://127.0.0.1:38456'
const id = 'G-MDTPYM58N6'
const loader = 'https://www.googletagmanager.com/gtag/js?id=' + id
const browser = await chromium.launch({ channel: 'chrome' })

async function visit(address, path = '/') {
  const page = await browser.newPage()
  const requests = []
  const views = []
  page.setDefaultTimeout(10000)
  await page.route('**/*', route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin === base && url.pathname !== '/analytics.html' && url.pathname !== '/api/analytics-consent') {
      return route.continue()
    }
    requests.push(req)
    if (url.origin === base) {
      if (url.pathname === '/analytics.html') return route.continue()
      if (address === 'offline') return route.abort()
      return route.continue({ headers: { ...req.headers(), 'x-forwarded-for': address } })
    }
    if (url.href === loader) return route.continue()
    if (url.pathname === '/g/collect') {
      for (const line of (req.postData() || '').split('\n')) {
        const params = new URLSearchParams(url.search + '&' + line)
        if (params.get('en') === 'page_view') views.push(params)
      }
    }
    return route.fulfill({ status: 204 })
  })
  await page.goto(base + path + '?q=privateQuery#privateHash', { referer: base + '/privateReferrer' })
  const prompt = page.getByRole('region', { name: 'Analytics cookies' })
  const external = () => requests.filter(req => !req.url().startsWith(base))
  async function checkViews(...paths) {
    const deadline = Date.now() + 10000
    while (views.length < paths.length && Date.now() < deadline) await page.waitForTimeout(100)
    await page.waitForTimeout(1000)
    assert.equal(external().filter(req => req.url() === loader).length, 1)
    assert.deepEqual(views.map(hit => hit.get('dl')), paths.map(path => 'https://consensusarb.com' + path))
    for (const hit of views) {
      assert.equal(hit.get('tid'), id)
      assert.ok(!hit.get('dr'))
    }
    for (const req of external()) {
      assert.doesNotMatch(JSON.stringify([req.url(), req.postData(), req.headers()]), /private/i)
    }
  }
  return { page, requests, external, prompt, checkViews }
}

try {
  if (process.argv.includes('--off')) {
    const { page, requests } = await visit('8.8.8.8')
    await page.waitForTimeout(1500)
    assert.equal(requests.length, 0)
    assert.equal(await page.getByText('Analytics settings').count(), 0)
    console.log('No ID: no lookup, prompt, frame or tag')
  } else {
    for (const address of ['53.0.0.1', '81.2.69.142', 'unknown', 'offline']) {
      const { page, external, prompt, checkViews } = await visit(address)
      await prompt.waitFor()
      assert.equal(external().length, 0)
      await prompt.getByText('Decline').click()
      await page.reload()
      const settings = page.getByRole('button', { name: 'Analytics settings' })
      await settings.click()
      assert.equal(external().length, 0)
      await prompt.getByText('Accept').click()
      await checkViews('/')
      await settings.click()
      await prompt.getByText('Decline').click()
      await page.locator('iframe[title="Google Analytics"]').waitFor({ state: 'detached' })
      const count = external().length
      await page.reload()
      await page.waitForTimeout(500)
      assert.equal(external().length, count)
      assert.ok(!(await page.context().cookies()).some(cookie => cookie.name.startsWith('_ga')))
      console.log(address, 'opt-in, saved decline, acceptance and withdrawal passed')
      await page.close()
    }
    const { page, checkViews } = await visit('8.8.8.8')
    await checkViews('/')
    await page.getByRole('link', { name: 'Events', exact: true }).click()
    await page.waitForURL(base + '/events')
    await page.evaluate(() => history.replaceState(null, '', '/events?privateQuery#privateHash'))
    await checkViews('/', '/events')
    console.log('US: one view per public path, no URL or referrer leakage')
    const unknown = await visit('8.8.8.8', '/privatePath')
    await unknown.page.waitForTimeout(1000)
    assert.equal(unknown.external().length, 0)
    console.log('Unknown path: no tag')
  }
} finally {
  await browser.close()
}
