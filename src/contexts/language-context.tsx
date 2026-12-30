import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Language = 'ru' | 'en'
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({ language: 'ru', setLanguage: () => {} })
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>(() => {
    const requested = new URLSearchParams(window.location.search).get('lang')
    if (requested === 'ru' || requested === 'en') return requested
    return localStorage.getItem('language') === 'en' ? 'en' : 'ru'
  })
  function setLanguage(next: Language) {
    updateLanguage(next)
    localStorage.setItem('language', next)
    const url = new URL(window.location.href)
    if (next === 'en') url.searchParams.set('lang', 'en')
    else url.searchParams.delete('lang')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }
  useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === 'language' && (event.newValue === 'ru' || event.newValue === 'en')) updateLanguage(event.newValue) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>
}
export const useLanguage = () => useContext(LanguageContext)
