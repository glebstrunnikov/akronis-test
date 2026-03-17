import type { Deal } from '../types/deal'
import type { DealFilters, FetchDealsParams } from '@/types/dealFilters'
import { useQuery } from '@tanstack/vue-query'
import { fetchDeals, fetchDealById } from '@/api/deals-backend'
import { computed, type Ref } from 'vue'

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
  return useQuery({
    queryKey: computed(() => ['deals', params.value]),
    queryFn: async () => {
      const res = await fetchDeals(params.value)
      return { ...res, data: deduplicateDeals(res.data) }
    },
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })
}

export function useDealById(dealId: Ref<string>) {
  return useQuery({
    queryKey: computed(() => ['deal', dealId.value]),
    queryFn: () => fetchDealById(dealId.value),
    enabled: computed(() => !!dealId.value),
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })
}
