import type { Metadata } from 'next'

export const siteName = 'Consensusarb'
export const siteUrl = 'https://consensusarb.com'
export const homeTitle = 'Prediction Market Odds vs Asset-Implied Probability | Consensusarb'
export const siteDescription =
  'Consensusarb compares prediction-market odds with the probabilities implied by related asset prices. Public preview with simulated data; no trading.'

type PageMetadataOptions = {
  title: string
  description: string
  path: '/' | '/events' | '/scanner' | '/portfolio' | '/settings'
}

export function createPageMetadata({ title, description, path }: PageMetadataOptions): Metadata {
  const socialTitle = path === '/' ? title : `${title} | ${siteName}`
  const pageUrl = new URL(path, siteUrl).toString()

  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: pageUrl,
      siteName,
      type: 'website',
      images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: socialTitle }]
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [{ url: '/opengraph-image.png', alt: socialTitle }]
    }
  }
}
