import { useCallback, useMemo, useState, type ReactNode } from 'react'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { STORAGE_KEYS } from '@/domain/constants'
import { readStorage, writeStorage } from '@/hooks/storage'
import { createAppTheme } from './createAppTheme'
import { ThemeModeContext } from './themeModeContext'
import type { ThemeMode } from './tokens'

const isThemeMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark'

interface ThemeModeProviderProps {
  children: ReactNode
  /** Fuerza un modo (p. ej. desde la barra de Storybook) e ignora la preferencia guardada. */
  forcedMode?: ThemeMode
}

export function ThemeModeProvider({ children, forcedMode }: ThemeModeProviderProps) {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const [storedMode, setStoredMode] = useState<ThemeMode | null>(() => {
    const value = readStorage(STORAGE_KEYS.themeMode)
    return isThemeMode(value) ? value : null
  })
  const mode: ThemeMode = forcedMode ?? storedMode ?? (prefersDark ? 'dark' : 'light')

  const toggleMode = useCallback(() => {
    const next: ThemeMode = mode === 'light' ? 'dark' : 'light'
    setStoredMode(next)
    writeStorage(STORAGE_KEYS.themeMode, next)
  }, [mode])

  const theme = useMemo(() => createAppTheme(mode), [mode])
  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
