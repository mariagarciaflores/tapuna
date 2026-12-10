import { Component, type ErrorInfo, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import { useMessages } from '@/i18n'
import { layout } from '@/theme/tokens'

function ErrorFallback({ error }: { error: Error }) {
  const messages = useMessages()
  return (
    <Box sx={{ p: 3, maxWidth: layout.contentMaxWidth, mx: 'auto' }}>
      <Alert severity="error">
        <AlertTitle>{messages.common.genericError}</AlertTitle>
        {import.meta.env.DEV ? error.message : null}
      </Alert>
    </Box>
  )
}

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
    return this.state.error ? <ErrorFallback error={this.state.error} /> : this.props.children
  }
}
