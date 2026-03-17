import { ref, onUnmounted } from 'vue'

const now = ref(Date.now())
let refCount = 0
let interval: ReturnType<typeof setInterval>

export function useNow(intervalMs = 60_000) {
  refCount++
  if (refCount === 1) {
    interval = setInterval(() => {
      now.value = Date.now()
    }, intervalMs)
  }
  onUnmounted(() => {
    if (--refCount === 0) clearInterval(interval)
  })
  return now
}
