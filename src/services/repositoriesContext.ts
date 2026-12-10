import { createContext, useContext } from 'react'
import type { Repositories } from './repositories/types'

export const RepositoriesContext = createContext<Repositories | null>(null)

export function useRepositories(): Repositories {
  const context = useContext(RepositoriesContext)
  if (!context) throw new Error('useRepositories debe usarse dentro de <RepositoriesProvider>')
  return context
}
