import type { Question, QuestionStatus } from './models'

/** Strategy: predicados componibles para filtrar preguntas. */
export type QuestionPredicate = (question: Question) => boolean

export const byStatus =
  (status: QuestionStatus): QuestionPredicate =>
  (question) =>
    question.status === status

export const onlyFavorites: QuestionPredicate = (question) => question.isFavorite

export const withLabel =
  (labelId: string): QuestionPredicate =>
  (question) =>
    question.labelIds.includes(labelId)

export const allOf =
  (...predicates: QuestionPredicate[]): QuestionPredicate =>
  (question) =>
    predicates.every((predicate) => predicate(question))

export interface AdminQuestionFilter {
  status: QuestionStatus
  favoritesOnly: boolean
  labelId: string | null
}

export function buildAdminPredicate(filter: AdminQuestionFilter): QuestionPredicate {
  const predicates: QuestionPredicate[] = [byStatus(filter.status)]
  if (filter.favoritesOnly) predicates.push(onlyFavorites)
  if (filter.labelId) predicates.push(withLabel(filter.labelId))
  return allOf(...predicates)
}

/** Une listas de preguntas (p. ej. publicadas + propias) sin duplicados. */
export function mergeQuestions(...lists: ReadonlyArray<readonly Question[]>): Question[] {
  const byId = new Map<string, Question>()
  for (const list of lists) for (const question of list) byId.set(question.id, question)
  return [...byId.values()]
}

/** Lo que ve un participante: publicadas, más las suyas que no estén baneadas. */
export function isVisibleToParticipant(question: Question, uid: string): boolean {
  return (
    question.status === 'approved' || (question.authorId === uid && question.status === 'pending')
  )
}

export function countByStatus(questions: readonly Question[]): Record<QuestionStatus, number> {
  const counts: Record<QuestionStatus, number> = { pending: 0, approved: 0, banned: 0 }
  for (const question of questions) counts[question.status] += 1
  return counts
}
