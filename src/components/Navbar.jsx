import { Check, ChevronDown, Languages, LogOut, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES } from '../constants/languages'

function Navbar({ userName, onLogout }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [openLanguageMenu, setOpenLanguageMenu] = useState(false)
  const [languageSearch, setLanguageSearch] = useState('')
  const [languageToast, setLanguageToast] = useState('')

  const languages = useMemo(
    () =>
      SUPPORTED_LANGUAGES.map((language) => ({
        ...language,
        label: language.nativeName,
      })),
    []
  )

  const activeLanguage =
    languages.find((item) => item.code === i18n.resolvedLanguage) ||
    languages.find((item) => item.code === 'en') ||
    languages[0]

  const filteredLanguages = useMemo(() => {
    const query = languageSearch.trim().toLowerCase()
    if (!query) return languages

    return languages.filter(
      (language) =>
        language.name.toLowerCase().includes(query) ||
        language.nativeName.toLowerCase().includes(query) ||
        language.code.toLowerCase().includes(query)
    )
  }, [languageSearch, languages])

  const indianLanguages = filteredLanguages.filter((language) => language.group === 'indian')
  const globalLanguages = filteredLanguages.filter((language) => language.group === 'global')

  useEffect(() => {
    if (!languageToast) return undefined

    const timer = setTimeout(() => setLanguageToast(''), 1800)
    return () => clearTimeout(timer)
  }, [languageToast])

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('Active language:', i18n.language)
    }
  }, [i18n.language])

  const handleLanguageChange = (languageCode) => {
    if (i18n.resolvedLanguage === languageCode) {
      setOpenLanguageMenu(false)
      return
    }

    const selected = languages.find((item) => item.code === languageCode)
    i18n.changeLanguage(languageCode)
    setLanguageToast(t('language.changed', { language: selected?.label || languageCode }))
    setOpenLanguageMenu(false)
    setLanguageSearch('')
  }

  const toggleLanguageMenu = () => {
    setOpenLanguageMenu((prev) => !prev)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 text-white">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-emerald-500/40 bg-white shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
            <img
              src="/BankSeva.jpeg"
              alt="BankSeva"
              className="h-12 w-12 object-cover"
              style={{ objectPosition: 'center top' }}
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
            aria-label="Go to home"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span className="text-base font-semibold tracking-tight">{t('common.appName')}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 sm:block">
            {userName || t('common.user')}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={toggleLanguageMenu}
              className="inline-flex min-w-[190px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 transition-all duration-200 hover:border-emerald-500/40 hover:bg-zinc-800 hover:text-emerald-300"
              aria-label={t('language.label')}
              aria-expanded={openLanguageMenu}
            >
              <Languages className="h-4 w-4" />
              <span>{activeLanguage.flag}</span>
              <span className="hidden sm:inline">{activeLanguage.label}</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${openLanguageMenu ? 'rotate-180' : ''}`} />
            </button>

            <div
              className={`absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-zinc-700 bg-zinc-900/95 p-1.5 shadow-2xl backdrop-blur transition-all duration-200 ${
                openLanguageMenu
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-1 opacity-0'
              }`}
            >
              <input
                type="text"
                value={languageSearch}
                onChange={(event) => setLanguageSearch(event.target.value)}
                placeholder={t('language.search', { defaultValue: 'Search language' })}
                className="mb-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
              />

              {indianLanguages.length ? (
                <p className="px-2 py-1 text-[10px] uppercase tracking-wide text-zinc-500">
                  {t('language.groups.indian', { defaultValue: 'Indian Languages' })}
                </p>
              ) : null}
              {indianLanguages.map((item) => {
                const isActive = i18n.resolvedLanguage === item.code

                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleLanguageChange(item.code)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.flag}</span>
                      <span>{item.label}</span>
                    </span>
                    {isActive ? <Check className="h-4 w-4" /> : null}
                  </button>
                )
              })}

              {globalLanguages.length ? (
                <p className="mt-1 px-2 py-1 text-[10px] uppercase tracking-wide text-zinc-500">
                  {t('language.groups.global', { defaultValue: 'Global Languages' })}
                </p>
              ) : null}
              {globalLanguages.map((item) => {
                const isActive = i18n.resolvedLanguage === item.code

                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleLanguageChange(item.code)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-zinc-200 hover:bg-zinc-800 hover:text-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.flag}</span>
                      <span>{item.label}</span>
                    </span>
                    {isActive ? <Check className="h-4 w-4" /> : null}
                  </button>
                )
              })}

              {indianLanguages.length === 0 && globalLanguages.length === 0 ? (
                <p className="px-2 py-1 text-xs text-zinc-500">{t('language.noResults', { defaultValue: 'No languages found' })}</p>
              ) : null}
            </div>

            <div
              className={`pointer-events-none absolute right-0 top-[calc(100%+3.25rem)] min-w-44 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300 shadow-xl backdrop-blur transition-all duration-300 ${
                languageToast ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
              }`}
              aria-live="polite"
            >
              {languageToast}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <LogOut className="h-4 w-4" />
            {t('navbar.logout')}
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
