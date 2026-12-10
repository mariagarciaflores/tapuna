import { es, type Messages } from './es'

/**
 * Idioma activo. Hoy solo español; para soportar varios idiomas, convierte esto
 * en un contexto que elija entre varios objetos `Messages`.
 */
export const messages: Messages = es

export function useMessages(): Messages {
  return messages
}

export type { Messages }
