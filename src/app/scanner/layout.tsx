import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Alpha Scanner',
  description: 'Gaps between prediction-market odds and asset-implied probabilities (simulated data).',
  alternates: { canonical: '/scanner' }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
