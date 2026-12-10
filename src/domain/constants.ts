/**
 * Límites de negocio. Deben coincidir con `firestore.rules`
 * (ver specs/001-live-qa/data-model.md). Si cambias uno, cambia ambos.
 */
export const LIMITS = {
  sessionTitle: { min: 1, max: 120 },
  sessionDescription: { max: 500 },
  characterLimit: { min: 20, max: 1000, default: 160 },
  authorName: { max: 50 },
  labelName: { min: 1, max: 30 },
  labelsPerQuestion: 10,
  adminsPerSession: 20,
} as const

export const JOIN_CODE = {
  /** Sin 0/O/1/I para evitar confusiones al dictarlo o leerlo. */
  alphabet: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  length: 6,
  pattern: /^[A-HJ-NP-Z2-9]{6}$/,
} as const

export const COLLECTIONS = {
  sessions: 'sessions',
  sessionAdmins: 'sessionAdmins',
  sessionCodes: 'sessionCodes',
  questions: 'questions',
  labels: 'labels',
  replies: 'replies',
} as const

export const STORAGE_KEYS = {
  participantName: 'tapuna:participant-name',
  themeMode: 'tapuna:theme-mode',
  locale: 'tapuna:locale',
} as const
