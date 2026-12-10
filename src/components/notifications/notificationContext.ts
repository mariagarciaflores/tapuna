import { createContext, useContext } from 'react'

export type NotificationSeverity = 'success' | 'info' | 'warning' | 'error'

export interface NotificationContextValue {
  notify: (message: string, severity?: NotificationSeverity) => void
}

export const NotificationContext = createContext<NotificationContextValue | null>(null)

export function useNotify(): NotificationContextValue['notify'] {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotify debe usarse dentro de <NotificationProvider>')
  return context.notify
}
