import { normalizeEmail } from '@/domain/validation'
import { useAuth } from '@/features/auth/authContext'
import { useSessionAdmins } from './hooks'

export interface SessionRole {
  isAdmin: boolean
  isOwner: boolean
  loading: boolean
}

/** Rol del usuario actual en una sesión (solo para la UI; el servidor lo valida aparte). */
export function useSessionRole(
  sessionId: string | null,
): SessionRole & ReturnType<typeof useSessionAdmins> {
  const { user } = useAuth()
  const canBeAdmin = Boolean(user?.isGoogleUser && user.email)
  const admins = useSessionAdmins(canBeAdmin ? sessionId : null)
  const email = user?.email ? normalizeEmail(user.email) : null

  const isAdmin = Boolean(email && admins.data?.adminEmails.includes(email))
  const isOwner = Boolean(user && admins.data?.ownerId === user.uid)

  return { ...admins, isAdmin, isOwner, loading: canBeAdmin && admins.loading }
}
