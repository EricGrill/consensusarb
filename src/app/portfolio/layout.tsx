import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'The Consensusarb paper portfolio. The public preview starts and stays at $100,000 in simulated cash.',
  alternates: { canonical: '/portfolio' },
  robots: { index: false }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
