import { useMemo } from 'react'
import type {
  Question,
  QuestionDraft,
  QuestionStatus,
  Session,
  VoteDirection,
} from '@/domain/models'
import { getVoteState, planVote } from '@/domain/votes'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'

/** Todas las mutaciones sobre preguntas de una sesión, con feedback unificado. */
export function useQuestionActions(session: Session | null, uid: string | null) {
  const messages = useMessages()
  const { questions } = useRepositories()
  const { run, pending } = useAsyncAction()

  return useMemo(() => {
    const sessionId = session?.id ?? ''
    const moderation = session?.settings.moderation ?? false

    return {
      pending,
      create: (draft: QuestionDraft) => {
        if (!uid) return Promise.resolve(false)
        return run(() => questions.create(sessionId, draft, { uid, moderation }), {
          success: moderation ? messages.composer.sentForReview : messages.composer.sent,
          error: messages.composer.error,
        })
      },
      edit: (question: Question, draft: QuestionDraft) =>
        run(() => questions.edit(sessionId, question, draft, moderation)),
      remove: (questionId: string) => run(() => questions.remove(sessionId, questionId)),
      vote: (question: Question, direction: VoteDirection) => {
        if (!uid) return Promise.resolve(false)
        const plan = planVote(getVoteState(question, uid), direction)
        return run(() => questions.vote(sessionId, question.id, uid, plan))
      },
      setStatus: (questionId: string, status: QuestionStatus) =>
        run(() => questions.setStatus(sessionId, questionId, status)),
      setFavorite: (questionId: string, isFavorite: boolean) =>
        run(() => questions.setFavorite(sessionId, questionId, isFavorite)),
      setLabels: (questionId: string, labelIds: string[]) =>
        run(() => questions.setLabels(sessionId, questionId, labelIds)),
    }
  }, [session, uid, questions, run, pending, messages])
}

export type QuestionActions = ReturnType<typeof useQuestionActions>
