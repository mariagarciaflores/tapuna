import type { Question } from './models'
import { getScore } from './votes'

/** Strategy: cada criterio de orden es un comparador intercambiable. */
export type QuestionComparator = (a: Question, b: Question) => number

export const SORT_KEYS = ['popular', 'recent', 'oldest'] as const
export type SortKey = (typeof SORT_KEYS)[number]

const time = (date: Date | null): number => date?.getTime() ?? Number.MAX_SAFE_INTEGER

const byNewest: QuestionComparator = (a, b) => time(b.createdAt) - time(a.createdAt)
const byOldest: QuestionComparator = (a, b) => time(a.createdAt) - time(b.createdAt)
const byScore: QuestionComparator = (a, b) => getScore(b) - getScore(a)

/** Combina comparadores: usa el siguiente solo si hay empate. */
const chain =
  (...comparators: QuestionComparator[]): QuestionComparator =>
  (a, b) => {
    for (const compare of comparators) {
      const result = compare(a, b)
      if (result !== 0) return result
    }
    return 0
  }

export const SORT_STRATEGIES: Record<SortKey, QuestionComparator> = {
  popular: chain(byScore, byNewest),
  recent: byNewest,
  oldest: byOldest,
}

export function sortQuestions(questions: readonly Question[], key: SortKey): Question[] {
  return [...questions].sort(SORT_STRATEGIES[key])
}
