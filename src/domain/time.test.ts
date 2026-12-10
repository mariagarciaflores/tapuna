import { formatRelativeTime } from './time'

describe('formatRelativeTime', () => {
  const now = new Date('2026-12-10T12:00:00Z')

  it('formatea minutos y horas en español', () => {
    expect(formatRelativeTime(new Date('2026-12-10T11:55:00Z'), now)).toBe('hace 5 minutos')
    expect(formatRelativeTime(new Date('2026-12-10T10:00:00Z'), now)).toBe('hace 2 horas')
  })

  it('sin fecha devuelve cadena vacía', () => {
    expect(formatRelativeTime(null, now)).toBe('')
  })
})
