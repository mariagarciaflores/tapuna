import { createBrowserRouter } from 'react-router'
import { LoadingState } from '@/components/LoadingState'
import { RequireGoogleUser } from '@/features/auth/RequireGoogleUser'
import { HomePage } from '@/features/sessions/HomePage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'
import { ROUTES } from './routes'

/**
 * Las páginas se cargan bajo demanda (code splitting): un participante
 * que entra por QR no descarga el código del panel de admin.
 */
export function createAppRouter() {
  return createBrowserRouter([
    {
      element: <AppLayout />,
      hydrateFallbackElement: <LoadingState fullPage />,
      children: [
        { path: ROUTES.home, element: <HomePage /> },
        {
          path: ROUTES.participantSession,
          lazy: async () => {
            const { ParticipantSessionPage } =
              await import('@/features/participant/ParticipantSessionPage')
            return { Component: ParticipantSessionPage }
          },
        },
        {
          path: ROUTES.adminLogin,
          lazy: async () => {
            const { LoginPage } = await import('@/features/auth/LoginPage')
            return { Component: LoginPage }
          },
        },
        {
          path: ROUTES.adminDashboard,
          lazy: async () => {
            const { AdminDashboardPage } = await import('@/features/sessions/AdminDashboardPage')
            return {
              Component: () => (
                <RequireGoogleUser>
                  <AdminDashboardPage />
                </RequireGoogleUser>
              ),
            }
          },
        },
        {
          path: ROUTES.adminSession,
          lazy: async () => {
            const { AdminSessionPage } = await import('@/features/admin/AdminSessionPage')
            return {
              Component: () => (
                <RequireGoogleUser>
                  <AdminSessionPage />
                </RequireGoogleUser>
              ),
            }
          },
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ])
}
