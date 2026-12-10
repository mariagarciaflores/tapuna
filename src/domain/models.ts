/** Modelos de dominio: única fuente de verdad de los tipos de la app. */

export interface SessionSettings {
  /** Revisar preguntas entrantes antes de publicarlas. */
  moderation: boolean
  /** Permitir que los participantes respondan preguntas. */
  replies: boolean
  /** Máximo de caracteres por pregunta y respuesta. */
  characterLimit: number
  /** Habilitar etiquetas para categorizar preguntas. */
  labels: boolean
  /** Permitir downvotes (los upvotes siempre están activos). */
  downvotes: boolean
}

export interface Session {
  id: string
  title: string
  description: string
  code: string
  ownerId: string
  settings: SessionSettings
  createdAt: Date | null
}

export interface SessionAdmins {
  sessionId: string
  ownerId: string
  ownerEmail: string
  adminEmails: string[]
}

export const QUESTION_STATUSES = ['pending', 'approved', 'banned'] as const
export type QuestionStatus = (typeof QUESTION_STATUSES)[number]

export interface Question {
  id: string
  text: string
  authorId: string
  authorName: string | null
  status: QuestionStatus
  isFavorite: boolean
  labelIds: string[]
  upvoterIds: string[]
  downvoterIds: string[]
  isEdited: boolean
  createdAt: Date | null
  updatedAt: Date | null
}

export interface Label {
  id: string
  name: string
  color: string
  createdAt: Date | null
}

export interface Reply {
  id: string
  questionId: string
  text: string
  authorId: string
  authorName: string | null
  isAdmin: boolean
  createdAt: Date | null
}

/** Datos que el usuario introduce al crear/editar (sin campos de sistema). */
export interface SessionDraft {
  title: string
  description: string
}

export interface QuestionDraft {
  text: string
  authorName: string | null
}

export interface LabelDraft {
  name: string
  color: string
}

export type VoteDirection = 'up' | 'down'
