<script setup lang="ts">
import TheHeader from '@/components/TheHeader.vue'
import TheFooter from '@/components/TheFooter.vue'
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <TheHeader />
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 py-4 sm:px-6 lg:px-8">
      <router-view />
    </main>
    <TheFooter />
  </div>
</template>
