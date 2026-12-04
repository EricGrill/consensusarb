import { createPageMetadata } from '@/lib/metadata'

export const metadata = createPageMetadata({
  title: 'Portfolio',
  description: 'The Consensusarb paper portfolio. The public preview starts and stays at $100,000 in simulated cash.',
  path: '/portfolio'
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
