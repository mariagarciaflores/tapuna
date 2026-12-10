import { createContext, useContext } from 'react'
import { DEFAULT_LOCALE, LOCALES, type LocaleDefinition, type Messages } from './locales'

export interface I18nContextValue {
  locale: string
  intlLocale: string
  messages: Messages
  availableLocales: ReadonlyArray<{ code: string; label: string }>
  setLocale: (code: string) => void
}

const defaultLocale: LocaleDefinition = LOCALES[DEFAULT_LOCALE]

/** Valor por defecto: permite usar componentes sueltos (tests, stories) sin provider. */
export const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  intlLocale: defaultLocale.intlLocale,
  messages: defaultLocale.messages,
  availableLocales: [{ code: DEFAULT_LOCALE, label: defaultLocale.label }],
  setLocale: () => {},
})

/** Textos del idioma activo. */
export function useMessages(): Messages {
  return useContext(I18nContext).messages
}

/** Idioma activo y cómo cambiarlo. */
export function useLocale(): Omit<I18nContextValue, 'messages'> {
  const { messages: _messages, ...rest } = useContext(I18nContext)
  return rest
}
