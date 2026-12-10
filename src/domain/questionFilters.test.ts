import { makeQuestion } from '@/test/factories'
import {
  buildAdminPredicate,
  countByStatus,
  isVisibleToParticipant,
  mergeQuestions,
} from './questionFilters'

describe('buildAdminPredicate (FR-052, FR-054)', () => {
  const favorite = makeQuestion({ isFavorite: true, labelIds: ['frontend'] })
  const plain = makeQuestion({ labelIds: ['backend'] })
  const banned = makeQuestion({ status: 'banned', isFavorite: true })
  const all = [favorite, plain, banned]

  it('filtra por estado', () => {
    const predicate = buildAdminPredicate({
      status: 'approved',
      favoritesOnly: false,
      labelId: null,
    })
    expect(all.filter(predicate)).toEqual([favorite, plain])
  })

  it('combina favoritas y etiqueta', () => {
    expect(
      all.filter(buildAdminPredicate({ status: 'approved', favoritesOnly: true, labelId: null })),
    ).toEqual([favorite])
    expect(
      all.filter(
        buildAdminPredicate({ status: 'approved', favoritesOnly: false, labelId: 'backend' }),
      ),
    ).toEqual([plain])
    expect(
      all.filter(
        buildAdminPredicate({ status: 'approved', favoritesOnly: true, labelId: 'backend' }),
      ),
    ).toEqual([])
  })
})

describe('isVisibleToParticipant (FR-024)', () => {
  it('ve publicadas y sus propias en revisión, nunca baneadas', () => {
    expect(isVisibleToParticipant(makeQuestion({ status: 'approved' }), 'me')).toBe(true)
    expect(isVisibleToParticipant(makeQuestion({ status: 'pending', authorId: 'me' }), 'me')).toBe(
      true,
    )
    expect(
      isVisibleToParticipant(makeQuestion({ status: 'pending', authorId: 'other' }), 'me'),
    ).toBe(false)
    expect(isVisibleToParticipant(makeQuestion({ status: 'banned', authorId: 'me' }), 'me')).toBe(
      false,
    )
  })
})

describe('mergeQuestions', () => {
  it('une listas sin duplicar y con la versión más reciente', () => {
    const a = makeQuestion({ id: 'same', text: 'vieja' })
    const b = makeQuestion({ id: 'same', text: 'nueva' })
    const c = makeQuestion({ id: 'other' })
    const merged = mergeQuestions([a, c], [b])
    expect(merged).toHaveLength(2)
    expect(merged.find((question) => question.id === 'same')?.text).toBe('nueva')
  })
})

describe('countByStatus', () => {
  it('cuenta por estado', () => {
    const list = [
      makeQuestion(),
      makeQuestion({ status: 'pending' }),
      makeQuestion({ status: 'pending' }),
    ]
    expect(countByStatus(list)).toEqual({ approved: 1, pending: 2, banned: 0 })
  })
})
