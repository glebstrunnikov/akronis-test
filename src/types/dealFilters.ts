export type DealStatus = 'open' | 'approved' | 'rejected'

export type DealFilters = {
  search?: string
  status?: DealStatus[]
  amountMin?: number
  amountMax?: number
  dateFrom?: string
  dateTo?: string
  accountName?: string
  dealName?: string
}

export type FetchDealsParams = DealFilters & {
  page: number
  pageSize: number
  userId: string
}
