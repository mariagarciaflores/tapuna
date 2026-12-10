import { useSyncExternalStore } from 'react'

const TICK_MS = 30_000

/**
 * Reloj compartido: un único intervalo para toda la app, sin importar cuántos
 * componentes lo usen. Mantiene el render puro (sin `new Date()` en el render)
 * y hace que "hace 5 minutos" se actualice solo.
 */
let now = new Date()
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | null = null

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!timer) {
    now = new Date()
    timer = setInterval(() => {
      now = new Date()
      for (const notify of listeners) notify()
    }, TICK_MS)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = null
    }
  }
}

const getSnapshot = () => now

export function useNow(): Date {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
