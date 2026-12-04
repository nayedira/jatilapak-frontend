import { useQuery } from '@tanstack/react-query'
import { listCategories, type CategoryOption } from '../lib/api/products'

export function useCategories() {
  const q = useQuery<CategoryOption[]>({
    queryKey: ['categories'],
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  })

  return {
    items: q.data ?? [],
    loading: q.isPending,
    error: q.error ? (q.error instanceof Error ? q.error.message : 'Gagal memuat kategori.') : '',
    reload: () => { void q.refetch() },
  }
}
