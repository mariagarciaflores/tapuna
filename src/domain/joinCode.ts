import { JOIN_CODE } from './constants'

type RandomSource = (buffer: Uint32Array<ArrayBuffer>) => Uint32Array<ArrayBuffer>

const cryptoRandom: RandomSource = (buffer) => crypto.getRandomValues(buffer)

/**
 * Genera un código de sesión con aleatoriedad criptográfica.
 * El alfabeto tiene 32 símbolos (potencia de 2), así que el módulo no introduce sesgo.
 */
export function generateJoinCode(random: RandomSource = cryptoRandom): string {
  const values = random(new Uint32Array(JOIN_CODE.length))
  return Array.from(values, (value) => JOIN_CODE.alphabet[value % JOIN_CODE.alphabet.length]).join(
    '',
  )
}

/** Normaliza lo que escribe el usuario: mayúsculas, sin espacios ni '#'. */
export function normalizeJoinCode(input: string): string {
  return input.replace(/[\s#-]/g, '').toUpperCase()
}

export function isValidJoinCode(code: string): boolean {
  return JOIN_CODE.pattern.test(code)
}
