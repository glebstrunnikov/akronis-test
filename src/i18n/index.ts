import { createI18n } from 'vue-i18n'

import en from './locales/en.json'
import ja from './locales/ja.json'
import de from './locales/de.json'
import es from './locales/es.json'

const SUPPORTED_LOCALES = ['en', 'de', 'es', 'ja']
const COOKIE_NAME = 'locale'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match && match[1] ? decodeURIComponent(match[1]) : null
}

export function setLocaleCookie(locale: string) {
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(locale)};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`
}

function detectLocale(): string {
  const fromCookie = getCookie(COOKIE_NAME)
  if (fromCookie && SUPPORTED_LOCALES.includes(fromCookie as string)) {
    return fromCookie
  }

  const browserLang = navigator.language.split('-')[0] ?? 'en'
  const detected = SUPPORTED_LOCALES.includes(browserLang as string) ? browserLang : 'en'

  setLocaleCookie(detected)
  return detected
}

const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: 'en',
  messages: { en, ja, de, es },
})

export default i18n
