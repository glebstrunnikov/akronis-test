<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import type { DealFilters } from '@/types/dealFilters'

defineProps<{
  modelValue: DealFilters
  totalDeals?: number
}>()
const filters = defineModel<DealFilters>({ required: true })

const { t } = useI18n()
const showFilters = ref(false)

const statusOptions = [
  { labelKey: 'common.statusOpen', value: 'open' },
  { labelKey: 'common.statusApproved', value: 'approved' },
  { labelKey: 'common.statusRejected', value: 'rejected' },
] as const

const activeFilterCount = computed(() => {
  const f = filters.value
  let count = 0
  if (f.status?.length) count++
  if (f.amountMin != null || f.amountMax != null) count++
  if (f.dateFrom || f.dateTo) count++
  if (f.accountName) count++
  if (f.dealName) count++
  return count
})

function clearAllFilters() {
  filters.value = {
    search: '',
    status: [],
    amountMin: undefined,
    amountMax: undefined,
    dateFrom: '',
    dateTo: '',
    accountName: '',
    dealName: '',
  }
}
</script>

<template>
  <div>
    <!-- Top bar -->
    <!-- Mobile: flex-wrap → title forces its own row (w-full), search+filter share the next row -->
    <!-- sm+: 3-col grid [1fr auto 1fr] → search is always centered regardless of title width -->
    <div class="flex flex-wrap items-center gap-2 mb-4 sm:grid sm:grid-cols-[1fr_2fr_1fr]">
      <div class="w-full sm:w-auto">
        <h1 class="text-2xl font-bold text-gray-900">
          {{ t('deals.title') + (totalDeals ? ': ' + totalDeals : '') }}
        </h1>
      </div>
      <input
        v-model="filters.search"
        type="text"
        :placeholder="t('deals.searchPlaceholder')"
        class="min-w-0 flex-1 sm:w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
      />
      <div class="shrink-0 sm:flex sm:justify-end">
        <button
          class="flex items-center gap-2 px-3 py-2.5 rounded-md border transition cursor-pointer"
          :class="
            showFilters
              ? 'border-blue-500 text-blue-600 bg-blue-50'
              : 'border-gray-300 text-gray-500 bg-white hover:bg-gray-50'
          "
          @click="showFilters = !showFilters"
        >
          <span class="text-sm font-medium">{{ t('filters.title') }}</span>
          <span
            v-if="activeFilterCount > 0"
            class="inline-flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-blue-500 text-white"
            >{{ activeFilterCount }}</span
          >
          <font-awesome-icon
            :icon="['fas', showFilters ? 'chevron-up' : 'chevron-down']"
            class="text-xs"
          />
        </button>
      </div>
    </div>

    <!-- Filters panel -->
    <div
      v-show="showFilters"
      class="xs:border xs:border-gray-200 rounded-lg xs:bg-gray-50 xs:p-4 mb-6"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <!-- Status -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">{{
            t('filters.status')
          }}</label>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="status in statusOptions"
              :key="status.value"
              class="flex items-center gap-1.5 cursor-pointer text-sm"
            >
              <input
                type="checkbox"
                :value="status.value"
                v-model="filters.status"
                class="accent-blue-500"
              />
              {{ t(status.labelKey) }}
            </label>
          </div>
        </div>

        <!-- Amount range -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">{{
            t('filters.amount')
          }}</label>
          <div class="flex items-center gap-2">
            <input
              v-model="filters.amountMin"
              type="number"
              :placeholder="t('filters.min')"
              min="0"
              @input="filters.amountMin = (filters.amountMin ?? 0) < 0 ? 0 : filters.amountMin"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span class="text-gray-400 text-sm">–</span>
            <input
              v-model="filters.amountMax"
              type="number"
              :placeholder="t('filters.max')"
              min="0"
              @input="filters.amountMax = (filters.amountMax ?? 0) < 0 ? 0 : filters.amountMax"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Date range -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">{{
            t('filters.createdDate')
          }}</label>
          <div class="flex items-center gap-1 sm:gap-2">
            <input
              v-model="filters.dateFrom"
              type="date"
              class="w-full border border-gray-300 rounded-md px-1 sm:px-2 py-1 sm:py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span class="text-gray-400 text-sm">–</span>
            <input
              v-model="filters.dateTo"
              type="date"
              class="w-full border border-gray-300 rounded-md px-1 sm:px-2 py-1 sm:py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Account Name -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">{{
            t('filters.accountName')
          }}</label>
          <input
            v-model="filters.accountName"
            type="text"
            :placeholder="t('filters.containsPlaceholder')"
            class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <!-- Deal Name -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">{{
            t('filters.dealName')
          }}</label>
          <input
            v-model="filters.dealName"
            type="text"
            :placeholder="t('filters.containsPlaceholder')"
            class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <!-- Clear all -->
        <div class="flex items-end">
          <button
            :disabled="activeFilterCount === 0"
            class="px-4 py-1.5 text-sm rounded-md border border-red-300 text-red-500 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            @click="clearAllFilters"
          >
            {{ t('filters.clearAll') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
