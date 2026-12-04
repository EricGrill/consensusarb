import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: 'Events',
  description: 'Prediction-market events tracked by the Consensusarb preview (simulated data).',
  path: '/events'
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
