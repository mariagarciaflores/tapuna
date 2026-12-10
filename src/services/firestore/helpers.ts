import { FirebaseError } from 'firebase/app'
import { onSnapshot, type DocumentReference, type Query } from 'firebase/firestore'
import type { Observer, Unsubscribe } from '../repositories/types'

/** DRY: escucha una query y entrega el array de modelos. */
export function observeQuery<T>(query: Query<T>, observer: Observer<T[]>): Unsubscribe {
  return onSnapshot(
    query,
    (snapshot) => observer.next(snapshot.docs.map((doc) => doc.data())),
    (error) => observer.error(error),
  )
}

interface ObserveDocOptions {
  /** Trata "permiso denegado" como documento inexistente en vez de error. */
  permissionDeniedAsNull?: boolean
}

/** DRY: escucha un documento y entrega el modelo o `null`. */
export function observeDoc<T>(
  ref: DocumentReference<T>,
  observer: Observer<T | null>,
  options: ObserveDocOptions = {},
): Unsubscribe {
  return onSnapshot(
    ref,
    (snapshot) => observer.next(snapshot.exists() ? snapshot.data() : null),
    (error) => {
      if (options.permissionDeniedAsNull && isPermissionDenied(error)) observer.next(null)
      else observer.error(error)
    },
  )
}

export function isPermissionDenied(error: unknown): boolean {
  return error instanceof FirebaseError && error.code === 'permission-denied'
}

/** Divide un array en grupos de `size` (límite de 30 en queries `in`). */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let index = 0; index < items.length; index += size)
    chunks.push(items.slice(index, index + size))
  return chunks
}
