import { Timestamp } from 'firebase/firestore'
import { QUESTION_STATUSES, type QuestionStatus } from '@/domain/models'

/**
 * Lectura defensiva de datos de Firestore (`unknown` → tipos de dominio).
 * Si un documento viene incompleto, se usan valores seguros en vez de romper la UI.
 */
export type RawData = Record<string, unknown>

export const asString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback

export const asNullableString = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null

export const asBoolean = (value: unknown, fallback = false): boolean =>
  typeof value === 'boolean' ? value : fallback

export const asNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

export const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

export const asDate = (value: unknown): Date | null =>
  value instanceof Timestamp ? value.toDate() : null

export const asRecord = (value: unknown): RawData =>
  typeof value === 'object' && value !== null ? (value as RawData) : {}

export const asQuestionStatus = (value: unknown): QuestionStatus =>
  QUESTION_STATUSES.includes(value as QuestionStatus) ? (value as QuestionStatus) : 'pending'
