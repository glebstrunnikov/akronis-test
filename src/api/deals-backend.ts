import type { Deal } from '@/types/deal'
import mockUsers from '@/mock-data/mock-users.json'

import { faker } from '@faker-js/faker'
import type { User } from '@/types/user'

const STATUSES = ['open', 'approved', 'rejected'] as const
const MUTATION_INTERVAL_MS = 7000

const typedMockUsers = mockUsers as User[]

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
  const createdAt = randomDate(400)
  const updatedAt = new Date(
    new Date(createdAt).getTime() + Math.random() * (Date.now() - new Date(createdAt).getTime()),
  ).toISOString()
  return {
    id: crypto.randomUUID(),
    userId: user.id,
    userName: user.name,
    title: `${faker.commerce.department()} ${faker.company.buzzAdjective()} ${faker.company.catchPhraseNoun()}`,
    description:
      Math.random() < 0.2 ? undefined : faker.lorem.sentences(Math.floor(Math.random() * 3) + 1),
    amount: Math.floor(Math.random() * 240000) + 10000,
    status: randomItem(STATUSES),
    createdAt,
    updatedAt,
  }
}

// Populate from seed file, then pad with generated deals up to 200
let deals: Deal[] = [...Array.from({ length: 200 }, generateOneDeal)]
// Independent mutation — fires regardless of polling
setInterval(() => {
  const mutationCount = Math.floor(Math.random() * 3) // 0-2 per tick

  for (let i = 0; i < mutationCount; i++) {
    const idx = Math.floor(Math.random() * deals.length)
    deals[idx] = {
      ...deals[idx]!,
      status: randomItem(STATUSES),
      amount: Math.floor(Math.random() * 240000) + 10000,
      updatedAt: new Date().toISOString(),
    }
  }

  // DELETE: ~10% chance, remove 1 deal (keep minimum 50)
  if (Math.random() < 0.1 && deals.length > 50) {
    const idx = Math.floor(Math.random() * deals.length)
    deals.splice(idx, 1)
  }

  // CREATE: ~10% chance, add a new deal
  if (Math.random() < 0.1) {
    deals.push(generateOneDeal())
  }

  // Deduplicate by ID to prevent duplicates from growing unbounded
  deals = [...new Map(deals.map((d) => [d.id, d])).values()]

  // ~15% chance — inject a duplicate to test the frontend dedup logic
  if (Math.random() < 0.15) {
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
    const delay = Math.random() < 0.05 ? 10000 : 200 + Math.random() * 300
    setTimeout(() => {
      if (Math.random() < 0.08) {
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
    const delay = Math.random() < 0.05 ? 10000 : 150
    setTimeout(() => {
      if (Math.random() < 0.08) {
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
