import { useState } from 'react'
import ScienceIcon from '@mui/icons-material/ScienceOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Fab from '@mui/material/Fab'
import FormControlLabel from '@mui/material/FormControlLabel'
import Popover from '@mui/material/Popover'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { paths } from '@/app/routes'
import { useNotify } from '@/components/notifications/notificationContext'
import { useMessages } from '@/i18n'
import { PLAYGROUND_SESSION_ID, type PlaygroundIdentity } from './seed'

const IDENTITIES: PlaygroundIdentity[] = [
  'owner',
  'coadmin',
  'participantA',
  'participantB',
  'signedOut',
]

interface PlaygroundPanelProps {
  identity: PlaygroundIdentity
  onIdentityChange: (identity: PlaygroundIdentity) => void
  onNavigate: (path: string) => void
  onReset: () => void
}

/** Panel flotante: cambiar de identidad, atajos y reinicio de datos. */
export function PlaygroundPanel({
  identity,
  onIdentityChange,
  onNavigate,
  onReset,
}: PlaygroundPanelProps) {
  const messages = useMessages()
  const notify = useNotify()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const text = messages.playground

  const shortcuts = [
    { label: text.goHome, path: paths.home() },
    { label: text.goParticipant, path: paths.participantSession(PLAYGROUND_SESSION_ID) },
    { label: text.goAdmin, path: paths.adminSession(PLAYGROUND_SESSION_ID) },
    { label: text.goDashboard, path: paths.adminDashboard() },
  ]

  return (
    <>
      <Fab
        variant="extended"
        color="secondary"
        aria-label={text.openPanel}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ position: 'fixed', left: 16, bottom: 16, zIndex: (theme) => theme.zIndex.speedDial }}
      >
        <ScienceIcon sx={{ mr: 1 }} />
        {text.panelTitle}
      </Fab>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Stack spacing={2} sx={{ p: 2, width: 300 }}>
          <Alert severity="info">{text.banner}</Alert>

          <div>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {text.identity}
            </Typography>
            <RadioGroup
              value={identity}
              onChange={(event) => onIdentityChange(event.target.value as PlaygroundIdentity)}
            >
              {IDENTITIES.map((value) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio size="small" />}
                  label={text.identities[value]}
                />
              ))}
            </RadioGroup>
          </div>

          <Divider />
          <div>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {text.shortcuts}
            </Typography>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {shortcuts.map((shortcut) => (
                <Button
                  key={shortcut.path}
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    onNavigate(shortcut.path)
                    setAnchor(null)
                  }}
                >
                  {shortcut.label}
                </Button>
              ))}
            </Stack>
          </div>

          <Divider />
          <Button
            color="warning"
            onClick={() => {
              onReset()
              notify(text.resetDone, 'info')
            }}
          >
            {text.reset}
          </Button>
        </Stack>
      </Popover>
    </>
  )
}
