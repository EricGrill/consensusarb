import type { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { googleAnalyticsId } from '@/lib/analytics-consent'
import { writesEnabled } from '@/lib/runtime/mode'

export const metadata: Metadata = {
  title: 'Settings',
  description:
    'How the Consensusarb preview works: data sources, signal thresholds, and what it does not do.',
  alternates: { canonical: '/settings' }
}

const SOURCE_URL = 'https://github.com/EricGrill/consensusarb'

export default function SettingsPage() {
  const writes = writesEnabled()
  const analyticsId = googleAnalyticsId(process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID)

  return (
    <div className="min-h-screen">
      <Header title="Settings" subtitle="How this deployment is configured" />
      <div className="p-4 md:p-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>What Consensusarb does</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>
              Prediction markets put a probability on events such as a rate cut. Related
              assets, such as bond funds, also move when traders expect that event.
              Consensusarb maps events to assets, estimates the probability the asset
              moves imply, and lists events where the two disagree.
            </p>
            <p>
              A signal needs a gap of at least 15 percentage points. Confidence starts at
              50% and rises with market volume, the number of mapped assets, and how
              recently the event was updated.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>This deployment</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto,1fr] gap-x-6 gap-y-3 text-sm">
              <dt className="text-[var(--muted)]">Market data</dt>
              <dd>Simulated sample values. Live data feeds are not connected.</dd>
              <dt className="text-[var(--muted)]">Paper trading</dt>
              <dd>{writes ? 'Enabled (local database)' : 'Off. The site is read-only.'}</dd>
              <dt className="text-[var(--muted)]">Real trading</dt>
              <dd>None. Consensusarb has no brokerage or exchange connection.</dd>
              <dt className="text-[var(--muted)]">Accounts</dt>
              <dd>None.</dd>
            </dl>
            {analyticsId && (
              <p className="mt-4 text-sm leading-6">
                Google Analytics uses cookies to count page visits. Page views use public
                page names and addresses without query strings or referring links.
                We check your country locally using{' '}
                <a href="https://db-ip.com/" className="underline" rel="noreferrer">IP geolocation by DB-IP</a>.
                In the EU, UK or when your location is unknown, analytics stays off until
                you accept. You can change your choice in Analytics settings at the bottom of any page.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Not investment advice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>
              Consensusarb is an experiment. Its probabilities come from a simplified
              model applied to sample data, and its trade ideas are model outputs, not
              recommendations. Do not use them to make financial decisions.
            </p>
            <p>
              The source code is public:{' '}
              <a href={SOURCE_URL} className="font-medium text-[var(--primary)] underline">
                github.com/EricGrill/consensusarb
              </a>
              .
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
