import { useMemo } from 'react'
import type { Reply } from '@/domain/models'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'

interface ReplyAuthor {
  uid: string | null
  authorName: string | null
  isAdmin: boolean
}

export function useReplyActions(sessionId: string | null, author: ReplyAuthor) {
  const messages = useMessages()
  const { replies } = useRepositories()
  const { run } = useAsyncAction()
  const { uid, authorName, isAdmin } = author

  return useMemo(
    () => ({
      reply: (questionId: string, text: string) => {
        if (!sessionId || !uid) return Promise.resolve(false)
        return run(
          () => replies.create(sessionId, { questionId, text, authorName }, { uid, isAdmin }),
          {
            error: messages.replies.error,
          },
        )
      },
      remove: (replyId: string) => {
        if (!sessionId) return Promise.resolve(false)
        return run(() => replies.remove(sessionId, replyId))
      },
    }),
    [sessionId, uid, authorName, isAdmin, replies, run, messages],
  )
}

/** Agrupa respuestas por pregunta, en orden cronológico. */
export function groupRepliesByQuestion(replies: readonly Reply[]): Map<string, Reply[]> {
  const groups = new Map<string, Reply[]>()
  const sorted = [...replies].sort(
    (a, b) => (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0),
  )
  for (const reply of sorted) {
    const list = groups.get(reply.questionId)
    if (list) list.push(reply)
    else groups.set(reply.questionId, [reply])
  }
  return groups
}
