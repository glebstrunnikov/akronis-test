export function dollarize(originalAmount: string | number): string {
  const num = Number(originalAmount)
  if (isNaN(num)) return 'NaN'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num)
}
