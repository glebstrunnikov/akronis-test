import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { User } from '../types/user'
import type { RequestInfo } from '../types/requestInfo'

export const useMainStore = defineStore('main', () => {
  const user = ref<User | null>(null)
  user.value = { id: 'user-admin', name: 'Admin', role: 'admin' }

  const requestInfo = ref<RequestInfo>({
    consecutiveErrorCount: 0,
    lastErrorType: null,
  })

  return { user, requestInfo }
})
