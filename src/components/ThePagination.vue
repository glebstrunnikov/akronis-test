<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const props = defineProps<{
  currentPage: number
  totalPages: number
}>()

const emit = defineEmits<{
  (e: 'update:currentPage', page: number): void
}>()

function go(page: number) {
  if (page < 1 || page > props.totalPages) return
  emit('update:currentPage', page)
}
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 mt-10">
    <button
      @click="go(currentPage - 1)"
      :disabled="currentPage === 1"
      class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
    >
      ←
    </button>

    <span class="text-sm text-gray-600 min-w-[6rem] text-center">
      {{ t('pagination.pageOf', { current: currentPage, total: totalPages }) }}
    </span>

    <button
      @click="go(currentPage + 1)"
      :disabled="currentPage === totalPages"
      class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50 transition-colors"
    >
      →
    </button>
  </div>
</template>
