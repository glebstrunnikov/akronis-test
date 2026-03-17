export type Deal = {
  id: string
  userId: string
  userName: string
  title: string
  amount: number
  status: 'open' | 'approved' | 'rejected'
  createdAt: string
  updatedAt: string
  description?: string
}
