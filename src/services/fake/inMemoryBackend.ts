import type { Label, Question, Reply, Session, SessionAdmins } from '@/domain/models'
import { createDefaultSettings } from '@/domain/settings'
import type { AppUser, AuthGateway } from '@/services/auth/authGateway'
import type { Observer, Repositories } from '@/services/repositories/types'

/**
 * Implementaciones en memoria de los repositorios y del gateway de auth.
 * Las usan los tests de integración, el playground y Storybook (patrón Repository).
 * No aplican reglas de seguridad: eso se prueba en tests/rules.
 */
export class FakeTable<T extends { id: string }> {
  private rows = new Map<string, T>()
  private listeners = new Set<() => void>()

  all(): T[] {
    return [...this.rows.values()]
  }
  get(id: string): T | undefined {
    return this.rows.get(id)
  }
  set(row: T) {
    this.rows.set(row.id, row)
    this.emit()
  }
  patch(id: string, changes: Partial<T>) {
    const row = this.rows.get(id)
    if (row) this.set({ ...row, ...changes })
  }
  delete(id: string) {
    this.rows.delete(id)
    this.emit()
  }
  clear() {
    this.rows.clear()
    this.emit()
  }
  observe<R>(select: (rows: T[]) => R, observer: Observer<R>) {
    const listener = () => observer.next(select(this.all()))
    this.listeners.add(listener)
    queueMicrotask(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
  private emit() {
    for (const listener of this.listeners) listener()
  }
}

let counter = 0
const id = (prefix: string) => `${prefix}-${(counter += 1)}`

export interface FakeBackend {
  repositories: Repositories
  sessions: FakeTable<Session>
  admins: FakeTable<SessionAdmins & { id: string }>
  questions: FakeTable<Question & { sessionId: string }>
  labels: FakeTable<Label & { sessionId: string }>
  replies: FakeTable<Reply & { sessionId: string }>
  /** Vacía todas las tablas. */
  clear: () => void
}

export function createFakeBackend(): FakeBackend {
  const sessions = new FakeTable<Session>()
  const admins = new FakeTable<SessionAdmins & { id: string }>()
  const questions = new FakeTable<Question & { sessionId: string }>()
  const labels = new FakeTable<Label & { sessionId: string }>()
  const replies = new FakeTable<Reply & { sessionId: string }>()
  const now = () => new Date()

  const repositories: Repositories = {
    sessions: {
      async create(draft, owner) {
        const sessionId = id('s')
        sessions.set({
          id: sessionId,
          ...draft,
          code: 'ABC234',
          ownerId: owner.uid,
          settings: createDefaultSettings(),
          createdAt: now(),
        })
        admins.set({
          id: sessionId,
          sessionId,
          ownerId: owner.uid,
          ownerEmail: owner.email,
          adminEmails: [owner.email],
        })
        return sessionId
      },
      observe: (sessionId, observer) =>
        sessions.observe((rows) => rows.find((row) => row.id === sessionId) ?? null, observer),
      observeForAdmin: (email, observer) =>
        admins.observe(
          (rows) =>
            rows
              .filter((row) => row.adminEmails.includes(email))
              .flatMap((row) => sessions.get(row.id) ?? []),
          observer,
        ),
      findIdByCode: async (code) => sessions.all().find((row) => row.code === code)?.id ?? null,
      updateDetails: async (sessionId, draft) => sessions.patch(sessionId, draft),
      updateSettings: async (sessionId, settings) => sessions.patch(sessionId, { settings }),
    },
    sessionAdmins: {
      observe: (sessionId, observer) =>
        admins.observe((rows) => rows.find((row) => row.id === sessionId) ?? null, observer),
      setAdminEmails: async (sessionId, emails) => admins.patch(sessionId, { adminEmails: emails }),
    },
    questions: {
      observeApproved: (sessionId, observer) =>
        questions.observe(
          (rows) => rows.filter((row) => row.sessionId === sessionId && row.status === 'approved'),
          observer,
        ),
      observeByAuthor: (sessionId, uid, observer) =>
        questions.observe(
          (rows) => rows.filter((row) => row.sessionId === sessionId && row.authorId === uid),
          observer,
        ),
      observeAll: (sessionId, observer) =>
        questions.observe((rows) => rows.filter((row) => row.sessionId === sessionId), observer),
      async create(sessionId, draft, context) {
        questions.set({
          id: id('q'),
          sessionId,
          text: draft.text.trim(),
          authorId: context.uid,
          authorName: draft.authorName,
          status: context.moderation ? 'pending' : 'approved',
          isFavorite: false,
          labelIds: [],
          upvoterIds: [],
          downvoterIds: [],
          isEdited: false,
          createdAt: now(),
          updatedAt: now(),
        })
      },
      edit: async (_sessionId, question, draft, moderation) =>
        questions.patch(question.id, {
          text: draft.text.trim(),
          authorName: draft.authorName,
          isEdited: true,
          status: moderation ? 'pending' : question.status,
        }),
      remove: async (_sessionId, questionId) => questions.delete(questionId),
      async vote(_sessionId, questionId, uid, plan) {
        const question = questions.get(questionId)
        if (!question) return
        const apply = (list: string[], operation: string) =>
          operation === 'add'
            ? [...new Set([...list, uid])]
            : operation === 'remove'
              ? list.filter((item) => item !== uid)
              : list
        questions.patch(questionId, {
          upvoterIds: apply(question.upvoterIds, plan.upvoterIds),
          downvoterIds: apply(question.downvoterIds, plan.downvoterIds),
        })
      },
      setStatus: async (_sessionId, questionId, status) => questions.patch(questionId, { status }),
      setFavorite: async (_sessionId, questionId, isFavorite) =>
        questions.patch(questionId, { isFavorite }),
      setLabels: async (_sessionId, questionId, labelIds) =>
        questions.patch(questionId, { labelIds }),
    },
    labels: {
      observe: (sessionId, observer) =>
        labels.observe((rows) => rows.filter((row) => row.sessionId === sessionId), observer),
      create: async (sessionId, draft) =>
        labels.set({ id: id('l'), sessionId, ...draft, createdAt: now() }),
      update: async (_sessionId, labelId, draft) => labels.patch(labelId, draft),
      async remove(_sessionId, labelId) {
        for (const question of questions.all()) {
          if (question.labelIds.includes(labelId)) {
            questions.patch(question.id, {
              labelIds: question.labelIds.filter((item) => item !== labelId),
            })
          }
        }
        labels.delete(labelId)
      },
    },
    replies: {
      observe: (sessionId, observer) =>
        replies.observe((rows) => rows.filter((row) => row.sessionId === sessionId), observer),
      create: async (sessionId, draft, author) =>
        replies.set({
          id: id('r'),
          sessionId,
          ...draft,
          authorId: author.uid,
          isAdmin: author.isAdmin,
          createdAt: now(),
        }),
      remove: async (_sessionId, replyId) => replies.delete(replyId),
    },
  }

  const clear = () => {
    for (const table of [replies, questions, labels, admins, sessions]) table.clear()
  }

  return { repositories, sessions, admins, questions, labels, replies, clear }
}

const DEFAULT_GOOGLE_USER: AppUser = {
  uid: 'google-uid',
  email: 'admin@gmail.com',
  displayName: 'Admin',
  photoURL: null,
  isGoogleUser: true,
}

export type FakeAuthGateway = AuthGateway & { setUser: (user: AppUser | null) => void }

/** Auth falsa. `googleUser` es quien entra al pulsar "Iniciar sesión con Google". */
export function createFakeAuthGateway(
  initialUser: AppUser | null = null,
  googleUser: AppUser = DEFAULT_GOOGLE_USER,
): FakeAuthGateway {
  let user = initialUser
  const listeners = new Set<(user: AppUser | null) => void>()
  const setUser = (next: AppUser | null) => {
    user = next
    for (const listener of listeners) listener(user)
  }
  return {
    setUser,
    observe(callback) {
      listeners.add(callback)
      queueMicrotask(() => callback(user))
      return () => {
        listeners.delete(callback)
      }
    },
    async signInWithGoogle() {
      setUser(googleUser)
    },
    async signInAnonymously() {
      const anonymous: AppUser = {
        uid: id('anon'),
        email: null,
        displayName: null,
        photoURL: null,
        isGoogleUser: false,
      }
      setUser(anonymous)
      return anonymous
    },
    signOut: async () => setUser(null),
  }
}
