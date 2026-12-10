import type { Firestore } from 'firebase/firestore'
import { FirestoreLabelRepository } from './firestoreLabelRepository'
import { FirestoreQuestionRepository } from './firestoreQuestionRepository'
import { FirestoreReplyRepository } from './firestoreReplyRepository'
import { FirestoreSessionAdminsRepository } from './firestoreSessionAdminsRepository'
import { FirestoreSessionRepository } from './firestoreSessionRepository'
import type { Repositories } from './types'

/** Factory: crea todos los repositorios contra una instancia de Firestore. */
export function createFirestoreRepositories(db: Firestore): Repositories {
  return {
    sessions: new FirestoreSessionRepository(db),
    sessionAdmins: new FirestoreSessionAdminsRepository(db),
    questions: new FirestoreQuestionRepository(db),
    labels: new FirestoreLabelRepository(db),
    replies: new FirestoreReplyRepository(db),
  }
}

export type * from './types'
