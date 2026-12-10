import { useState, type FormEvent } from 'react'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useNavigate } from 'react-router'
import { paths } from '@/app/routes'
import { PageContainer } from '@/components/PageContainer'
import { JOIN_CODE } from '@/domain/constants'
import { isValidJoinCode, normalizeJoinCode } from '@/domain/joinCode'
import { useAuth } from '@/features/auth/authContext'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'

/** Portada: el participante entra escribiendo el código de la sesión. */
export function HomePage() {
  const messages = useMessages()
  const navigate = useNavigate()
  const { ensureParticipant } = useAuth()
  const { sessions } = useRepositories()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const normalized = normalizeJoinCode(code)
    if (!isValidJoinCode(normalized)) {
      setError(messages.home.invalidCode)
      return
    }
    setError(null)
    setPending(true)
    try {
      await ensureParticipant()
      const sessionId = await sessions.findIdByCode(normalized)
      if (sessionId) navigate(paths.participantSession(sessionId))
      else setError(messages.home.codeNotFound)
    } catch {
      setError(messages.auth.participantSignInError)
    } finally {
      setPending(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={4} sx={{ alignItems: 'center', textAlign: 'center', mt: { xs: 2, sm: 8 } }}>
        <Stack spacing={1}>
          <Typography variant="h3" component="h1">
            {messages.app.name}
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>{messages.app.tagline}</Typography>
        </Stack>

        <Card sx={{ width: '100%', maxWidth: 420 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
              <Typography variant="h6" component="h2">
                {messages.home.joinTitle}
              </Typography>
              <TextField
                label={messages.home.joinCodeLabel}
                placeholder={messages.home.joinCodePlaceholder}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                error={error !== null}
                helperText={error}
                autoComplete="off"
                slotProps={{
                  htmlInput: {
                    maxLength: JOIN_CODE.length + 2,
                    style: {
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      letterSpacing: '0.3em',
                    },
                  },
                }}
              />
              <Button type="submit" variant="contained" size="large" disabled={pending}>
                {messages.home.joinButton}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Link component={RouterLink} to={paths.adminDashboard()}>
          {messages.home.organizerCta}
        </Link>
      </Stack>
    </PageContainer>
  )
}
