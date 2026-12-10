import { createContext, useContext } from 'react'
import type { ThemeMode } from './tokens'

export interface ThemeModeContextValue {
  mode: ThemeMode
  toggleMode: () => void
}

export const ThemeModeContext = createContext<ThemeModeContextValue | null>(null)

export function useThemeMode(): ThemeModeContextValue {
  const context = useContext(ThemeModeContext)
  if (!context) throw new Error('useThemeMode debe usarse dentro de <ThemeModeProvider>')
  return context
}
