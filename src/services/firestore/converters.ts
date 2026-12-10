import type {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
} from 'firebase/firestore'
import { createDefaultSettings } from '@/domain/settings'
import type {
  Label,
  Question,
  Reply,
  Session,
  SessionAdmins,
  SessionSettings,
} from '@/domain/models'
import {
  asBoolean,
  asDate,
  asNullableString,
  asNumber,
  asQuestionStatus,
  asRecord,
  asString,
  asStringArray,
  type RawData,
} from './parsers'

/**
 * Adapter genérico Firestore ↔ dominio. Solo se usa para LECTURA:
 * las escrituras construyen su payload explícito en cada repositorio
 * (con `serverTimestamp()` y solo los campos permitidos por las reglas).
 */
function createReadConverter<T extends { id: string }>(
  parse: (id: string, data: RawData) => T,
): FirestoreDataConverter<T> {
  return {
    toFirestore(model: T): DocumentData {
      const { id: _id, ...data } = model
      return data
    },
    fromFirestore(snapshot: QueryDocumentSnapshot, options?: SnapshotOptions): T {
      // 'estimate': un documento recién escrito tiene fecha aproximada en vez de null.
      const data = snapshot.data({ ...options, serverTimestamps: 'estimate' })
      return parse(snapshot.id, data)
    },
  }
}

export function parseSettings(value: unknown): SessionSettings {
  const raw = asRecord(value)
  const defaults = createDefaultSettings()
  return {
    moderation: asBoolean(raw.moderation, defaults.moderation),
    replies: asBoolean(raw.replies, defaults.replies),
    characterLimit: asNumber(raw.characterLimit, defaults.characterLimit),
    labels: asBoolean(raw.labels, defaults.labels),
    downvotes: asBoolean(raw.downvotes, defaults.downvotes),
  }
}

export const sessionConverter = createReadConverter<Session>((id, data) => ({
  id,
  title: asString(data.title),
  description: asString(data.description),
  code: asString(data.code),
  ownerId: asString(data.ownerId),
  settings: parseSettings(data.settings),
  createdAt: asDate(data.createdAt),
}))

export const sessionAdminsConverter = createReadConverter<SessionAdmins & { id: string }>(
  (id, data) => ({
    id,
    sessionId: id,
    ownerId: asString(data.ownerId),
    ownerEmail: asString(data.ownerEmail),
    adminEmails: asStringArray(data.adminEmails),
  }),
)

export const questionConverter = createReadConverter<Question>((id, data) => ({
  id,
  text: asString(data.text),
  authorId: asString(data.authorId),
  authorName: asNullableString(data.authorName),
  status: asQuestionStatus(data.status),
  isFavorite: asBoolean(data.isFavorite),
  labelIds: asStringArray(data.labelIds),
  upvoterIds: asStringArray(data.upvoterIds),
  downvoterIds: asStringArray(data.downvoterIds),
  isEdited: asBoolean(data.isEdited),
  createdAt: asDate(data.createdAt),
  updatedAt: asDate(data.updatedAt),
}))

export const labelConverter = createReadConverter<Label>((id, data) => ({
  id,
  name: asString(data.name),
  color: asString(data.color),
  createdAt: asDate(data.createdAt),
}))

export const replyConverter = createReadConverter<Reply>((id, data) => ({
  id,
  questionId: asString(data.questionId),
  text: asString(data.text),
  authorId: asString(data.authorId),
  authorName: asNullableString(data.authorName),
  isAdmin: asBoolean(data.isAdmin),
  createdAt: asDate(data.createdAt),
}))
