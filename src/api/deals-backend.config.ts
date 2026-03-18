// Dataset & generation
export const INITIAL_DEAL_COUNT = 200
export const DEAL_MAX_AGE_DAYS = 400
export const AMOUNT_MIN = 10000
export const AMOUNT_RANGE = 240000
export const NO_DESCRIPTION_PROBABILITY = 0.2
export const MAX_DESCRIPTION_SENTENCES = 3

// Mutation loop
export const MAX_MUTATIONS_PER_TICK = 3
export const DELETE_PROBABILITY = 0.1
export const MIN_DEALS_COUNT = 50
export const CREATE_PROBABILITY = 0.1
export const DUPLICATE_INJECT_PROBABILITY = 0.15

// Simulated latency & errors
export const SLOW_RESPONSE_PROBABILITY = 0.05
export const SLOW_RESPONSE_DELAY_MS = 10000
export const NORMAL_DELAY_BASE_MS = 200
export const NORMAL_DELAY_JITTER_MS = 300
export const ERROR_PROBABILITY = 0.08
export const FETCH_BY_ID_DELAY_MS = 150
