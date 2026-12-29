// English and Canadian French. The words themselves are in locales/, one file each, with
// the same keys in both.
import en from './locales/en.json'
import fr from './locales/fr.json'

const LANGUAGES = { en, fr }
const SAVED = 'language'

// Storage can be blocked, in which case the choice lasts until the page closes.
function savedLanguage() {
  try {
    return localStorage.getItem(SAVED)
  } catch {
    return null
  }
}

function firstLanguage() {
  const saved = savedLanguage()
  if (saved === 'en' || saved === 'fr') return saved
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

let language = firstLanguage()

/** The words for `key`, with each {name} filled in from `values`. */
export function t(key, values = {}) {
  return LANGUAGES[language][key].replace(/\{(\w+)\}/g, (_, name) => values[name])
}

/** Translate the parts of the page that stay the same during a game. */
export function translatePage() {
  document.documentElement.lang = t('lang')
  document.title = t('pageTitle')
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n)
  }
  for (const el of document.querySelectorAll('[data-i18n-label]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel))
  }
}

export function switchLanguage() {
  language = language === 'en' ? 'fr' : 'en'
  try {
    localStorage.setItem(SAVED, language)
  } catch {
    // Not saved; it still changes for now.
  }
  translatePage()
}
