<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useQueryClient } from '@tanstack/vue-query'
import { useMainStore } from '@/store/main'
import { setLocaleCookie } from '@/i18n'
import { AI_ENABLED, AI_READY } from '@/api/openai'

const { t, locale } = useI18n()
const store = useMainStore()
const queryClient = useQueryClient()

const showError = computed(() => store.requestInfo.consecutiveErrorCount >= 1)
const errorMessage = computed(() =>
  store.requestInfo.lastErrorType === 'timeout'
    ? t('header.errorTimeout')
    : t('header.errorGeneric'),
)

const router = useRouter()

function handleRefresh() {
  queryClient.invalidateQueries()
}

function handleLogout() {
  store.logout()
  router.push('/login')
}

function changeLocale(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  locale.value = value
  setLocaleCookie(value)
}

// Auto-dismiss AI key missing warning after 8s
const showAiKeyWarning = ref(AI_ENABLED && !AI_READY)
let keyWarningTimer: ReturnType<typeof setTimeout> | null = null
if (showAiKeyWarning.value) {
  keyWarningTimer = setTimeout(() => {
    showAiKeyWarning.value = false
  }, 8000)
}

// Auto-dismiss AI error after 5s
let aiErrorTimer: ReturnType<typeof setTimeout> | null = null
watch(
  () => store.aiError,
  (val) => {
    if (aiErrorTimer) clearTimeout(aiErrorTimer)
    if (val) {
      aiErrorTimer = setTimeout(() => {
        store.aiError = false
      }, 5000)
    }
  },
)

onUnmounted(() => {
  if (keyWarningTimer) clearTimeout(keyWarningTimer)
  if (aiErrorTimer) clearTimeout(aiErrorTimer)
})

// Single banner: server error takes priority over AI warnings
type BannerType = 'serverError' | 'aiKeyMissing' | 'aiError' | null
const bannerType = computed<BannerType>(() => {
  if (showError.value) return 'serverError'
  if (showAiKeyWarning.value) return 'aiKeyMissing'
  if (store.aiError) return 'aiError'
  return null
})
const bannerIsWarning = computed(() => bannerType.value !== 'serverError')
</script>

<template>
  <header class="bg-white border-b border-gray-200 shadow-sm">
    <div class="flex justify-between max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
      <div class="flex items-center gap-2 xs:gap-3">
        <router-link to="/">
          <h1 class="text-xl xs:text-2xl font-bold text-gray-900 whitespace-nowrap">
            {{ t('header.title') }}
          </h1>
        </router-link>
        <button
          v-if="store.user"
          class="text-sm xs:text-s text-gray-400 hover:text-gray-600 transition-colors cursor-pointer whitespace-nowrap mr-2"
          @click="handleLogout"
        >
          {{ t('login.logout') }}
        </button>
      </div>
      <div class="relative self-start shrink-0">
        <select
          :value="locale"
          @change="changeLocale"
          class="appearance-none bg-gray-100 border border-gray-300 rounded-md px-1 xs:px-3 py-1 xs:py-1.5 pr-6 xs:pr-8 text-sm text-gray-700 cursor-pointer hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="en">English</option>
          <option value="de">Deutsch</option>
          <option value="es">Español</option>
          <option value="ja">日本語</option>
        </select>
        <font-awesome-icon
          :icon="['fas', 'chevron-down']"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs pointer-events-none"
        />
      </div>
    </div>
  </header>
  <div
    v-if="bannerType"
    :class="[
      'p-1 text-center text-xs border-b',
      bannerIsWarning
        ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
        : 'bg-red-100 border-red-200 text-red-600',
    ]"
  >
    <template v-if="bannerType === 'serverError'">
      {{ errorMessage }}
      <button
        class="inline-flex items-center gap-1 ml-1 text-red-800 hover:text-red-500 transition-colors cursor-pointer"
        @click="handleRefresh"
      >
        <font-awesome-icon :icon="['fas', 'arrows-rotate']" />
        {{ t('header.refresh') }}
      </button>
    </template>
    <template v-else-if="bannerType === 'aiKeyMissing'">
      {{ t('header.aiKeyMissing') }}
      <button
        class="ml-2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        @click="showAiKeyWarning = false"
      >
        ✕
      </button>
    </template>
    <template v-else-if="bannerType === 'aiError'">
      {{ t('header.aiError') }}
      <button
        class="ml-2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        @click="store.aiError = false"
      >
        ✕
      </button>
    </template>
  </div>
</template>
