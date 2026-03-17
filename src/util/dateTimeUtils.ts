export function getRelativeDate(
  isoString: string,
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): string {
  const toDateString = (date: Date) => date.toLocaleDateString('en-CA', { timeZone }) // 'en-CA' gives YYYY-MM-DD

  const inputDate = toDateString(new Date(isoString))
  const today = toDateString(new Date())
  const yesterday = toDateString(new Date(Date.now() - 86_400_000))

  if (inputDate === today) return 'today'
  if (inputDate === yesterday) return 'yesterday'

  return new Date(isoString).toLocaleDateString(undefined, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getTime(
  isoString: string,
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): string {
  const diffMs = Date.now() - new Date(isoString).getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHours = Math.floor(diffMin / 60)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`

  return new Date(isoString).toLocaleTimeString(undefined, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function getTimeOrDate(
  isoString: string,
  timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone,
): string {
  const diffMs = Date.now() - new Date(isoString).getTime()
  const diffHours = diffMs / (1000 * 60 * 60)

  if (diffHours < 24) {
    return new Date(isoString).toLocaleTimeString(undefined, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  }

  return new Date(isoString).toLocaleDateString(undefined, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
