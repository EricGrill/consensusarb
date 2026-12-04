import type { MetadataRoute } from 'next'
import { navigation } from '@/lib/navigation'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = process.env.CI_COMMIT_TIMESTAMP ?? '2026-12-04'

  return navigation
    .filter((item) => item.href !== '/portfolio')
    .map((item) => ({
      url: `https://consensusarb.com${item.href === '/' ? '' : item.href}`,
      lastModified
    }))
}
