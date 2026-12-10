import { createContext, useContext } from 'react'
import type { AppUser } from '@/services/auth/authGateway'

export interface AuthContextValue {
  user: AppUser | null
  /** `true` hasta conocer el estado inicial de la sesión. */
  initializing: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
  /** Garantiza una identidad (anónima si hace falta) para participar. */
  ensureParticipant: () => Promise<AppUser>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return context
}
