import { createDefaultSettings, isValidCharacterLimit } from './settings'
import {
  isValidEmail,
  isValidHexColor,
  isValidLabelName,
  isValidSessionTitle,
  normalizeAuthorName,
  normalizeEmail,
  validateMessageText,
} from './validation'

describe('validateMessageText (FR-020)', () => {
  it('valida vacío y longitud usando el texto recortado', () => {
    expect(validateMessageText('   ', 10)).toBe('empty')
    expect(validateMessageText('x'.repeat(11), 10)).toBe('tooLong')
    expect(validateMessageText(`  ${'x'.repeat(10)}  `, 10)).toBeNull()
  })
})

describe('normalizeAuthorName (FR-021)', () => {
  it('vacío → null; recorta a 50', () => {
    expect(normalizeAuthorName('   ')).toBeNull()
    expect(normalizeAuthorName(' Ana ')).toBe('Ana')
    expect(normalizeAuthorName('x'.repeat(80))).toHaveLength(50)
  })
})

describe('emails (FR-015)', () => {
  it('normaliza y valida', () => {
    expect(normalizeEmail(' Ana@Gmail.COM ')).toBe('ana@gmail.com')
    expect(isValidEmail('ana@gmail.com')).toBe(true)
    expect(isValidEmail('ana@')).toBe(false)
  })
})

describe('otros validadores', () => {
  it('color, etiqueta y título', () => {
    expect(isValidHexColor('#4F46E5')).toBe(true)
    expect(isValidHexColor('red')).toBe(false)
    expect(isValidLabelName('')).toBe(false)
    expect(isValidLabelName('x'.repeat(31))).toBe(false)
    expect(isValidSessionTitle('Meetup')).toBe(true)
    expect(isValidSessionTitle(' ')).toBe(false)
  })
})

describe('settings (Historia 7)', () => {
  it('defaults como Slido: todo apagado y 160 caracteres', () => {
    expect(createDefaultSettings()).toEqual({
      moderation: false,
      replies: false,
      characterLimit: 160,
      labels: false,
      downvotes: false,
    })
  })

  it('límite entre 20 y 1000, entero', () => {
    expect(isValidCharacterLimit(20)).toBe(true)
    expect(isValidCharacterLimit(1000)).toBe(true)
    expect(isValidCharacterLimit(19)).toBe(false)
    expect(isValidCharacterLimit(1001)).toBe(false)
    expect(isValidCharacterLimit(100.5)).toBe(false)
  })
})
