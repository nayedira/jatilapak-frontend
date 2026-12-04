import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInfiniteQuery } from '@tanstack/react-query'
import { listProducts, type Product, type PageMeta, type ProductQuery } from '../lib/api/products'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'

export function useProductList(query: ProductQuery) {
  const navigate = useNavigate()
  const key = JSON.stringify(query)

  const q = useInfiniteQuery({
    queryKey: ['products', key],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => listProducts({ ...query, page: pageParam }),
    getNextPageParam: (lastPage) => {
      const m = lastPage.meta
      return m && m.page < m.total_page ? m.page + 1 : undefined
    },
  })

  useEffect(() => {
    if (q.error instanceof ApiError && q.error.httpStatus === 401) {
      authSession.clear()
      navigate('/login', { replace: true })
    }
  }, [q.error, navigate])

  const pages = q.data?.pages
  const items = useMemo<Product[]>(
    () => (pages ? pages.flatMap((p) => p.items ?? []) : []),
    [pages],
  )
  const meta: PageMeta | null = pages && pages.length > 0 ? (pages[pages.length - 1].meta ?? null) : null
  const didYouMean: string | null = pages && pages.length > 0 ? (pages[0].did_you_mean ?? null) : null
  const error = q.error
    ? (q.error instanceof ApiError ? q.error.message : 'Gagal memuat produk. Coba lagi.')
    : ''

  return {
    items,
    meta,
    didYouMean,
    loading: q.isPending,
    loadingMore: q.isFetchingNextPage,
    error,
    hasMore: Boolean(q.hasNextPage),
    loadMore: () => { void q.fetchNextPage() },
  }
}
