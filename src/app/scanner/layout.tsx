import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: 'Alpha Scanner',
  description: 'Gaps between prediction-market odds and asset-implied probabilities (simulated data).',
  path: '/scanner'
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
