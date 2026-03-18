<script setup lang="ts">
import { dollarize } from '@/util/dollarize'
import { getTimeOrDate } from '@/util/dateTimeUtils'
import { useNow } from '@/composables/useNow'
import { computed } from 'vue'
import { useMainStore } from '@/store/main'
import { useI18n } from 'vue-i18n'
import type { Deal } from '@/types/deal'
import StatusBadge from '@/components/ui/StatusBadge.vue'

const props = defineProps<{
  deal: Deal
}>()
const store = useMainStore()
const { t } = useI18n()
const now = useNow()
const timeLabel = computed(() => {
  now.value
  return getTimeOrDate(props.deal.createdAt)
})
</script>

<template>
  <RouterLink
    :to="{ name: 'deal-detail', params: { dealId: props.deal.id } }"
    class="w-full rounded-xl border border-gray-200 bg-white px-6 py-4 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center gap-4"
  >
    <div class="flex-1 min-w-0">
      <p v-if="store.showUserMeta" class="text-xs font-mono text-gray-400 mb-0.5">
        {{ props.deal.userName }}
      </p>
      <h3 class="text-base font-semibold text-gray-900 truncate">{{ props.deal.title }}</h3>
    </div>

    <div class="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
      <div class="text-xs text-gray-400 whitespace-nowrap">
        {{ t('deal.created') }}
        {{ timeLabel }}
      </div>
      <StatusBadge :status="props.deal.status" />
      <div class="text-lg font-bold text-gray-800">{{ dollarize(props.deal.amount) }}</div>
    </div>
  </RouterLink>
</template>
