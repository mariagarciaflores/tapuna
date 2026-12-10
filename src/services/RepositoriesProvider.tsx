import { useMemo, type ReactNode } from 'react'
import { getFirebase } from '@/config/firebase'
import { createFirestoreRepositories } from './repositories'
import type { Repositories } from './repositories/types'
import { RepositoriesContext } from './repositoriesContext'

interface RepositoriesProviderProps {
  children: ReactNode
  /** Permite inyectar implementaciones falsas en tests. */
  repositories?: Repositories
}

export function RepositoriesProvider({ children, repositories }: RepositoriesProviderProps) {
  const value = useMemo(
    () => repositories ?? createFirestoreRepositories(getFirebase().db),
    [repositories],
  )
  return <RepositoriesContext.Provider value={value}>{children}</RepositoriesContext.Provider>
}
