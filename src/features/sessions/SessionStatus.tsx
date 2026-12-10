import type { ReactNode } from 'react'
import LockIcon from '@mui/icons-material/LockOutlined'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router'
import { paths } from '@/app/routes'
import { EmptyState } from '@/components/EmptyState'
import { PageContainer } from '@/components/PageContainer'
import { useMessages } from '@/i18n'

/** Pantallas de estado reutilizables para páginas de sesión. */
function StatusPage({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  const messages = useMessages()
  return (
    <PageContainer>
      <EmptyState
        icon={icon}
        title={title}
        description={description}
        action={
          <Button component={RouterLink} to={paths.home()} variant="contained">
            {messages.session.goHome}
          </Button>
        }
      />
    </PageContainer>
  )
}

export function SessionNotFound() {
  const messages = useMessages()
  return (
    <StatusPage
      icon={<SearchOffIcon fontSize="large" />}
      title={messages.session.notFound}
      description={messages.session.notFoundHint}
    />
  )
}

export function SessionNoAccess() {
  const messages = useMessages()
  return (
    <StatusPage
      icon={<LockIcon fontSize="large" />}
      title={messages.session.noAccess}
      description={messages.session.noAccessHint}
    />
  )
}
