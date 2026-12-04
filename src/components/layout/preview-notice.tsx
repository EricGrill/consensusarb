import Link from 'next/link'

/** Site-wide notice: the public deployment shows simulated data and cannot trade. */
export function PreviewNotice() {
  return (
    <div
      role="note"
      className="border-b border-[var(--warning)] bg-[var(--warning-light)] px-4 py-2 text-sm text-[var(--foreground)] md:px-8"
    >
      <strong>Preview with simulated data.</strong> Prices and probabilities are
      sample values, not live markets. Consensusarb places no orders and this is not
      investment advice.{' '}
      <Link href="/how-it-works" className="font-medium underline">
        How it works
      </Link>
    </div>
  )
}
