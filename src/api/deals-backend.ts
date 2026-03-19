import type { Deal } from '@/types/deal'
import mockUsers from '@/mock-data/mock-users.json'
import mockDealDescriptions from '@/mock-data/mock-deal-descriptions.json'

import { faker } from '@faker-js/faker'
import type { User } from '@/types/user'
import {
  AMOUNT_MIN,
  AMOUNT_RANGE,
  CREATE_PROBABILITY,
  DEAL_MAX_AGE_DAYS,
  DELETE_PROBABILITY,
  DUPLICATE_INJECT_PROBABILITY,
  ERROR_PROBABILITY,
  FETCH_BY_ID_DELAY_MS,
  INITIAL_DEAL_COUNT,
  MAX_MUTATIONS_PER_TICK,
  MIN_DEALS_COUNT,
  NO_DESCRIPTION_PROBABILITY,
  NORMAL_DELAY_BASE_MS,
  NORMAL_DELAY_JITTER_MS,
  SLOW_RESPONSE_DELAY_MS,
  SLOW_RESPONSE_PROBABILITY,
} from './deals-backend.config'

const STATUSES = ['open', 'approved', 'rejected'] as const
const typedMockUsers = mockUsers as User[]
const MUTATION_INTERVAL_MS = 7000

// Only non-admin users can own deals
const partnerUsers = typedMockUsers.filter((u: User) => u.role !== 'admin') as User[]
const adminUser = typedMockUsers.find((u: User) => u.role === 'admin') as User

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

function randomDate(daysBack: number): string {
  return new Date(Date.now() - Math.random() * daysBack * 86400000).toISOString()
}

function generateOneDeal(): Deal {
  const user = randomItem(partnerUsers)
  const createdAt = randomDate(DEAL_MAX_AGE_DAYS)
  const updatedAt = new Date(
    new Date(createdAt).getTime() + Math.random() * (Date.now() - new Date(createdAt).getTime()),
  ).toISOString()
  return {
    id: crypto.randomUUID(),
    userId: user.id,
    userName: user.name,
    title: `${faker.commerce.department()} ${faker.company.buzzAdjective()} ${faker.company.catchPhraseNoun()}`,
    description:
      Math.random() < NO_DESCRIPTION_PROBABILITY ? undefined : randomItem(mockDealDescriptions),
    amount: Math.floor(Math.random() * AMOUNT_RANGE) + AMOUNT_MIN,
    status: randomItem(STATUSES),
    createdAt,
    updatedAt,
  }
}

// Populate from seed file, then pad with generated deals up to INITIAL_DEAL_COUNT
let deals: Deal[] = [...Array.from({ length: INITIAL_DEAL_COUNT }, generateOneDeal)]
// Independent mutation — fires regardless of polling
setInterval(() => {
  const mutationCount = Math.floor(Math.random() * MAX_MUTATIONS_PER_TICK) // 0-(MAX_MUTATIONS_PER_TICK-1) per tick

  for (let i = 0; i < mutationCount; i++) {
    const idx = Math.floor(Math.random() * deals.length)
    deals[idx] = {
      ...deals[idx]!,
      status: randomItem(STATUSES),
      amount: Math.floor(Math.random() * AMOUNT_RANGE) + AMOUNT_MIN,
      updatedAt: new Date().toISOString(),
    }
  }

  // DELETE: ~DELETE_PROBABILITY chance, remove 1 deal (keep minimum MIN_DEALS_COUNT)
  if (Math.random() < DELETE_PROBABILITY && deals.length > MIN_DEALS_COUNT) {
    const idx = Math.floor(Math.random() * deals.length)
    deals.splice(idx, 1)
  }

  // CREATE: ~CREATE_PROBABILITY chance, add a new deal
  if (Math.random() < CREATE_PROBABILITY) {
    deals.push(generateOneDeal())
  }

  // Deduplicate by ID to prevent duplicates from growing unbounded. This doesn't actually represent the deduplication logic as required by the assignment, (more deduplication to happen on the frontend) but it keeps the dataset clean for testing.
  deals = [...new Map(deals.map((d) => [d.id, d])).values()]

  // ~DUPLICATE_INJECT_PROBABILITY chance — inject a duplicate to test the frontend dedup logic
  if (Math.random() < DUPLICATE_INJECT_PROBABILITY) {
    const src = deals[Math.floor(Math.random() * deals.length)]!
    deals.push({ ...src })
  }
}, MUTATION_INTERVAL_MS)

export async function fetchDeals(params: {
  page: number
  pageSize: number
  userId?: string // for partner role filtering

  status?: ('open' | 'approved' | 'rejected')[]
  search?: string
  amountMin?: number
  amountMax?: number
  dateFrom?: string
  dateTo?: string
  accountName?: string
  dealName?: string
}): Promise<{ data: Deal[]; total: number }> {
  let result = [...deals]
  // Role-based: partners only see their own deals
  if (params.userId && params.userId !== adminUser.id) {
    result = result.filter((d) => d.userId === params.userId)
  }

  if (params.search) {
    const q = params.search
    result = result.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.userName.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q),
    )
  }
  if (params.status?.length) {
    result = result.filter((d) => params.status!.includes(d.status))
  }

  if (params.amountMin != null) {
    result = result.filter((d) => d.amount >= params.amountMin!)
  }
  if (params.amountMax != null) {
    result = result.filter((d) => d.amount <= params.amountMax!)
  }
  if (params.dateFrom) {
    result = result.filter((d) => d.createdAt >= params.dateFrom!)
  }
  if (params.dateTo) {
    result = result.filter((d) => d.createdAt <= params.dateTo!)
  }
  if (params.accountName) {
    const q = params.accountName
    result = result.filter((d) => d.userName.toLowerCase().includes(q))
  }
  if (params.dealName) {
    const q = params.dealName
    result = result.filter((d) => d.title.toLowerCase().includes(q))
  }
  const start = (params.page - 1) * params.pageSize
  const page = result.slice(start, start + params.pageSize)
  return new Promise((resolve, reject) => {
    const delay =
      Math.random() < SLOW_RESPONSE_PROBABILITY
        ? SLOW_RESPONSE_DELAY_MS
        : NORMAL_DELAY_BASE_MS + Math.random() * NORMAL_DELAY_JITTER_MS
    setTimeout(() => {
      if (Math.random() < ERROR_PROBABILITY) {
        reject(new Error('Simulated server error (500)'))
        return
      }
      resolve({ data: page, total: result.length })
    }, delay)
  })
}

export async function fetchDealById(dealId: string, userId: string): Promise<Deal> {
  const deal = deals.find((d) => d.id === dealId)
  if (deal && deal.userId !== userId && userId !== adminUser.id) {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Deal ${dealId} not found`)), 200),
    )
  }
  return new Promise((resolve, reject) => {
    const delay =
      Math.random() < SLOW_RESPONSE_PROBABILITY ? SLOW_RESPONSE_DELAY_MS : FETCH_BY_ID_DELAY_MS
    setTimeout(() => {
      if (Math.random() < ERROR_PROBABILITY) {
        reject(new Error('Simulated server error (500)'))
        return
      }
      if (!deal) {
        reject(new Error(`Deal ${dealId} not found`))
        return
      }
      resolve({ ...deal })
    }, delay)
  })
}

export async function fetchDealSummaryById(dealId: string): Promise<string> {
  const { summarizeDeal } = await import('./openai')
  const deal = deals.find((d) => d.id === dealId)
  if (!deal?.description) throw new Error(`No description available for deal ${dealId}`)
  return summarizeDeal(deal.description)
}
