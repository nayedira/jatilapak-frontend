import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/client'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 menit: pindah tab instan tanpa skeleton ulang
      gcTime: 10 * 60_000, // simpan cache di memori selama 10 menit
      refetchOnWindowFocus: true,
      retry(failureCount, error) {
        if (error instanceof ApiError && [401, 403, 404].includes(error.httpStatus)) {
          return false
        }
        return failureCount < 1
      },
    },
  },
})

if (typeof window !== 'undefined') {
  window.addEventListener('jl:auth-clear', () => {
    queryClient.clear()
  })
}
