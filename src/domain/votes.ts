import type { Question, VoteDirection } from './models'

export type VoteState = VoteDirection | null
export type ListOperation = 'add' | 'remove' | 'none'

export interface VotePlan {
  upvoterIds: ListOperation
  downvoterIds: ListOperation
}

export function getVoteState(
  question: Pick<Question, 'upvoterIds' | 'downvoterIds'>,
  uid: string,
): VoteState {
  if (question.upvoterIds.includes(uid)) return 'up'
  if (question.downvoterIds.includes(uid)) return 'down'
  return null
}

export function getScore(question: Pick<Question, 'upvoterIds' | 'downvoterIds'>): number {
  return question.upvoterIds.length - question.downvoterIds.length
}

/**
 * Calcula qué hacer con cada lista al pulsar un voto.
 * - Pulsar el voto que ya tienes lo retira.
 * - Pulsar el contrario lo cambia (nunca quedan ambos).
 */
export function planVote(current: VoteState, pressed: VoteDirection): VotePlan {
  if (current === pressed) {
    return pressed === 'up'
      ? { upvoterIds: 'remove', downvoterIds: 'none' }
      : { upvoterIds: 'none', downvoterIds: 'remove' }
  }
  return pressed === 'up'
    ? { upvoterIds: 'add', downvoterIds: current === 'down' ? 'remove' : 'none' }
    : { upvoterIds: current === 'up' ? 'remove' : 'none', downvoterIds: 'add' }
}
