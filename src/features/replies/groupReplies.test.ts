import { makeReply } from '@/test/factories'
import { groupRepliesByQuestion } from './useReplyActions'

describe('groupRepliesByQuestion (FR-041)', () => {
  it('agrupa por pregunta en orden cronológico', () => {
    const late = makeReply({
      id: 'late',
      questionId: 'q1',
      createdAt: new Date('2026-01-01T12:00:00Z'),
    })
    const early = makeReply({
      id: 'early',
      questionId: 'q1',
      createdAt: new Date('2026-01-01T10:00:00Z'),
    })
    const other = makeReply({ id: 'other', questionId: 'q2' })
    const groups = groupRepliesByQuestion([late, other, early])
    expect(groups.get('q1')?.map((reply) => reply.id)).toEqual(['early', 'late'])
    expect(groups.get('q2')).toHaveLength(1)
    expect(groups.get('q3')).toBeUndefined()
  })
})
