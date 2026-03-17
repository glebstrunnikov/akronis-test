<script setup lang="ts">
defineProps<{
  message?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-32 gap-4 text-gray-400">
    <div class="w-12 h-12 rounded-full border-4 border-gray-200 border-t-blue-500 animate-spin" />
    <p v-if="message" class="text-sm">{{ message }}</p>
  </div>
</template>
