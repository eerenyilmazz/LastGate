export type Lang = 'tr' | 'en'

const DEFAULT_LANG: Lang = 'tr'
const FALLBACK_LANG: Lang = 'en'

// Reads the device locale through Intl (Hermes ships Intl), so no native
// module is needed. Turkish devices keep Turkish; every other locale gets English.
function detectLang(): Lang {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? ''
    if (locale === '') return DEFAULT_LANG
    return locale.toLowerCase().startsWith('tr') ? 'tr' : FALLBACK_LANG
  } catch {
    return DEFAULT_LANG
  }
}

export const LANG: Lang = detectLang()
