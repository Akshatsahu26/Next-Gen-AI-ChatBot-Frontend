import i18n from 'i18next'
import HttpBackend from 'i18next-http-backend'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import { RTL_LANGUAGES, SUPPORTED_LANGUAGE_CODES } from './constants/languages'

const applyLanguageDirection = (languageCode) => {
  const direction = RTL_LANGUAGES.has(languageCode) ? 'rtl' : 'ltr'
  document.documentElement.dir = direction
  document.documentElement.lang = languageCode
}

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    },
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGE_CODES,
    load: 'languageOnly',
    nonExplicitSupportedLngs: true,
    cleanCode: true,
    returnNull: false,
    returnEmptyString: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'bankseva_language',
    },
    react: {
      useSuspense: false,
    },
  })

i18n.on('languageChanged', (lng) => {
  applyLanguageDirection(lng)
})

i18n.on('loaded', (loaded) => {
  if (import.meta.env.DEV) {
    console.log('Loaded languages:', loaded)
  }
})

i18n.on('failedLoading', (lng, ns, msg) => {
  console.error('Failed loading:', lng, ns, msg)
})

applyLanguageDirection(i18n.resolvedLanguage || i18n.language || 'en')

export default i18n
