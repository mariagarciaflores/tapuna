import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import EventIcon from '@mui/icons-material/EventNote'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router'
import { paths } from '@/app/routes'
import { EmptyState } from '@/components/EmptyState'
import { LoadingState } from '@/components/LoadingState'
import { PageContainer } from '@/components/PageContainer'
import type { Session, SessionDraft } from '@/domain/models'
import { useAuth } from '@/features/auth/authContext'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'
import { useAdminSessions } from './hooks'
import { SessionCard } from './SessionCard'
import { SessionFormDialog } from './SessionFormDialog'
import { ShareSessionDialog } from './ShareSessionDialog'

export function AdminDashboardPage() {
  const messages = useMessages()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { sessions: sessionRepository } = useRepositories()
  const { run } = useAsyncAction()
  const { data: sessions, loading, error } = useAdminSessions(user?.email ?? null)
  const [creating, setCreating] = useState(false)
  const [sharing, setSharing] = useState<Session | null>(null)

  const createSession = async (draft: SessionDraft) => {
    if (!user?.email) return false
    const owner = { uid: user.uid, email: user.email }
    const created: { id: string | null } = { id: null }
    const ok = await run(
      async () => {
        created.id = await sessionRepository.create(draft, owner)
      },
      { error: messages.sessionForm.createError },
    )
    if (ok && created.id) navigate(paths.adminSession(created.id))
    return ok
  }

  const createButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
      {messages.dashboard.createSession}
    </Button>
  )

  return (
    <PageContainer>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h4" component="h1">
          {messages.dashboard.title}
        </Typography>
        {sessions.length > 0 ? createButton : null}
      </Stack>

      {error ? <Alert severity="error">{messages.common.genericError}</Alert> : null}
      {loading ? <LoadingState /> : null}
      {!loading && !error && sessions.length === 0 ? (
        <EmptyState
          icon={<EventIcon fontSize="large" />}
          title={messages.dashboard.empty}
          description={messages.dashboard.emptyHint}
          action={createButton}
        />
      ) : null}

      <Stack spacing={2}>
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            isOwner={session.ownerId === user?.uid}
            onShare={setSharing}
          />
        ))}
      </Stack>

      <SessionFormDialog
        open={creating}
        mode="create"
        onClose={() => setCreating(false)}
        onSubmit={createSession}
      />
      <ShareSessionDialog session={sharing} onClose={() => setSharing(null)} />
    </PageContainer>
  )
}
