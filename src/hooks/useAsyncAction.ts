import { useCallback, useRef, useState } from 'react'
import { useNotify } from '@/components/notifications/notificationContext'
import { useMessages } from '@/i18n'
import { isPermissionDenied } from '@/services/firestore/helpers'

interface RunOptions {
  /** Mensaje a mostrar si la acción termina bien. */
  success?: string
  /** Mensaje a mostrar si falla (por defecto, uno genérico). */
  error?: string
}

/**
 * DRY para mutaciones: estado `pending`, manejo de errores y notificación.
 * Devuelve `true` si la acción terminó bien.
 */
export function useAsyncAction() {
  const notify = useNotify()
  const messages = useMessages()
  const [pending, setPending] = useState(false)
  const inFlight = useRef(0)

  const run = useCallback(
    async (action: () => Promise<unknown>, options: RunOptions = {}): Promise<boolean> => {
      inFlight.current += 1
      setPending(true)
      try {
        await action()
        if (options.success) notify(options.success, 'success')
        return true
      } catch (error) {
        const message = isPermissionDenied(error)
          ? messages.common.permissionDenied
          : (options.error ?? messages.common.genericError)
        notify(message, 'error')
        if (import.meta.env.DEV) console.error(error)
        return false
      } finally {
        inFlight.current -= 1
        if (inFlight.current === 0) setPending(false)
      }
    },
    [notify, messages],
  )

  return { run, pending }
}
