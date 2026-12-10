import {
  documentId,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  doc,
  type Firestore,
} from 'firebase/firestore'
import { generateJoinCode } from '@/domain/joinCode'
import { createDefaultSettings } from '@/domain/settings'
import { normalizeEmail } from '@/domain/validation'
import type { Session, SessionDraft, SessionSettings } from '@/domain/models'
import { chunk, isPermissionDenied, observeDoc } from '../firestore/helpers'
import { createRefs } from '../firestore/refs'
import type { AdminIdentity, Observer, SessionRepository, Unsubscribe } from './types'

const MAX_CODE_ATTEMPTS = 5
const IN_QUERY_LIMIT = 30

const byNewest = (a: Session, b: Session) =>
  (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)

export class FirestoreSessionRepository implements SessionRepository {
  private readonly refs: ReturnType<typeof createRefs>
  private readonly db: Firestore

  constructor(db: Firestore) {
    this.db = db
    this.refs = createRefs(db)
  }

  async create(draft: SessionDraft, owner: AdminIdentity): Promise<string> {
    const ownerEmail = normalizeEmail(owner.email)
    let lastError: unknown

    // Si el código ya existe, las reglas rechazan el batch: se reintenta con otro.
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
      const sessionRef = doc(this.refs.sessions())
      const code = generateJoinCode()
      const batch = writeBatch(this.db)

      batch.set(this.refs.sessionRaw(sessionRef.id), {
        title: draft.title.trim(),
        description: draft.description.trim(),
        code,
        ownerId: owner.uid,
        settings: createDefaultSettings(),
        createdAt: serverTimestamp(),
      })
      batch.set(this.refs.sessionAdminsRaw(sessionRef.id), {
        ownerId: owner.uid,
        ownerEmail,
        adminEmails: [ownerEmail],
      })
      batch.set(this.refs.sessionCode(code), { sessionId: sessionRef.id })

      try {
        await batch.commit()
        return sessionRef.id
      } catch (error) {
        if (!isPermissionDenied(error)) throw error
        lastError = error
      }
    }
    throw lastError
  }

  observe(sessionId: string, observer: Observer<Session | null>): Unsubscribe {
    return observeDoc(this.refs.session(sessionId), observer)
  }

  observeForAdmin(email: string, observer: Observer<Session[]>): Unsubscribe {
    const adminsQuery = query(
      this.refs.sessionAdminsCollection(),
      where('adminEmails', 'array-contains', normalizeEmail(email)),
    )
    let version = 0

    return onSnapshot(
      adminsQuery,
      (snapshot) => {
        const currentVersion = (version += 1)
        const ids = snapshot.docs.map((item) => item.id)
        this.fetchSessions(ids)
          .then((sessions) => {
            // Ignora respuestas de snapshots anteriores que llegan tarde.
            if (currentVersion === version) observer.next(sessions.sort(byNewest))
          })
          .catch((error: unknown) => observer.error(toError(error)))
      },
      (error) => observer.error(error),
    )
  }

  async findIdByCode(code: string): Promise<string | null> {
    const snapshot = await getDoc(this.refs.sessionCode(code))
    const sessionId: unknown = snapshot.data()?.sessionId
    return typeof sessionId === 'string' ? sessionId : null
  }

  async updateDetails(sessionId: string, draft: SessionDraft): Promise<void> {
    await updateDoc(this.refs.sessionRaw(sessionId), {
      title: draft.title.trim(),
      description: draft.description.trim(),
    })
  }

  async updateSettings(sessionId: string, settings: SessionSettings): Promise<void> {
    await updateDoc(this.refs.sessionRaw(sessionId), { settings })
  }

  private async fetchSessions(ids: string[]): Promise<Session[]> {
    if (ids.length === 0) return []
    const results = await Promise.all(
      chunk(ids, IN_QUERY_LIMIT).map((group) =>
        getDocs(query(this.refs.sessions(), where(documentId(), 'in', group))),
      ),
    )
    return results.flatMap((result) => result.docs.map((item) => item.data()))
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}
