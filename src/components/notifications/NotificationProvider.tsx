import { useCallback, useMemo, useState, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import { NotificationContext, type NotificationSeverity } from './notificationContext'

interface Notification {
  id: number
  message: string
  severity: NotificationSeverity
}

/** Un único Snackbar para toda la app (feedback de acciones). */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Notification | null>(null)

  const notify = useCallback((message: string, severity: NotificationSeverity = 'success') => {
    setCurrent({ id: Date.now(), message, severity })
  }, [])

  const value = useMemo(() => ({ notify }), [notify])
  const close = () => setCurrent(null)

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar
        key={current?.id}
        open={current !== null}
        autoHideDuration={4000}
        onClose={(_, reason) => reason !== 'clickaway' && close()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {current ? (
          <Alert
            onClose={close}
            severity={current.severity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {current.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotificationContext.Provider>
  )
}
