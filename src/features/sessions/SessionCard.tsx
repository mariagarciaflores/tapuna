import QrCodeIcon from '@mui/icons-material/QrCode2'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { paths } from '@/app/routes'
import type { Session } from '@/domain/models'
import { useMessages } from '@/i18n'

interface SessionCardProps {
  session: Session
  isOwner: boolean
  onShare: (session: Session) => void
}

export function SessionCard({ session, isOwner, onShare }: SessionCardProps) {
  const messages = useMessages()
  return (
    <Card>
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
          <Chip size="small" label={messages.session.codeBadge(session.code)} />
          <Chip
            size="small"
            variant="outlined"
            color={isOwner ? 'primary' : 'default'}
            label={isOwner ? messages.dashboard.owner : messages.dashboard.coadmin}
          />
        </Stack>
        <Typography variant="h6" component="h2">
          {session.title}
        </Typography>
        {session.description ? (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {session.description}
          </Typography>
        ) : null}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button component={RouterLink} to={paths.adminSession(session.id)} variant="contained">
          {messages.dashboard.open}
        </Button>
        <Button startIcon={<QrCodeIcon />} onClick={() => onShare(session)}>
          {messages.dashboard.share}
        </Button>
      </CardActions>
    </Card>
  )
}
