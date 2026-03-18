<script setup lang="ts">
import type { Deal } from '@/types/deal'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
defineProps<{
  status: Deal['status']
}>()

const statusStyles: Record<Deal['status'], string> = {
  open: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}
const statusKey: Record<Deal['status'], string> = {
  open: 'common.statusOpen',
  approved: 'common.statusApproved',
  rejected: 'common.statusRejected',
}
</script>

<template>
  <div
    class="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium capitalize"
    :class="statusStyles[status]"
  >
    {{ t(statusKey[status]) }}
  </div>
</template>
