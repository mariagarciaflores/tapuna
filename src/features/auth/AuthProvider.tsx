import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getFirebase } from '@/config/firebase'
import {
  createFirebaseAuthGateway,
  type AppUser,
  type AuthGateway,
} from '@/services/auth/authGateway'
import { AuthContext, type AuthContextValue } from './authContext'

interface AuthProviderProps {
  children: ReactNode
  /** Permite inyectar un gateway falso en tests. */
  gateway?: AuthGateway
}

export function AuthProvider({ children, gateway: injected }: AuthProviderProps) {
  const gateway = useMemo(
    () => injected ?? createFirebaseAuthGateway(getFirebase().auth),
    [injected],
  )
  const [user, setUser] = useState<AppUser | null>(null)
  const [initializing, setInitializing] = useState(true)
  const userRef = useRef<AppUser | null>(null)
  const pendingAnonymous = useRef<Promise<AppUser> | null>(null)

  useEffect(
    () =>
      gateway.observe((next) => {
        userRef.current = next
        setUser(next)
        setInitializing(false)
      }),
    [gateway],
  )

  const ensureParticipant = useCallback(async (): Promise<AppUser> => {
    if (userRef.current) return userRef.current
    // Evita crear dos usuarios anónimos si se llama varias veces a la vez.
    pendingAnonymous.current ??= gateway.signInAnonymously().finally(() => {
      pendingAnonymous.current = null
    })
    return pendingAnonymous.current
  }, [gateway])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      signInWithGoogle: () => gateway.signInWithGoogle(),
      signOut: () => gateway.signOut(),
      ensureParticipant,
    }),
    [user, initializing, gateway, ensureParticipant],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
