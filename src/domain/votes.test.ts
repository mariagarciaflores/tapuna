import { makeQuestion } from '@/test/factories'
import { getScore, getVoteState, planVote } from './votes'

describe('getVoteState (FR-030, FR-031)', () => {
  it('detecta upvote, downvote o ninguno', () => {
    const question = makeQuestion({ upvoterIds: ['a'], downvoterIds: ['b'] })
    expect(getVoteState(question, 'a')).toBe('up')
    expect(getVoteState(question, 'b')).toBe('down')
    expect(getVoteState(question, 'c')).toBeNull()
  })
})

describe('getScore', () => {
  it('resta downvotes a upvotes', () => {
    expect(getScore(makeQuestion({ upvoterIds: ['a', 'b', 'c'], downvoterIds: ['d'] }))).toBe(2)
  })
})

describe('planVote', () => {
  it.each([
    [null, 'up', { upvoterIds: 'add', downvoterIds: 'none' }],
    [null, 'down', { upvoterIds: 'none', downvoterIds: 'add' }],
    ['up', 'up', { upvoterIds: 'remove', downvoterIds: 'none' }],
    ['down', 'down', { upvoterIds: 'none', downvoterIds: 'remove' }],
    ['down', 'up', { upvoterIds: 'add', downvoterIds: 'remove' }],
    ['up', 'down', { upvoterIds: 'remove', downvoterIds: 'add' }],
  ] as const)('estado %s + pulsar %s', (current, pressed, expected) => {
    expect(planVote(current, pressed)).toEqual(expected)
  })
})
