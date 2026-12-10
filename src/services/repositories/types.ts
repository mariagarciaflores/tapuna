import type {
  Label,
  LabelDraft,
  Question,
  QuestionDraft,
  QuestionStatus,
  Reply,
  Session,
  SessionAdmins,
  SessionDraft,
  SessionSettings,
} from '@/domain/models'
import type { VotePlan } from '@/domain/votes'

/**
 * Contratos de acceso a datos (patrón Repository).
 * La UI depende de estas interfaces, no de Firestore.
 */
export type Unsubscribe = () => void

export interface Observer<T> {
  next: (value: T) => void
  error: (error: Error) => void
}

export interface AdminIdentity {
  uid: string
  email: string
}

export interface SessionRepository {
  /** Crea sesión + admins + código en una operación atómica. Devuelve el id. */
  create(draft: SessionDraft, owner: AdminIdentity): Promise<string>
  /** `null` si no existe. */
  observe(sessionId: string, observer: Observer<Session | null>): Unsubscribe
  /** Sesiones donde el correo es dueño o coadmin. */
  observeForAdmin(email: string, observer: Observer<Session[]>): Unsubscribe
  findIdByCode(code: string): Promise<string | null>
  updateDetails(sessionId: string, draft: SessionDraft): Promise<void>
  updateSettings(sessionId: string, settings: SessionSettings): Promise<void>
}

export interface SessionAdminsRepository {
  /** `null` si no existe o el usuario no es admin (permiso denegado). */
  observe(sessionId: string, observer: Observer<SessionAdmins | null>): Unsubscribe
  setAdminEmails(sessionId: string, emails: string[]): Promise<void>
}

export interface QuestionWriteContext {
  uid: string
  moderation: boolean
}

export interface QuestionRepository {
  observeApproved(sessionId: string, observer: Observer<Question[]>): Unsubscribe
  observeByAuthor(sessionId: string, uid: string, observer: Observer<Question[]>): Unsubscribe
  observeAll(sessionId: string, observer: Observer<Question[]>): Unsubscribe
  create(sessionId: string, draft: QuestionDraft, context: QuestionWriteContext): Promise<void>
  edit(
    sessionId: string,
    question: Question,
    draft: QuestionDraft,
    moderation: boolean,
  ): Promise<void>
  remove(sessionId: string, questionId: string): Promise<void>
  vote(sessionId: string, questionId: string, uid: string, plan: VotePlan): Promise<void>
  setStatus(sessionId: string, questionId: string, status: QuestionStatus): Promise<void>
  setFavorite(sessionId: string, questionId: string, isFavorite: boolean): Promise<void>
  setLabels(sessionId: string, questionId: string, labelIds: string[]): Promise<void>
}

export interface LabelRepository {
  observe(sessionId: string, observer: Observer<Label[]>): Unsubscribe
  create(sessionId: string, draft: LabelDraft): Promise<void>
  update(sessionId: string, labelId: string, draft: LabelDraft): Promise<void>
  /** Elimina la etiqueta y la quita de todas las preguntas que la tengan. */
  remove(sessionId: string, labelId: string): Promise<void>
}

export interface ReplyDraft {
  questionId: string
  text: string
  authorName: string | null
}

export interface ReplyRepository {
  observe(sessionId: string, observer: Observer<Reply[]>): Unsubscribe
  create(
    sessionId: string,
    draft: ReplyDraft,
    author: { uid: string; isAdmin: boolean },
  ): Promise<void>
  remove(sessionId: string, replyId: string): Promise<void>
}

export interface Repositories {
  sessions: SessionRepository
  sessionAdmins: SessionAdminsRepository
  questions: QuestionRepository
  labels: LabelRepository
  replies: ReplyRepository
}
