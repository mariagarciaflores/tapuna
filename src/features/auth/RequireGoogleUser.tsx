import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { paths } from '@/app/routes'
import { LoadingState } from '@/components/LoadingState'
import { useAuth } from './authContext'

/** Guarda de ruta: solo usuarios de Google verificados (admins). */
export function RequireGoogleUser({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) return <LoadingState fullPage />
  if (!user?.isGoogleUser) {
    return <Navigate to={paths.adminLogin(location.pathname + location.search)} replace />
  }
  return children
}
