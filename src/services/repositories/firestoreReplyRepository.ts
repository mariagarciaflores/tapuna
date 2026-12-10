import { addDoc, deleteDoc, serverTimestamp, type Firestore } from 'firebase/firestore'
import type { Reply } from '@/domain/models'
import { observeQuery } from '../firestore/helpers'
import { createRefs } from '../firestore/refs'
import type { Observer, ReplyDraft, ReplyRepository, Unsubscribe } from './types'

export class FirestoreReplyRepository implements ReplyRepository {
  private readonly refs: ReturnType<typeof createRefs>

  constructor(db: Firestore) {
    this.refs = createRefs(db)
  }

  observe(sessionId: string, observer: Observer<Reply[]>): Unsubscribe {
    return observeQuery(this.refs.replies(sessionId), observer)
  }

  async create(
    sessionId: string,
    draft: ReplyDraft,
    author: { uid: string; isAdmin: boolean },
  ): Promise<void> {
    await addDoc(this.refs.repliesRaw(sessionId), {
      questionId: draft.questionId,
      text: draft.text.trim(),
      authorId: author.uid,
      authorName: draft.authorName,
      isAdmin: author.isAdmin,
      createdAt: serverTimestamp(),
    })
  }

  async remove(sessionId: string, replyId: string): Promise<void> {
    await deleteDoc(this.refs.replyRaw(sessionId, replyId))
  }
}
