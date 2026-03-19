<script setup lang="ts">
import router from '@/router'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDeals } from '@/api/deals-frontend'
import { useI18n } from 'vue-i18n'
import { useMainStore } from '@/store/main'
import { refDebounced } from '@vueuse/core'
import type { DealFilters, FetchDealsParams } from '@/types/dealFilters'
import DealCard from '@/components/ui/DealCard.vue'
import ThePagination from '@/components/ThePagination.vue'
import SearchFilterPanel from '@/components/SearchFilterPanel.vue'
import PageLoader from '@/components/ui/PageLoader.vue'
const route = useRoute()
const { t } = useI18n()
const store = useMainStore()
const page = computed(() => Number(route.query.page) || 1)
const pageSize = 10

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
    search: filters.value.search?.trim().toLowerCase() || undefined,
    accountName: filters.value.accountName?.trim().toLowerCase() || undefined,
    dealName: filters.value.dealName?.trim().toLowerCase() || undefined,
  }
})
const debouncedParams = refDebounced(params, 300)

const { data: queryData, isLoading, isError } = useDeals(debouncedParams)
const deals = computed(() => queryData.value?.data ?? [])
const totalDeals = computed(() => queryData.value?.total ?? 0)
const totalPages = computed(() => {
  return Math.ceil(totalDeals.value / pageSize)
})

const currentPage = computed({
  get: () => Number(route.query.page) || 1,
  set: (page) => router.replace({ query: { ...route.query, page: page === 1 ? undefined : page } }),
})

watch(filters, resetToFirstPage, { deep: true })

// for edge case when fiters don't change, but the backend mutation deletes smth and current page becomes empty
watch([deals, isLoading], () => {
  if (isLoading.value) return
  if (deals.value.length === 0 && page.value > 1) {
    resetToFirstPage()
  }
})
</script>

<template>
  <div class="max-w-5xl mx-auto sm:px-4 py-2 sm:py-8 space-y-3">
    <SearchFilterPanel v-model="filters" :totalDeals="totalDeals" />
    <PageLoader v-if="isLoading" :message="t('deals.loading')" />
    <template v-else>
      <!-- Query errored and we never got data -->
      <div v-if="isError && !queryData" class="py-20 text-center text-sm">
        <p class="text-red-400">{{ t('deals.errorRetrying') }}</p>
      </div>
      <!-- Got a response, but it's empty -->
      <div v-else-if="deals.length === 0" class="py-20 text-center text-gray-400 text-sm">
        {{ t('deals.noDeals') }}
      </div>
      <template v-else>
        <DealCard v-for="deal in deals" :key="deal.id" :deal="deal" />
        <ThePagination v-model:currentPage="currentPage" :totalPages="totalPages" />
      </template>
    </template>
  </div>
</template>
