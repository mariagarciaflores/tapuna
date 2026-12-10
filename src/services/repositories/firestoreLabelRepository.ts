import {
  addDoc,
  arrayRemove,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import type { Label, LabelDraft } from '@/domain/models'
import { chunk, observeQuery } from '../firestore/helpers'
import { createRefs } from '../firestore/refs'
import type { LabelRepository, Observer, Unsubscribe } from './types'

/** Límite de operaciones por batch en Firestore. */
const BATCH_LIMIT = 500

export class FirestoreLabelRepository implements LabelRepository {
  private readonly refs: ReturnType<typeof createRefs>
  private readonly db: Firestore

  constructor(db: Firestore) {
    this.db = db
    this.refs = createRefs(db)
  }

  observe(sessionId: string, observer: Observer<Label[]>): Unsubscribe {
    return observeQuery(this.refs.labels(sessionId), {
      next: (labels) => observer.next([...labels].sort((a, b) => a.name.localeCompare(b.name))),
      error: observer.error,
    })
  }

  async create(sessionId: string, draft: LabelDraft): Promise<void> {
    await addDoc(this.refs.labelsRaw(sessionId), {
      name: draft.name.trim(),
      color: draft.color,
      createdAt: serverTimestamp(),
    })
  }

  async update(sessionId: string, labelId: string, draft: LabelDraft): Promise<void> {
    await updateDoc(this.refs.labelRaw(sessionId, labelId), {
      name: draft.name.trim(),
      color: draft.color,
    })
  }

  async remove(sessionId: string, labelId: string): Promise<void> {
    const tagged = await getDocs(
      query(this.refs.questionsRaw(sessionId), where('labelIds', 'array-contains', labelId)),
    )
    // Se reserva 1 operación por batch para el borrado de la etiqueta.
    const groups = chunk(
      tagged.docs.map((item) => item.ref),
      BATCH_LIMIT - 1,
    )
    if (groups.length === 0) groups.push([])

    // La etiqueta se borra en el último batch, después de limpiar todas las preguntas.
    for (const [index, group] of groups.entries()) {
      const batch = writeBatch(this.db)
      for (const ref of group) {
        batch.update(ref, { labelIds: arrayRemove(labelId), updatedAt: serverTimestamp() })
      }
      if (index === groups.length - 1) batch.delete(this.refs.labelRaw(sessionId, labelId))
      await batch.commit()
    }
  }
}
