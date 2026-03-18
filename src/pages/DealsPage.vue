<script setup lang="ts">
import router from '@/router'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDeals } from '@/api/deals-frontend'
import { useMainStore } from '@/store/main'
import { refDebounced } from '@vueuse/core'
import type { DealFilters, FetchDealsParams } from '@/types/dealFilters'
import DealCard from '@/components/ui/DealCard.vue'
import ThePagination from '@/components/ThePagination.vue'
import SearchFilterPanel from '@/components/SearchFilterPanel.vue'
import PageLoader from '@/components/ui/PageLoader.vue'
const route = useRoute()
const store = useMainStore()
const page = computed(() => Number(route.query.page) || 1)
const pageSize = 10
const hasInitiallyLoaded = ref(false)

function resetToFirstPage() {
  router.replace({ query: { ...route.query, page: undefined } })
}

const filters = ref<DealFilters>({
  search: '',
  status: [],
  amountMin: undefined,
  amountMax: undefined,
  dateFrom: '',
  dateTo: '',
  accountName: '',
  dealName: '',
})

const params = computed((): FetchDealsParams => {
  return {
    ...filters.value,
    page: page.value,
    pageSize,
    userId: store.user?.id!,
    accountName: filters.value.accountName?.trim().toLowerCase() || undefined,
    dealName: filters.value.dealName?.trim().toLowerCase() || undefined,
  }
})
const debouncedParams = refDebounced(params, 300)

const { data: queryData, isLoading, isPending, isFetching, isError } = useDeals(debouncedParams)
const deals = computed(() => queryData.value?.data ?? [])
const totalPages = computed(() => {
  const total = queryData.value?.total ?? 0
  return Math.ceil(total / pageSize)
})

const currentPage = computed({
  get: () => Number(route.query.page) || 1,
  set: (page) => router.replace({ query: { ...route.query, page: page === 1 ? undefined : page } }),
})

watch(filters, resetToFirstPage, { deep: true })

watch(isFetching, (fetching) => {
  if (!fetching && !hasInitiallyLoaded.value) {
    hasInitiallyLoaded.value = true
  }
})

// for edge case when fiters don't change, but the backend mutation deletes smth and current page becomes empty
watch([deals, isLoading], () => {
  if (isLoading.value) return
  if (deals.value.length === 0 && page.value > 1) {
    resetToFirstPage()
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-8 space-y-3">
    <SearchFilterPanel v-model="filters" />
    <PageLoader v-if="!hasInitiallyLoaded && isFetching" message="Loading deals..." />
    <template v-else-if="hasInitiallyLoaded">
      <!-- Never received any data — error / timeout, retrying silently -->
      <div v-if="!queryData && deals.length === 0" class="py-20 text-center text-sm space-y-2">
        <p class="text-red-400">Unable to load deals. Retrying in the background…</p>
        <p v-if="isFetching" class="text-gray-400 text-xs">Fetching…</p>
      </div>
      <!-- Got data, but nothing matches filters -->
      <div v-else-if="deals.length === 0" class="py-20 text-center text-gray-400 text-sm">
        No deals found. Please try widening your filters.
      </div>
      <template v-else>
        <DealCard v-for="deal in deals" :key="deal.id" :deal="deal" />
        <ThePagination v-model:currentPage="currentPage" :totalPages="totalPages" />
      </template>
    </template>
  </div>
</template>
