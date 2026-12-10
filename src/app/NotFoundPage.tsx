import SearchOffIcon from '@mui/icons-material/SearchOff'
import Button from '@mui/material/Button'
import { Link as RouterLink } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { PageContainer } from '@/components/PageContainer'
import { useMessages } from '@/i18n'
import { paths } from './routes'

export function NotFoundPage() {
  const messages = useMessages()
  return (
    <PageContainer>
      <EmptyState
        icon={<SearchOffIcon fontSize="large" />}
        title={messages.notFound.title}
        action={
          <Button component={RouterLink} to={paths.home()} variant="contained">
            {messages.session.goHome}
          </Button>
        }
      />
    </PageContainer>
  )
}
