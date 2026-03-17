<script setup lang="ts">
import { format } from 'date-fns'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

const mockLastUpdated = new Date('2026-03-17T14:32:00')
const showError = true

const formattedDate = format(mockLastUpdated, 'MMM d, yyyy HH:mm')

function handleRefresh() {
  console.log('refresh clicked')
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
      Data update failed. Deals shown as for {{ formattedDate }}.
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
