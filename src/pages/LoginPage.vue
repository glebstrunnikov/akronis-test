<script lang="ts" setup>
import { useMainStore } from '@/store/main'
import { useI18n } from 'vue-i18n'
import router from '@/router'
const { t } = useI18n()
const store = useMainStore()
function login(role: 'admin' | 'user') {
  store.login(role)
  router.push('/deals')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="w-full max-w-md px-8">
      <h1 class="text-3xl font-bold text-center mb-12 text-gray-800">{{ t('login.title') }}</h1>

      <div class="space-y-4">
        <button
          class="w-full py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-lg transition"
          @click="login('admin')"
        >
          {{ t('login.admin') }}
        </button>

        <button
          class="w-full py-4 px-6 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-lg transition"
          @click="login('user')"
        >
          {{ t('login.partner') }}
        </button>
      </div>
    </div>
  </div>
</template>
