<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDealById } from '@/api/deals-frontend'
import type { Deal } from '@/types/deal'
import { dollarize } from '@/util/dollarize'
import { getRelativeDate, getTime } from '@/util/dateTimeUtils'
import PageLoader from '@/components/ui/PageLoader.vue'

const route = useRoute()
const dealId = computed(() => route.params.dealId as string)

const { data: deal, isLoading, isError, error } = useDealById(dealId)
const isNotFound = computed(() => isError.value && error.value?.message.includes('not found'))
const isTransientError = computed(() => isError.value && !isNotFound.value)

function statusClass(status: Deal['status']): string {
  return {
    open: 'bg-blue-100 text-blue-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }[status]
}
</script>

<template>
  <div class="py-10">
    <div class="mx-auto w-2/3">
      <PageLoader v-if="isLoading" message="Loading deal..." />
      <!-- transient: keep showing stale data + a soft banner if available, else a retry message -->
      <div v-else-if="isTransientError && !deal" class="text-center text-gray-500 mt-20">
        Something went wrong. Retrying...
      </div>
      <div v-else-if="isNotFound" class="text-center text-gray-500 mt-20">Deal not found.</div>
      <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-900 mb-2">{{ deal.title }}</h1>
          <span
            :class="statusClass(deal.status)"
            class="text-sm font-medium px-3 py-1 rounded-full"
          >
            {{ deal.status }}
          </span>
        </div>

        <div class="text-xs text-gray-400 mb-6">User: {{ deal.userId }}</div>

        <p v-if="deal.description" class="text-gray-600 leading-relaxed mb-8">
          {{ deal.description }}
        </p>
        <p v-else class="text-gray-400 italic mb-8">No description provided.</p>

        <div class="border-t border-gray-100 pt-6 flex justify-between">
          <div>
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">Amount</div>
            <div class="text-xl font-bold text-gray-900">{{ dollarize(deal.amount) }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">Created</div>
            <div class="text-base text-gray-700">{{ getTime(deal.createdAt) }}</div>
            <div class="text-base text-gray-700">{{ getRelativeDate(deal.createdAt) }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">Updated</div>
            <div class="text-base text-gray-700">{{ getTime(deal.updatedAt) }}</div>
            <div class="text-base text-gray-700">{{ getRelativeDate(deal.updatedAt) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
