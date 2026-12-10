import { es, type Messages } from './es'

export interface LocaleDefinition {
  /** Nombre del idioma en ese mismo idioma (para el selector). */
  label: string
  /** Etiqueta BCP 47 para `Intl` y `<html lang>`. */
  intlLocale: string
  messages: Messages
}

/**
 * Registro de idiomas disponibles. Para agregar uno:
 *   import { en } from './en'
 *   en: { label: 'English', intlLocale: 'en', messages: en },
 */
export const LOCALES = {
  es: { label: 'Español', intlLocale: 'es', messages: es },
} as const satisfies Record<string, LocaleDefinition>

export type LocaleCode = keyof typeof LOCALES
export type LocaleRegistry = Readonly<Record<string, LocaleDefinition>>

export const DEFAULT_LOCALE: LocaleCode = 'es'

/**
 * Elige el idioma inicial: el guardado, si existe; si no, el primero de las
 * preferencias del navegador que esté registrado; si no, el de por defecto.
 */
export function resolveInitialLocale(
  registry: LocaleRegistry,
  stored: string | null,
  browserLanguages: readonly string[],
  fallback: string,
): string {
  if (stored && stored in registry) return stored
  for (const language of browserLanguages) {
    const base = language.toLowerCase().split('-')[0] ?? ''
    if (language in registry) return language
    if (base in registry) return base
  }
  return fallback
}

export type { Messages }
