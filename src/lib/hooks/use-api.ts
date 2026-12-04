'use client'

import { useCallback, useEffect, useState } from 'react'

/** Fetches a JSON API route on mount, with a refresh function and error state. */
export function useApi<T>(url: string, initialData?: T) {
  const [data, setData] = useState<T | null>(initialData ?? null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(initialData === undefined)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      setData((await res.json()) as T)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setIsLoading(false)
    }
  }, [url])

  useEffect(() => {
    load()
  }, [load])

  return { data, error, isLoading, reload: load }
}
