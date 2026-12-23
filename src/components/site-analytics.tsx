'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { navigation } from '@/lib/navigation'

const consentKey = 'consensusarb.analytics.v1'
type Choice = 'accepted' | 'declined'
type Consent = Choice | 'checking' | 'required' | 'optional'

function savedChoice() {
  try {
    const value = localStorage.getItem(consentKey)
    if (value === 'accepted' || value === 'declined') return value
  } catch { /* Storage blocked. Ask again on the next visit. */ }
}

async function resolveConsent(signal: AbortSignal): Promise<Consent> {
  const saved = savedChoice()
  if (saved) return saved
  try {
    const response = await fetch('/api/analytics-consent', {
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal
    })
    if (response.ok && (await response.json()).required === false) return 'optional'
  } catch { /* Unknown locations require consent. */ }
  return 'required'
}

function clearCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0]
    if (name !== '_ga' && !name.startsWith('_ga_')) continue
    const expired = `${name}=; Max-Age=0; Path=/`
    document.cookie = expired
    document.cookie = `${expired}; Domain=${location.hostname}`
  }
}

export function SiteAnalytics({ id }: { id: string }) {
  const [consent, setConsent] = useState<Consent>('checking')
  const [editing, setEditing] = useState(false)
  const pathname = usePathname()
  const page = navigation.find(item => item.href === pathname)
  const allowed = consent === 'accepted' || consent === 'optional'

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    let active = true
    void resolveConsent(controller.signal).then(result => {
      if (active) setConsent(savedChoice() ?? result)
    }).finally(() => window.clearTimeout(timeout))

    function sync(event: StorageEvent) {
      if (event.key !== consentKey && event.key !== null) return
      active = false
      setConsent(savedChoice() ?? 'required')
      setEditing(false)
    }
    window.addEventListener('storage', sync)
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    if (consent === 'declined' || consent === 'required') {
      try { clearCookies() } catch { /* Cookies blocked by the browser. */ }
    }
  }, [consent])

  function choose(choice: Choice) {
    try { localStorage.setItem(consentKey, choice) } catch { /* Keep the in-memory choice. */ }
    setConsent(choice)
    setEditing(false)
  }

  return (
    <>
      <footer className="px-4 py-5 text-center text-sm">
        <button type="button" className="cursor-pointer underline" disabled={consent === 'checking'}
          onClick={() => setEditing(true)}>
          Analytics settings
        </button>
      </footer>
      {(consent === 'required' || editing) && (
        <section aria-label="Analytics cookies"
          className="card fixed inset-x-3 bottom-3 z-50 mx-auto max-w-lg space-y-3 p-5 text-sm shadow-lg md:left-64">
          <p>May we use Google Analytics cookies to count page visits? You can use the whole site either way and change your choice in Analytics settings.</p>
          <div className="flex gap-3">
            <button type="button" className="flex-1 cursor-pointer rounded-md border py-2" onClick={() => choose('accepted')}>Accept</button>
            <button type="button" className="flex-1 cursor-pointer rounded-md border py-2" onClick={() => choose('declined')}>Decline</button>
          </div>
        </section>
      )}
      {allowed && page && <PageViews id={id} page={page} />}
    </>
  )
}

type AnalyticsWindow = Window & { dataLayer?: unknown[], lastPage?: string }

// Keep gtag in a fixed, referrer-free document. Automatic history, form and
// click listeners there never see the application's URLs or inputs. Removing
// the frame on withdrawal also stops the loaded script.
function PageViews({ id, page }: { id: string, page: (typeof navigation)[number] }) {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)

  useEffect(() => {
    const target: AnalyticsWindow | null | undefined = frame?.contentWindow
    if (!target || target.lastPage === page.href) return

    const first = !target.dataLayer
    const layer = (target.dataLayer ??= [])
    const gtag: (...args: unknown[]) => void = function () {
      // gtag.js expects Arguments objects in the data layer.
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments)
    }

    const fields = {
      page_location: `https://consensusarb.com${page.href}`,
      page_title: page.name,
      page_referrer: ''
    }
    const options = {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    }
    gtag('set', { ...options, ...fields })
    if (first) {
      gtag('js', new Date())
      gtag('config', id, options)
    }
    gtag('event', 'page_view', { ...fields, send_to: id })
    target.lastPage = page.href
    if (first) {
      const script = target.document.createElement('script')
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
      target.document.head.append(script)
    }
  }, [frame, id, page])

  return <iframe hidden title="Google Analytics" src="/analytics.html" referrerPolicy="no-referrer"
    onLoad={event => setFrame(event.currentTarget)} />
}
