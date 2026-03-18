export type RequestInfo = {
  consecutiveErrorCount: number
  lastErrorType: 'server_error' | 'timeout' | null
}
