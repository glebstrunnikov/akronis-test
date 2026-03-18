import i18n from '@/i18n'

export function getRelativeDate(isoString: string): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const toDateString = (date: Date) =>
    date.toLocaleDateString(i18n.global.locale.value, { timeZone })

  const inputDate = toDateString(new Date(isoString))
  const today = toDateString(new Date())
  const yesterday = toDateString(new Date(Date.now() - 86_400_000))

  if (inputDate === today) return i18n.global.t('date.today')
  if (inputDate === yesterday) return i18n.global.t('date.yesterday')

  return new Date(isoString).toLocaleDateString(i18n.global.locale.value, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getTime(isoString: string): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const diffMs = Date.now() - new Date(isoString).getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHours = Math.floor(diffMin / 60)

  if (diffSec < 60) return i18n.global.t('date.just_now')
  if (diffMin < 60) return i18n.global.t('date.minutes_ago', { count: diffMin }, diffMin)
  if (diffHours < 24) return i18n.global.t('date.hours_ago', { count: diffHours }, diffHours)

  return new Date(isoString).toLocaleTimeString(i18n.global.locale.value, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function getTimeOrDate(isoString: string): string {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const diffMs = Date.now() - new Date(isoString).getTime()
  const diffHours = diffMs / (1000 * 60 * 60)

  if (diffHours < 24) {
    return new Date(isoString).toLocaleTimeString(i18n.global.locale.value, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  }

  return new Date(isoString).toLocaleDateString(i18n.global.locale.value, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
