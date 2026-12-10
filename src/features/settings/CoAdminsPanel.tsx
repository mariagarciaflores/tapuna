import { useState, type FormEvent } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { LIMITS } from '@/domain/constants'
import type { SessionAdmins } from '@/domain/models'
import { isValidEmail, normalizeEmail } from '@/domain/validation'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'

interface CoAdminsPanelProps {
  admins: SessionAdmins
  isOwner: boolean
}

export function CoAdminsPanel({ admins, isOwner }: CoAdminsPanelProps) {
  const messages = useMessages()
  const { sessionAdmins } = useRepositories()
  const { run, pending } = useAsyncAction()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  const save = (emails: string[]) =>
    run(() => sessionAdmins.setAdminEmails(admins.sessionId, emails))

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const normalized = normalizeEmail(email)
    if (!isValidEmail(normalized)) return setError(messages.coadmins.invalidEmail)
    if (admins.adminEmails.includes(normalized)) return setError(messages.coadmins.duplicate)
    if (admins.adminEmails.length >= LIMITS.adminsPerSession) {
      return setError(messages.coadmins.maxReached(LIMITS.adminsPerSession))
    }
    setError(null)
    if (await save([...admins.adminEmails, normalized])) setEmail('')
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {messages.coadmins.description}
      </Typography>
      <List dense disablePadding>
        {admins.adminEmails.map((adminEmail) => {
          const isOwnerEmail = adminEmail === admins.ownerEmail
          return (
            <ListItem
              key={adminEmail}
              disableGutters
              secondaryAction={
                isOwner && !isOwnerEmail ? (
                  <IconButton
                    edge="end"
                    size="small"
                    aria-label={messages.coadmins.remove(adminEmail)}
                    disabled={pending}
                    onClick={() => save(admins.adminEmails.filter((item) => item !== adminEmail))}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                ) : undefined
              }
            >
              <ListItemText
                primary={adminEmail}
                slotProps={{ primary: { sx: { overflowWrap: 'anywhere' } } }}
              />
              {isOwnerEmail ? (
                <Chip size="small" label={messages.coadmins.owner} sx={{ mr: 1 }} />
              ) : null}
            </ListItem>
          )
        })}
      </List>

      {isOwner ? (
        <Stack
          component="form"
          direction="row"
          spacing={1}
          onSubmit={handleAdd}
          noValidate
          sx={{ alignItems: 'flex-start' }}
        >
          <TextField
            size="small"
            type="email"
            label={messages.coadmins.emailLabel}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error !== null}
            helperText={error}
          />
          <Button type="submit" variant="outlined" disabled={pending || email.trim() === ''}>
            {messages.coadmins.add}
          </Button>
        </Stack>
      ) : (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {messages.coadmins.onlyOwner}
        </Typography>
      )}
    </Stack>
  )
}
