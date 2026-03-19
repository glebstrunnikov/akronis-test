import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import mockUsers from '@/mock-data/mock-users.json'
import type { User } from '@/types/user'
import type { RequestInfo } from '@/types/requestInfo'

export const useMainStore = defineStore('main', () => {
  const user = ref<User | null>(null)
  const mockUser = mockUsers[0] as User
  const mockAdmin = mockUsers.find((u) => u.role === 'admin') as User
  function login(role: 'admin' | 'user') {
    if (role === 'admin') {
      user.value = mockAdmin
    } else {
      user.value = mockUser
    }
  }
  const requestInfo = ref<RequestInfo>({
    consecutiveErrorCount: 0,
    lastErrorType: null,
  })

  const aiError = ref(false)

  // only used for hiding the usernames in deal cards for users, since they're getting only the deals they own anyway
  const showUserMeta = computed(() => user.value?.role === 'admin')

  function logout() {
    user.value = null
  }

  return { user, showUserMeta, requestInfo, aiError, login, logout }
})
