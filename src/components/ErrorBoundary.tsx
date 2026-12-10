import { Component, type ErrorInfo, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import { messages } from '@/i18n'

interface ErrorBoundaryState {
  error: Error | null
}

/** Último recurso ante errores de render (p. ej. falta configuración de Firebase). */
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack)
  }

  override render() {
    if (!this.state.error) return this.props.children
    return (
      <Box sx={{ p: 3, maxWidth: 640, mx: 'auto' }}>
        <Alert severity="error">
          <AlertTitle>{messages.common.genericError}</AlertTitle>
          {import.meta.env.DEV ? this.state.error.message : null}
        </Alert>
      </Box>
    )
  }
}
