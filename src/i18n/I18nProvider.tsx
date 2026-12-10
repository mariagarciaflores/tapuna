import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '@/domain/constants'
import { readStorage, writeStorage } from '@/hooks/storage'
import { I18nContext, type I18nContextValue } from './i18nContext'
import { DEFAULT_LOCALE, LOCALES, resolveInitialLocale, type LocaleRegistry } from './locales'

interface I18nProviderProps {
  children: ReactNode
  /** Idiomas disponibles (inyectable para tests). */
  locales?: LocaleRegistry
  defaultLocale?: string
}

function browserLanguages(): readonly string[] {
  return typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language])
}

export function I18nProvider({
  children,
  locales = LOCALES,
  defaultLocale = DEFAULT_LOCALE,
}: I18nProviderProps) {
  const [locale, setLocaleState] = useState(() =>
    resolveInitialLocale(
      locales,
      readStorage(STORAGE_KEYS.locale),
      browserLanguages(),
      defaultLocale,
    ),
  )
  const definition = locales[locale] ?? locales[defaultLocale]
  if (!definition) throw new Error(`Idioma por defecto "${defaultLocale}" no registrado`)

  // Accesibilidad: lectores de pantalla y correctores usan <html lang>.
  useEffect(() => {
    document.documentElement.lang = definition.intlLocale
  }, [definition.intlLocale])

  const setLocale = useCallback(
    (code: string) => {
      if (!(code in locales)) return
      setLocaleState(code)
      writeStorage(STORAGE_KEYS.locale, code)
    },
    [locales],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      intlLocale: definition.intlLocale,
      messages: definition.messages,
      availableLocales: Object.entries(locales).map(([code, item]) => ({
        code,
        label: item.label,
      })),
      setLocale,
    }),
    [locale, definition, locales, setLocale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
