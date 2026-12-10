import { createDefaultSettings } from '@/domain/settings'
import type { Label, Question, Reply, Session } from '@/domain/models'
import { PLAYGROUND_SESSION_ID, PLAYGROUND_USERS, seedPlayground } from '@/playground/seed'
import { createFakeAuthGateway, createFakeBackend } from '@/services/fake/inMemoryBackend'

/**
 * Datos compartidos por Storybook: el mismo backend en memoria del playground.
 * Se crea una sola vez para que las interacciones persistan entre renders.
 */
export const storybookBackend = createFakeBackend()
seedPlayground(storybookBackend)

export const storybookGateway = createFakeAuthGateway(
  PLAYGROUND_USERS.owner,
  PLAYGROUND_USERS.owner,
)

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000)

export const sampleSession: Session = storybookBackend.sessions.get(PLAYGROUND_SESSION_ID) ?? {
  id: PLAYGROUND_SESSION_ID,
  title: 'Meetup de ejemplo',
  description: '',
  code: 'DEMO23',
  ownerId: PLAYGROUND_USERS.owner.uid,
  settings: createDefaultSettings(),
  createdAt: minutesAgo(60),
}

export const sampleAdmins = {
  sessionId: sampleSession.id,
  ownerId: PLAYGROUND_USERS.owner.uid,
  ownerEmail: PLAYGROUND_USERS.owner.email,
  adminEmails: [PLAYGROUND_USERS.owner.email, PLAYGROUND_USERS.coadmin.email],
}

export const sampleLabels: Label[] = [
  { id: 'label-frontend', name: 'Frontend', color: '#4F46E5', createdAt: null },
  { id: 'label-ia', name: 'IA', color: '#DB2777', createdAt: null },
]

export function sampleQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'story-question',
    text: '¿Cuándo conviene usar signals en vez de RxJS?',
    authorId: 'someone',
    authorName: 'Ana',
    status: 'approved',
    isFavorite: false,
    labelIds: [],
    upvoterIds: ['a', 'b', 'c'],
    downvoterIds: [],
    isEdited: false,
    createdAt: minutesAgo(12),
    updatedAt: minutesAgo(12),
    ...overrides,
  }
}

export const sampleReplies: Reply[] = [
  {
    id: 'story-reply-1',
    questionId: 'story-question',
    text: 'Para estado síncrono de la UI, signals; para flujos asíncronos, RxJS.',
    authorId: PLAYGROUND_USERS.owner.uid,
    authorName: 'Admin Tapuna',
    isAdmin: true,
    createdAt: minutesAgo(8),
  },
  {
    id: 'story-reply-2',
    questionId: 'story-question',
    text: 'Yo los combino con toSignal().',
    authorId: 'participant-b',
    authorName: null,
    isAdmin: false,
    createdAt: minutesAgo(3),
  },
]
