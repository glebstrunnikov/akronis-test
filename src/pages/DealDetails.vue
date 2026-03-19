<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { useDealById } from '@/api/deals-frontend'
import { dollarize } from '@/util/dollarize'
import { getRelativeDate, getTime } from '@/util/dateTimeUtils'
import { useMainStore } from '@/store/main'
import { useNow } from '@/composables/useNow'
import PageLoader from '@/components/ui/PageLoader.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { AI_READY, summarizeDeal } from '@/api/openai'

const route = useRoute()
const { t } = useI18n()
const dealId = computed(() => route.params.dealId as string)
const store = useMainStore()
const now = useNow()

const { data, isLoading, isError, error } = useDealById(dealId)

const isNotFound = computed(() => isError.value && error.value?.message.includes('not found'))

const createdTime = computed(() => {
  now.value
  return data.value ? getTime(data.value.createdAt) : ''
})
const createdDate = computed(() => {
  now.value
  return data.value ? getRelativeDate(data.value.createdAt) : ''
})
const updatedTime = computed(() => {
  now.value
  return data.value ? getTime(data.value.updatedAt) : ''
})
const updatedDate = computed(() => {
  now.value
  return data.value ? getRelativeDate(data.value.updatedAt) : ''
})

const summaryEnabled = computed(() => AI_READY && !!data.value?.description)

const {
  data: aiSummary,
  isFetching: isAiLoading,
  refetch: triggerSummary,
} = useQuery({
  queryKey: computed(() => ['ai-summary', data.value?.description ?? '']),
  queryFn: () => summarizeDeal(data.value!.description!),
  enabled: false,
  staleTime: Infinity,
  retry: false,
  throwOnError: false,
})

async function handleSummarize() {
  if (!summaryEnabled.value) return
  store.aiError = false
  const result = await triggerSummary()
  if (result.error) store.aiError = true
}
</script>

<template>
  <div class="py-10">
    <div class="mx-auto sm:w-4/5 md:w-2/3">
      <RouterLink
        to="/deals"
        class="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors mb-4"
      >
        <span class="text-base">←</span>
        {{ t('deal.backToList') }}
      </RouterLink>
      <PageLoader v-if="isLoading" :message="t('deal.loading')" />
      <div v-else-if="isNotFound" class="text-center text-gray-500 mt-20">
        {{ t('deal.notFound') }}
      </div>
      <div v-else-if="!data" class="text-center text-red-400 mt-20">
        {{ t('deal.errorRetrying') }}
      </div>
      <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 xs:p-8">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-900 mb-2">{{ data.title }}</h1>
          <StatusBadge :status="data.status" />
        </div>

        <div class="text-xs text-gray-400 mb-6">{{ t('deal.user') }} {{ data.userName }}</div>

        <button
          v-if="AI_READY && data.description"
          :disabled="isAiLoading"
          class="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-lg text-sm font-medium bg-linear-to-r from-blue-500 to-violet-500 text-white hover:from-blue-600 hover:to-violet-600 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
          @click="handleSummarize"
        >
          <font-awesome-icon :icon="['fas', 'wand-magic-sparkles']" />
          {{ isAiLoading ? t('deal.summarizing') : t('deal.summarize') }}
        </button>

        <div v-if="aiSummary" class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div class="flex items-center gap-2 mb-2">
            <font-awesome-icon :icon="['fas', 'wand-magic-sparkles']" class="text-blue-500" />
            <span class="font-semibold text-blue-800 text-sm">{{ t('deal.aiSummary') }}</span>
          </div>
          <p class="text-gray-700 text-sm leading-relaxed mb-3">{{ aiSummary }}</p>
          <p class="text-xs text-gray-400 italic">{{ t('deal.aiDisclaimer') }}</p>
        </div>

        <p v-if="data.description" class="text-gray-600 leading-relaxed mb-4">
          {{ data.description }}
        </p>
        <p v-else class="text-gray-400 italic mb-4">{{ t('deal.noDescription') }}</p>

        <div
          class="border-t border-gray-100 pt-6 grid grid-cols-2 gap-6 sm:flex sm:justify-between"
        >
          <div class="col-span-2 sm:col-span-1">
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">
              {{ t('deal.amount') }}
            </div>
            <div class="text-xl font-bold text-gray-900">{{ dollarize(data.amount) }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">
              {{ t('deal.created') }}
            </div>
            <div class="text-base text-gray-700">{{ createdTime }}</div>
            <div class="text-base text-gray-700">{{ createdDate }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 uppercase tracking-wide mb-1">
              {{ t('deal.updated') }}
            </div>
            <div class="text-base text-gray-700">{{ updatedTime }}</div>
            <div class="text-base text-gray-700">{{ updatedDate }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
