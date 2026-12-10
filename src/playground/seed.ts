import { createDefaultSettings } from '@/domain/settings'
import type { AppUser } from '@/services/auth/authGateway'
import type { FakeBackend } from '@/services/fake/inMemoryBackend'

/** Datos de ejemplo del playground. Solo existen en memoria. */
export const PLAYGROUND_SESSION_ID = 'demo-session'

export const PLAYGROUND_USERS = {
  owner: {
    uid: 'playground-owner',
    email: 'admin@tapuna.dev',
    displayName: 'Admin Tapuna',
    photoURL: null,
    isGoogleUser: true,
  },
  coadmin: {
    uid: 'playground-coadmin',
    email: 'coadmin@tapuna.dev',
    displayName: 'Coadmin Tapuna',
    photoURL: null,
    isGoogleUser: true,
  },
  participantA: {
    uid: 'participant-a',
    email: null,
    displayName: null,
    photoURL: null,
    isGoogleUser: false,
  },
  participantB: {
    uid: 'participant-b',
    email: null,
    displayName: null,
    photoURL: null,
    isGoogleUser: false,
  },
} as const satisfies Record<string, AppUser>

export type PlaygroundIdentity = keyof typeof PLAYGROUND_USERS | 'signedOut'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000)

export function seedPlayground(backend: FakeBackend): void {
  backend.clear()
  const sessionId = PLAYGROUND_SESSION_ID
  const { owner, coadmin, participantA, participantB } = PLAYGROUND_USERS

  backend.sessions.set({
    id: sessionId,
    title: 'Meetup de ejemplo: la web agéntica',
    description: 'Sesión de demostración para probar Tapuna sin Firebase.',
    code: 'DEMO23',
    ownerId: owner.uid,
    settings: { ...createDefaultSettings(), replies: true, labels: true },
    createdAt: minutesAgo(60),
  })
  backend.admins.set({
    id: sessionId,
    sessionId,
    ownerId: owner.uid,
    ownerEmail: owner.email,
    adminEmails: [owner.email, coadmin.email],
  })

  backend.labels.set({
    id: 'label-frontend',
    sessionId,
    name: 'Frontend',
    color: '#4F46E5',
    createdAt: minutesAgo(50),
  })
  backend.labels.set({
    id: 'label-ia',
    sessionId,
    name: 'IA',
    color: '#DB2777',
    createdAt: minutesAgo(50),
  })

  const question = (
    id: string,
    text: string,
    extra: Partial<Parameters<typeof backend.questions.set>[0]> = {},
  ) =>
    backend.questions.set({
      id,
      sessionId,
      text,
      authorId: 'someone-else',
      authorName: null,
      status: 'approved',
      isFavorite: false,
      labelIds: [],
      upvoterIds: [],
      downvoterIds: [],
      isEdited: false,
      createdAt: minutesAgo(10),
      updatedAt: minutesAgo(10),
      ...extra,
    })

  question('q-signals', '¿Cuándo conviene usar signals en vez de RxJS?', {
    authorName: 'Ana',
    labelIds: ['label-frontend'],
    upvoterIds: ['x', 'y', participantB.uid],
    isFavorite: true,
    createdAt: minutesAgo(25),
  })
  question('q-agui', '¿Qué es AG-UI y cómo se integra con una app web?', {
    labelIds: ['label-ia'],
    upvoterIds: ['x'],
    createdAt: minutesAgo(12),
  })
  question('q-own', '¿Se pueden usar agentes en producción con datos sensibles?', {
    authorId: participantA.uid,
    authorName: 'Participante A',
    createdAt: minutesAgo(6),
  })
  question('q-pending', '¿Habrá grabación de la charla?', {
    authorId: participantB.uid,
    status: 'pending',
    createdAt: minutesAgo(2),
  })
  question('q-banned', 'Mensaje fuera de tema', { status: 'banned', createdAt: minutesAgo(30) })

  backend.replies.set({
    id: 'reply-1',
    sessionId,
    questionId: 'q-signals',
    text: 'Para estado síncrono de la UI, signals; para flujos asíncronos, RxJS.',
    authorId: owner.uid,
    authorName: owner.displayName,
    isAdmin: true,
    createdAt: minutesAgo(20),
  })
}
