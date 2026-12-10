import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { STORAGE_KEYS } from '@/domain/constants'
import { I18nProvider } from './I18nProvider'
import { useLocale, useMessages } from './i18nContext'
import { LanguageSelector } from './LanguageSelector'
import { es } from './locales/es'
import { LOCALES, resolveInitialLocale, type LocaleRegistry } from './locales'

/** Idioma de prueba: demuestra que agregar uno no requiere tocar componentes (SC-101). */
const testLocales: LocaleRegistry = {
  ...LOCALES,
  en: {
    label: 'English',
    intlLocale: 'en',
    messages: { ...es, app: { ...es.app, tagline: 'Live Q&A for your talks' } },
  },
}

function Probe() {
  const messages = useMessages()
  const { intlLocale } = useLocale()
  return (
    <p>
      {messages.app.tagline} [{intlLocale}]
    </p>
  )
}

describe('resolveInitialLocale (FR-103)', () => {
  it('prioriza lo guardado, luego el navegador, luego el de por defecto', () => {
    expect(resolveInitialLocale(testLocales, 'en', ['es-BO'], 'es')).toBe('en')
    expect(resolveInitialLocale(testLocales, null, ['fr-FR', 'en-US'], 'es')).toBe('en')
    expect(resolveInitialLocale(testLocales, 'xx', ['fr'], 'es')).toBe('es')
  })
})

describe('I18nProvider (FR-102 – FR-105)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('con un solo idioma no muestra el selector', () => {
    render(
      <I18nProvider>
        <LanguageSelector />
        <Probe />
      </I18nProvider>,
    )
    expect(screen.queryByRole('combobox', { name: 'Idioma' })).not.toBeInTheDocument()
    expect(screen.getByText(/Preguntas y respuestas en vivo/)).toBeInTheDocument()
  })

  it('cambia de idioma, lo persiste y actualiza <html lang>', async () => {
    // jsdom reporta navigator.languages = ['en-US']: fijamos 'es' como elección previa.
    window.localStorage.setItem(STORAGE_KEYS.locale, 'es')
    render(
      <I18nProvider locales={testLocales} defaultLocale="es">
        <LanguageSelector />
        <Probe />
      </I18nProvider>,
    )
    expect(screen.getByText(/Preguntas y respuestas en vivo.*\[es\]/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('combobox', { name: 'Idioma' }))
    await userEvent.click(await screen.findByRole('option', { name: 'English' }))

    expect(screen.getByText('Live Q&A for your talks [en]')).toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEYS.locale)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
})
