import { LIMITS } from './constants'

export type TextValidationError = 'empty' | 'tooLong'

/** Valida un texto de pregunta o respuesta. Devuelve `null` si es válido. */
export function validateMessageText(
  text: string,
  characterLimit: number,
): TextValidationError | null {
  const trimmed = text.trim()
  if (trimmed.length === 0) return 'empty'
  if (trimmed.length > characterLimit) return 'tooLong'
  return null
}

/** Nombre opcional del participante: vacío → `null`. */
export function normalizeAuthorName(name: string): string | null {
  const trimmed = name.trim().slice(0, LIMITS.authorName.max)
  return trimmed.length > 0 ? trimmed : null
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email))
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color)
}

export function isValidLabelName(name: string): boolean {
  const length = name.trim().length
  return length >= LIMITS.labelName.min && length <= LIMITS.labelName.max
}

export function isValidSessionTitle(title: string): boolean {
  const length = title.trim().length
  return length >= LIMITS.sessionTitle.min && length <= LIMITS.sessionTitle.max
}
