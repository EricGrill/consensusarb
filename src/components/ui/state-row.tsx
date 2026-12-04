import { TableRow, TableCell } from './table'

/** A single full-width table row for loading, error and empty states. */
export function StateRow({
  colSpan,
  isLoading,
  error,
  empty
}: {
  colSpan: number
  isLoading: boolean
  error: string | null
  empty: string
}) {
  const text = isLoading ? 'Loading…' : error ? `Could not load data: ${error}` : empty
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="text-center text-[var(--muted)]">
        {text}
      </TableCell>
    </TableRow>
  )
}
