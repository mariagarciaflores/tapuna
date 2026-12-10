import { useCallback } from 'react'
import type { Label, Question, Reply, Session, SessionAdmins } from '@/domain/models'
import { useSubscription, type Subscribe } from '@/hooks/useSubscription'
import { useRepositories } from '@/services/repositoriesContext'

/**
 * Hooks de lectura en tiempo real. Todos delegan en `useSubscription` (DRY).
 * Pasar `null` como id desactiva la suscripción (p. ej. mientras no hay usuario).
 */
export function useSession(sessionId: string | null) {
  const { sessions } = useRepositories()
  const subscribe = useCallback<Subscribe<Session | null>>(
    (observer) => sessions.observe(sessionId ?? '', observer),
    [sessions, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, null)
}

export function useAdminSessions(email: string | null) {
  const { sessions } = useRepositories()
  const subscribe = useCallback<Subscribe<Session[]>>(
    (observer) => sessions.observeForAdmin(email ?? '', observer),
    [sessions, email],
  )
  return useSubscription(email ? subscribe : null, [])
}

export function useSessionAdmins(sessionId: string | null) {
  const { sessionAdmins } = useRepositories()
  const subscribe = useCallback<Subscribe<SessionAdmins | null>>(
    (observer) => sessionAdmins.observe(sessionId ?? '', observer),
    [sessionAdmins, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, null)
}

export function useLabels(sessionId: string | null) {
  const { labels } = useRepositories()
  const subscribe = useCallback<Subscribe<Label[]>>(
    (observer) => labels.observe(sessionId ?? '', observer),
    [labels, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, [])
}

export function useReplies(sessionId: string | null) {
  const { replies } = useRepositories()
  const subscribe = useCallback<Subscribe<Reply[]>>(
    (observer) => replies.observe(sessionId ?? '', observer),
    [replies, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, [])
}

export function useAllQuestions(sessionId: string | null) {
  const { questions } = useRepositories()
  const subscribe = useCallback<Subscribe<Question[]>>(
    (observer) => questions.observeAll(sessionId ?? '', observer),
    [questions, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, [])
}

export function useApprovedQuestions(sessionId: string | null) {
  const { questions } = useRepositories()
  const subscribe = useCallback<Subscribe<Question[]>>(
    (observer) => questions.observeApproved(sessionId ?? '', observer),
    [questions, sessionId],
  )
  return useSubscription(sessionId ? subscribe : null, [])
}

export function useOwnQuestions(sessionId: string | null, uid: string | null) {
  const { questions } = useRepositories()
  const subscribe = useCallback<Subscribe<Question[]>>(
    (observer) => questions.observeByAuthor(sessionId ?? '', uid ?? '', observer),
    [questions, sessionId, uid],
  )
  return useSubscription(sessionId && uid ? subscribe : null, [])
}
