import { updateDoc, type Firestore } from 'firebase/firestore'
import { normalizeEmail } from '@/domain/validation'
import type { SessionAdmins } from '@/domain/models'
import { observeDoc } from '../firestore/helpers'
import { createRefs } from '../firestore/refs'
import type { Observer, SessionAdminsRepository, Unsubscribe } from './types'

export class FirestoreSessionAdminsRepository implements SessionAdminsRepository {
  private readonly refs: ReturnType<typeof createRefs>

  constructor(db: Firestore) {
    this.refs = createRefs(db)
  }

  observe(sessionId: string, observer: Observer<SessionAdmins | null>): Unsubscribe {
    return observeDoc(this.refs.sessionAdmins(sessionId), observer, {
      permissionDeniedAsNull: true,
    })
  }

  async setAdminEmails(sessionId: string, emails: string[]): Promise<void> {
    const unique = [...new Set(emails.map(normalizeEmail))]
    await updateDoc(this.refs.sessionAdminsRaw(sessionId), { adminEmails: unique })
  }
}
