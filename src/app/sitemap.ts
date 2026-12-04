import type { MetadataRoute } from 'next'
import { navigation } from '@/lib/navigation'

export default function sitemap(): MetadataRoute.Sitemap {
  return navigation.map((item) => ({
    url: `https://consensusarb.com${item.href === '/' ? '' : item.href}`
  }))
}
