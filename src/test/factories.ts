import type { Label, Question, Reply } from '@/domain/models'

let sequence = 0
const nextId = (prefix: string) => `${prefix}-${(sequence += 1)}`

export function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: nextId('q'),
    text: '¿Cómo funcionan los signals?',
    authorId: 'author',
    authorName: null,
    status: 'approved',
    isFavorite: false,
    labelIds: [],
    upvoterIds: [],
    downvoterIds: [],
    isEdited: false,
    createdAt: new Date('2026-12-10T10:00:00Z'),
    updatedAt: new Date('2026-12-10T10:00:00Z'),
    ...overrides,
  }
}

export function makeLabel(overrides: Partial<Label> = {}): Label {
  return { id: nextId('l'), name: 'Frontend', color: '#4F46E5', createdAt: null, ...overrides }
}

export function makeReply(overrides: Partial<Reply> = {}): Reply {
  return {
    id: nextId('r'),
    questionId: 'q-1',
    text: 'Respuesta',
    authorId: 'someone',
    authorName: null,
    isAdmin: false,
    createdAt: new Date('2026-12-10T10:00:00Z'),
    ...overrides,
  }
}
