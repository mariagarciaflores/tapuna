import type { ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { NotificationProvider } from '@/components/notifications/NotificationProvider'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { I18nProvider } from '@/i18n'
import type { LocaleRegistry } from '@/i18n/locales'
import type { AuthGateway } from '@/services/auth/authGateway'
import type { Repositories } from '@/services/repositories/types'
import { RepositoriesProvider } from '@/services/RepositoriesProvider'
import { ThemeModeProvider } from '@/theme/ThemeModeProvider'
import type { ThemeMode } from '@/theme/tokens'

export interface AppProvidersProps {
  children: ReactNode
  /** Dependencias inyectables: sin ellas se usa Firebase real. */
  gateway?: AuthGateway
  repositories?: Repositories
  locales?: LocaleRegistry
  forcedThemeMode?: ThemeMode
}

/**
 * Composición ÚNICA de providers (DRY): la usan la app, el playground,
 * los tests y Storybook. Orden: tema → idioma → errores → notificaciones → auth → datos.
 */
export function AppProviders({
  children,
  gateway,
  repositories,
  locales,
  forcedThemeMode,
}: AppProvidersProps) {
  return (
    <ThemeModeProvider forcedMode={forcedThemeMode}>
      <I18nProvider locales={locales}>
        <ErrorBoundary>
          <NotificationProvider>
            <AuthProvider gateway={gateway}>
              <RepositoriesProvider repositories={repositories}>{children}</RepositoriesProvider>
            </AuthProvider>
          </NotificationProvider>
        </ErrorBoundary>
      </I18nProvider>
    </ThemeModeProvider>
  )
}
