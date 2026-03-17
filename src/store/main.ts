import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { User } from '../types/user'

export const useMainStore = defineStore('main', () => {
  const user = ref<User | null>(null)
  user.value = { id: 'user-admin', name: 'Admin', role: 'admin' }

  return { user }
})
