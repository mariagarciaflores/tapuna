import { collection, doc, type Firestore } from 'firebase/firestore'
import { COLLECTIONS } from '@/domain/constants'
import {
  labelConverter,
  questionConverter,
  replyConverter,
  sessionAdminsConverter,
  sessionConverter,
} from './converters'

/** Referencias tipadas a cada colección/documento. Un solo lugar para las rutas. */
export const createRefs = (db: Firestore) => ({
  sessions: () => collection(db, COLLECTIONS.sessions).withConverter(sessionConverter),
  session: (sessionId: string) =>
    doc(db, COLLECTIONS.sessions, sessionId).withConverter(sessionConverter),
  sessionRaw: (sessionId: string) => doc(db, COLLECTIONS.sessions, sessionId),

  sessionAdminsCollection: () =>
    collection(db, COLLECTIONS.sessionAdmins).withConverter(sessionAdminsConverter),
  sessionAdmins: (sessionId: string) =>
    doc(db, COLLECTIONS.sessionAdmins, sessionId).withConverter(sessionAdminsConverter),
  sessionAdminsRaw: (sessionId: string) => doc(db, COLLECTIONS.sessionAdmins, sessionId),

  sessionCode: (code: string) => doc(db, COLLECTIONS.sessionCodes, code),

  questions: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.questions).withConverter(
      questionConverter,
    ),
  questionRaw: (sessionId: string, questionId: string) =>
    doc(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.questions, questionId),
  questionsRaw: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.questions),

  labels: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.labels).withConverter(
      labelConverter,
    ),
  labelRaw: (sessionId: string, labelId: string) =>
    doc(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.labels, labelId),
  labelsRaw: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.labels),

  replies: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.replies).withConverter(
      replyConverter,
    ),
  replyRaw: (sessionId: string, replyId: string) =>
    doc(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.replies, replyId),
  repliesRaw: (sessionId: string) =>
    collection(db, COLLECTIONS.sessions, sessionId, COLLECTIONS.replies),
})

export type Refs = ReturnType<typeof createRefs>
