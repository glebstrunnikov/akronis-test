<script setup lang="ts">
import { computed } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useQueryClient } from '@tanstack/vue-query'
import { useMainStore } from '@/store/main'

const store = useMainStore()
const queryClient = useQueryClient()

const showError = computed(() => store.requestInfo.consecutiveErrorCount >= 1)
const errorMessage = computed(() =>
  store.requestInfo.lastErrorType === 'timeout'
    ? 'Cannot reach the server. Some information may be outdated.'
    : 'Service is experiencing issues. Some information may be outdated.',
)

function handleRefresh() {
  queryClient.invalidateQueries()
}
</script>

<template>
  <header class="bg-white border-b border-gray-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
      <router-link to="/">
        <h1 class="text-2xl font-bold text-gray-900">Partner Portal</h1>
      </router-link>
    </div>
    <div v-if="showError" class="bg-red-100 text-red-600 py-1 text-center text-xs">
      {{ errorMessage }}
      <button
        class="inline-flex items-center gap-1 ml-1 text-red-800 hover:text-red-500 transition-colors cursor-pointer"
        @click="handleRefresh"
      >
        <font-awesome-icon :icon="['fas', 'arrows-rotate']" />
        Refresh
      </button>
    </div>
  </header>
</template>
