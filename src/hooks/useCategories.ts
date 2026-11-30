import { useEffect, useState } from 'react'
import { listCategories, type CategoryOption } from '../lib/api/products'

const TTL = 60_000
let cache: { at: number; items: CategoryOption[] } | null = null
let inflight: Promise<CategoryOption[]> | null = null

function fetchCategories(force: boolean) {
  if (!force && cache && Date.now() - cache.at < TTL) return Promise.resolve(cache.items)
  if (!inflight) {
    inflight = listCategories()
      .then((items) => { cache = { at: Date.now(), items }; return items })
      .finally(() => { inflight = null })
  }
  return inflight
}

export function useCategories() {
  const [items, setItems] = useState<CategoryOption[]>(cache?.items ?? [])
  const [loading, setLoading] = useState(!cache)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    fetchCategories(tick > 0)
      .then((data) => { if (alive) setItems(data) })
      .catch((err) => { if (alive) setError(err instanceof Error ? err.message : 'Gagal memuat kategori.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [tick])

  return { items, loading, error, reload: () => setTick((t) => t + 1) }
}