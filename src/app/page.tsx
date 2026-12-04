import DashboardPage from '@/components/dashboard'
import { siteDescription, siteName, siteUrl } from '@/lib/metadata'

const organizationId = `${siteUrl}/#organization`

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: siteName,
      url: siteUrl,
      description: siteDescription,
      publisher: { '@id': organizationId }
    },
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: siteName,
      url: siteUrl,
      logo: `${siteUrl}/icon.png`,
      sameAs: ['https://github.com/EricGrill/consensusarb']
    }
  ]
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <DashboardPage />
    </>
  )
}
