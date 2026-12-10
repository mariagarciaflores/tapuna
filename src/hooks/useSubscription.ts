import { useEffect, useState } from 'react'
import type { Observer, Unsubscribe } from '@/services/repositories/types'

export type Subscribe<T> = (observer: Observer<T>) => Unsubscribe

export interface SubscriptionState<T> {
  data: T
  loading: boolean
  error: Error | null
}

/**
 * DRY: conecta cualquier suscripción en tiempo real a estado de React.
 * `subscribe` debe estar memoizado (useCallback); si es `null`, no se suscribe.
 */
export function useSubscription<T>(
  subscribe: Subscribe<T> | null,
  initialData: T,
): SubscriptionState<T> {
  const [state, setState] = useState<SubscriptionState<T> & { source: Subscribe<T> | null }>({
    data: initialData,
    loading: subscribe !== null,
    error: null,
    source: subscribe,
  })

  // Si cambia la fuente, se reinicia el estado durante el render (patrón recomendado por React).
  if (state.source !== subscribe) {
    setState({ data: initialData, loading: subscribe !== null, error: null, source: subscribe })
  }

  useEffect(() => {
    if (!subscribe) return undefined
    return subscribe({
      next: (data) => setState({ data, loading: false, error: null, source: subscribe }),
      error: (error) => setState((previous) => ({ ...previous, loading: false, error })),
    })
  }, [subscribe])

  return { data: state.data, loading: state.loading, error: state.error }
}
