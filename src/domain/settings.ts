import { LIMITS } from './constants'
import type { SessionSettings } from './models'

/** Factory: ajustes por defecto de una sesión nueva (equivalentes a Slido). */
export function createDefaultSettings(): SessionSettings {
  return {
    moderation: false,
    replies: false,
    characterLimit: LIMITS.characterLimit.default,
    labels: false,
    downvotes: false,
  }
}

export function isValidCharacterLimit(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= LIMITS.characterLimit.min &&
    value <= LIMITS.characterLimit.max
  )
}

/** Claves de los ajustes booleanos, en el orden en que se muestran. */
export const TOGGLE_SETTINGS = ['moderation', 'replies', 'labels', 'downvotes'] as const
export type ToggleSettingKey = (typeof TOGGLE_SETTINGS)[number]
