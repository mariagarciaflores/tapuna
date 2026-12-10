import { useState } from 'react'
import { RouterProvider } from 'react-router'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { NotificationProvider } from '@/components/notifications/NotificationProvider'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { RepositoriesProvider } from '@/services/RepositoriesProvider'
import { ThemeModeProvider } from '@/theme/ThemeModeProvider'
import { createAppRouter } from './router'

/** Composición de providers: tema → errores → notificaciones → auth → datos → rutas. */
export function App() {
  const [router] = useState(createAppRouter)
  return (
    <ThemeModeProvider>
      <ErrorBoundary>
        <NotificationProvider>
          <AuthProvider>
            <RepositoriesProvider>
              <RouterProvider router={router} />
            </RepositoriesProvider>
          </AuthProvider>
        </NotificationProvider>
      </ErrorBoundary>
    </ThemeModeProvider>
  )
}
