import {
  addDoc,
  arrayRemove,
  arrayUnion,
  deleteDoc,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type FieldValue,
  type Firestore,
} from 'firebase/firestore'
import type { Question, QuestionDraft, QuestionStatus } from '@/domain/models'
import type { ListOperation, VotePlan } from '@/domain/votes'
import { observeQuery } from '../firestore/helpers'
import { createRefs } from '../firestore/refs'
import type { Observer, QuestionRepository, QuestionWriteContext, Unsubscribe } from './types'

function toArrayOperation(operation: ListOperation, uid: string): FieldValue | undefined {
  if (operation === 'add') return arrayUnion(uid)
  if (operation === 'remove') return arrayRemove(uid)
  return undefined
}

export class FirestoreQuestionRepository implements QuestionRepository {
  private readonly refs: ReturnType<typeof createRefs>

  constructor(db: Firestore) {
    this.refs = createRefs(db)
  }

  observeApproved(sessionId: string, observer: Observer<Question[]>): Unsubscribe {
    return observeQuery(
      query(this.refs.questions(sessionId), where('status', '==', 'approved')),
      observer,
    )
  }

  observeByAuthor(sessionId: string, uid: string, observer: Observer<Question[]>): Unsubscribe {
    return observeQuery(
      query(this.refs.questions(sessionId), where('authorId', '==', uid)),
      observer,
    )
  }

  observeAll(sessionId: string, observer: Observer<Question[]>): Unsubscribe {
    return observeQuery(this.refs.questions(sessionId), observer)
  }

  async create(
    sessionId: string,
    draft: QuestionDraft,
    context: QuestionWriteContext,
  ): Promise<void> {
    await addDoc(this.refs.questionsRaw(sessionId), {
      text: draft.text.trim(),
      authorId: context.uid,
      authorName: draft.authorName,
      status: context.moderation ? 'pending' : 'approved',
      isFavorite: false,
      labelIds: [],
      upvoterIds: [],
      downvoterIds: [],
      isEdited: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  async edit(
    sessionId: string,
    question: Question,
    draft: QuestionDraft,
    moderation: boolean,
  ): Promise<void> {
    await updateDoc(this.refs.questionRaw(sessionId, question.id), {
      text: draft.text.trim(),
      authorName: draft.authorName,
      isEdited: true,
      status: moderation ? 'pending' : question.status,
      updatedAt: serverTimestamp(),
    })
  }

  async remove(sessionId: string, questionId: string): Promise<void> {
    await deleteDoc(this.refs.questionRaw(sessionId, questionId))
  }

  async vote(sessionId: string, questionId: string, uid: string, plan: VotePlan): Promise<void> {
    const changes: Record<string, FieldValue> = {}
    const up = toArrayOperation(plan.upvoterIds, uid)
    const down = toArrayOperation(plan.downvoterIds, uid)
    if (up) changes.upvoterIds = up
    if (down) changes.downvoterIds = down
    if (Object.keys(changes).length === 0) return
    await updateDoc(this.refs.questionRaw(sessionId, questionId), changes)
  }

  async setStatus(sessionId: string, questionId: string, status: QuestionStatus): Promise<void> {
    await this.adminUpdate(sessionId, questionId, { status })
  }

  async setFavorite(sessionId: string, questionId: string, isFavorite: boolean): Promise<void> {
    await this.adminUpdate(sessionId, questionId, { isFavorite })
  }

  async setLabels(sessionId: string, questionId: string, labelIds: string[]): Promise<void> {
    await this.adminUpdate(sessionId, questionId, { labelIds })
  }

  private async adminUpdate(
    sessionId: string,
    questionId: string,
    changes: Record<string, unknown>,
  ) {
    await updateDoc(this.refs.questionRaw(sessionId, questionId), {
      ...changes,
      updatedAt: serverTimestamp(),
    })
  }
}
