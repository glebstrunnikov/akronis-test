<script setup lang="ts">
import { ref, computed } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import type { DealFilters } from '@/types/dealFilters'
const filters = defineModel<DealFilters>({ required: true })

const showFilters = ref(false)

const statusOptions = [
  { label: 'Open', value: 'open' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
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
    <div class="flex justify-between items-center mb-4">
      <div><h1 class="text-2xl font-bold text-gray-900">Deals</h1></div>
      <div>
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search by title or user..."
          class="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>
      <button
        class="flex items-center gap-2 px-3 py-2 rounded-md border transition"
        :class="
          showFilters
            ? 'border-blue-500 text-blue-600 bg-blue-50'
            : 'border-gray-300 text-gray-500 bg-white hover:bg-gray-50'
        "
        @click="showFilters = !showFilters"
      >
        <span class="text-sm font-medium">Filters</span>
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

    <!-- Filters panel -->
    <div v-show="showFilters" class="border border-gray-200 rounded-lg bg-gray-50 p-4 mb-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- Status -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2"
            >Status</label
          >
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
              {{ status.label }}
            </label>
          </div>
        </div>

        <!-- Amount range -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2"
            >Amount</label
          >
          <div class="flex items-center gap-2">
            <input
              v-model="filters.amountMin"
              type="number"
              placeholder="Min"
              min="0"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span class="text-gray-400 text-sm">–</span>
            <input
              v-model="filters.amountMax"
              type="number"
              placeholder="Max"
              min="0"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Date range -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2"
            >Created Date</label
          >
          <div class="flex items-center gap-2">
            <input
              v-model="filters.dateFrom"
              type="date"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span class="text-gray-400 text-sm">–</span>
            <input
              v-model="filters.dateTo"
              type="date"
              class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Account Name -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2"
            >Account Name</label
          >
          <input
            v-model="filters.accountName"
            type="text"
            placeholder="Contains..."
            class="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <!-- Deal Name -->
        <div>
          <label class="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2"
            >Deal Name</label
          >
          <input
            v-model="filters.dealName"
            type="text"
            placeholder="Contains..."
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
            Clear All Filters
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
