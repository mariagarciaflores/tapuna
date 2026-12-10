import { JOIN_CODE } from './constants'
import { generateJoinCode, isValidJoinCode, normalizeJoinCode } from './joinCode'

describe('generateJoinCode (FR-011)', () => {
  it('genera códigos válidos de 6 caracteres sin ambiguos', () => {
    for (let index = 0; index < 200; index += 1) {
      const code = generateJoinCode()
      expect(code).toHaveLength(JOIN_CODE.length)
      expect(isValidJoinCode(code)).toBe(true)
      expect(code).not.toMatch(/[01OI]/)
    }
  })

  it('usa la fuente aleatoria inyectada', () => {
    const fixed = (buffer: Uint32Array<ArrayBuffer>) => buffer.fill(0)
    expect(generateJoinCode(fixed)).toBe('AAAAAA')
  })
})

describe('normalizeJoinCode', () => {
  it('quita espacios, # y guiones y pasa a mayúsculas', () => {
    expect(normalizeJoinCode(' #ab c-234 ')).toBe('ABC234')
  })
})

describe('isValidJoinCode', () => {
  it('rechaza longitudes o caracteres inválidos', () => {
    expect(isValidJoinCode('ABC23')).toBe(false)
    expect(isValidJoinCode('ABC2340')).toBe(false)
    expect(isValidJoinCode('ABC0OI')).toBe(false)
    expect(isValidJoinCode('abc234')).toBe(false)
  })
})
