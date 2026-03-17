<script setup lang="ts">
import type { Deal } from '@/types/deal'
import { dollarize } from '@/util/dollarize'
import { getTimeOrDate } from '@/util/dateTimeUtils'
import { useNow } from '@/composables/useNow'
import { computed } from 'vue'

const props = defineProps<{
  deal: Deal
}>()

const now = useNow()
const timeLabel = computed(() => {
  now.value
  return getTimeOrDate(props.deal.createdAt)
})

const statusStyles: Record<Deal['status'], string> = {
  open: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}
</script>

<template>
  <RouterLink
    :to="{ name: 'deal-detail', params: { dealId: props.deal.id } }"
    class="w-full rounded-xl border border-gray-200 bg-white px-6 py-4 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center gap-4"
  >
    <div class="flex-1 min-w-0">
      <p class="text-xs font-mono text-gray-400 mb-0.5">{{ props.deal.userName }}</p>
      <h3 class="text-base font-semibold text-gray-900 truncate">{{ props.deal.title }}</h3>
    </div>

    <div class="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
      <span class="text-xs text-gray-400 whitespace-nowrap">
        Created
        {{ timeLabel }}
      </span>

      <span
        class="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium capitalize"
        :class="statusStyles[props.deal.status]"
      >
        {{ props.deal.status }}
      </span>
      <span class="text-lg font-bold text-gray-800">{{ dollarize(props.deal.amount) }}</span>
    </div>
  </RouterLink>
</template>
