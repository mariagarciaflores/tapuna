import { makeQuestion } from '@/test/factories'
import { sortQuestions } from './questionSorting'

const older = makeQuestion({
  id: 'older',
  createdAt: new Date('2026-01-01T10:00:00Z'),
  upvoterIds: ['a', 'b'],
})
const newer = makeQuestion({ id: 'newer', createdAt: new Date('2026-01-01T12:00:00Z') })
const middle = makeQuestion({
  id: 'middle',
  createdAt: new Date('2026-01-01T11:00:00Z'),
  upvoterIds: ['a', 'b'],
})

const ids = (list: { id: string }[]) => list.map((item) => item.id)

describe('sortQuestions (FR-025, FR-055)', () => {
  it('más recientes primero', () => {
    expect(ids(sortQuestions([older, newer, middle], 'recent'))).toEqual([
      'newer',
      'middle',
      'older',
    ])
  })

  it('más antiguas primero', () => {
    expect(ids(sortQuestions([newer, older, middle], 'oldest'))).toEqual([
      'older',
      'middle',
      'newer',
    ])
  })

  it('populares: por puntaje y, si empatan, la más reciente', () => {
    expect(ids(sortQuestions([older, newer, middle], 'popular'))).toEqual([
      'middle',
      'older',
      'newer',
    ])
  })

  it('una pregunta recién enviada (sin fecha aún) aparece como la más reciente', () => {
    const pending = makeQuestion({ id: 'pending', createdAt: null })
    expect(ids(sortQuestions([older, pending], 'recent'))[0]).toBe('pending')
  })

  it('no muta el array original', () => {
    const input = [older, newer]
    sortQuestions(input, 'recent')
    expect(ids(input)).toEqual(['older', 'newer'])
  })
})
