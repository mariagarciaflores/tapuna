import type { ReactNode } from 'react'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Session } from '@/domain/models'
import { useMessages } from '@/i18n'

/** Encabezado común de la sesión (participante y admin). */
export function SessionHeader({ session, actions }: { session: Session; actions?: ReactNode }) {
  const messages = useMessages()
  return (
    <Stack spacing={1} sx={{ mb: 3 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
        <Chip size="small" label={messages.session.codeBadge(session.code)} />
        {actions ? (
          <Stack direction="row" spacing={1} sx={{ ml: 'auto', flexWrap: 'wrap', rowGap: 1 }}>
            {actions}
          </Stack>
        ) : null}
      </Stack>
      <Typography variant="h4" component="h1" sx={{ overflowWrap: 'anywhere' }}>
        {session.title}
      </Typography>
      {session.description ? (
        <Typography sx={{ color: 'text.secondary', whiteSpace: 'pre-wrap' }}>
          {session.description}
        </Typography>
      ) : null}
    </Stack>
  )
}
