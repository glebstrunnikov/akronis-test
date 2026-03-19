import type { Deal } from '../types/deal'
import type { FetchDealsParams } from '@/types/dealFilters'
import { useQuery } from '@tanstack/vue-query'
import { fetchDeals, fetchDealById, fetchDealSummaryById } from '@/api/deals-backend'
import { computed, type Ref } from 'vue'
import { useMainStore } from '@/store/main'

const TIMEOUT_MS = 8000

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
  ])
}

function deduplicateDeals(deals: Deal[]): Deal[] {
  const map = new Map<string, Deal>()
  for (const deal of deals) {
    const existing = map.get(deal.id)
    if (!existing || deal.updatedAt > existing.updatedAt) {
      map.set(deal.id, deal)
    }
  }
  return [...map.values()]
}

export function useDeals(params: Ref<FetchDealsParams>) {
  const store = useMainStore()
  return useQuery({
    queryKey: computed(() => ['deals', params.value]),
    queryFn: async () => {
      try {
        const res = await withTimeout(fetchDeals(params.value))
        store.requestInfo.consecutiveErrorCount = 0
        store.requestInfo.lastErrorType = null
        return { ...res, data: deduplicateDeals(res.data) }
      } catch (err) {
        const isTimeout = err instanceof Error && err.message === 'timeout'
        store.requestInfo.consecutiveErrorCount++
        store.requestInfo.lastErrorType = isTimeout ? 'timeout' : 'server_error'
        throw err
      }
    },
    enabled: computed(() => !!store.user),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })
}

export function useDealById(dealId: Ref<string>) {
  const store = useMainStore()
  return useQuery({
    queryKey: computed(() => ['deal', dealId.value]),
    queryFn: async () => {
      try {
        const res = await withTimeout(fetchDealById(dealId.value, store.user!.id))
        store.requestInfo.consecutiveErrorCount = 0
        store.requestInfo.lastErrorType = null
        return res
      } catch (err) {
        const isTimeout = err instanceof Error && err.message === 'timeout'
        store.requestInfo.consecutiveErrorCount++
        store.requestInfo.lastErrorType = isTimeout ? 'timeout' : 'server_error'
        throw err
      }
    },
    enabled: computed(() => !!dealId.value && !!store.user),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })
}

export function useDealSummary(dealId: Ref<string>) {
  return useQuery({
    queryKey: computed(() => ['ai-summary', dealId.value]),
    queryFn: () => fetchDealSummaryById(dealId.value),
    enabled: false,
    staleTime: Infinity,
    retry: false,
    throwOnError: false,
  })
}
