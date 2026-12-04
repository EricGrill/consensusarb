import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Prediction-market events tracked by the Consensusarb preview (simulated data).',
  alternates: { canonical: '/events' }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
