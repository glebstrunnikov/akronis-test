<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useQueryClient } from '@tanstack/vue-query'
import { useMainStore } from '@/store/main'
import { setLocaleCookie } from '@/i18n'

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
    <div v-if="showError" class="bg-red-100 text-red-600 p-1 text-center text-xs">
      {{ errorMessage }}
      <button
        class="inline-flex items-center gap-1 ml-1 text-red-800 hover:text-red-500 transition-colors cursor-pointer"
        @click="handleRefresh"
      >
        <font-awesome-icon :icon="['fas', 'arrows-rotate']" />
        {{ t('header.refresh') }}
      </button>
    </div>
  </header>
</template>
