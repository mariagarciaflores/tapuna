import { useState } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import { SettingRow } from '@/components/SettingRow'
import type { Session, SessionAdmins, SessionDraft, SessionSettings } from '@/domain/models'
import { TOGGLE_SETTINGS, type ToggleSettingKey } from '@/domain/settings'
import { SessionFormDialog } from '@/features/sessions/SessionFormDialog'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'
import { CharacterLimitField } from './CharacterLimitField'
import { CoAdminsPanel } from './CoAdminsPanel'

interface SessionSettingsDrawerProps {
  open: boolean
  session: Session
  admins: SessionAdmins | null
  isOwner: boolean
  onClose: () => void
}

const DRAWER_WIDTH = 420

/**
 * Panel de ajustes (equivalente al "Q&A settings" de Slido),
 * con todas las opciones habilitadas sin coste.
 */
export function SessionSettingsDrawer({
  open,
  session,
  admins,
  isOwner,
  onClose,
}: SessionSettingsDrawerProps) {
  const messages = useMessages()
  const { sessions } = useRepositories()
  const { run } = useAsyncAction()
  const [editingDetails, setEditingDetails] = useState(false)

  const updateSettings = (changes: Partial<SessionSettings>) =>
    run(() => sessions.updateSettings(session.id, { ...session.settings, ...changes }))

  const saveDetails = (draft: SessionDraft) => run(() => sessions.updateDetails(session.id, draft))

  const renderToggle = (key: ToggleSettingKey) => {
    const id = `setting-${key}`
    return (
      <SettingRow
        key={key}
        controlId={id}
        title={messages.settings[key].title}
        description={messages.settings[key].description}
        control={
          <Switch
            id={id}
            checked={session.settings[key]}
            onChange={(event) => updateSettings({ [key]: event.target.checked })}
          />
        }
      />
    )
  }

  // Mismo orden que Slido: moderación, respuestas, límite, etiquetas, downvotes.
  const [moderation, replies, ...rest] = TOGGLE_SETTINGS

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: DRAWER_WIDTH } } } }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2 }}
      >
        <Typography variant="h6" component="h2">
          {messages.settings.title}
        </Typography>
        <Button onClick={onClose} endIcon={<CloseIcon />} color="inherit">
          {messages.common.close}
        </Button>
      </Stack>
      <Divider />

      <Box sx={{ px: 3, py: 2, overflowY: 'auto' }}>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          {messages.settings.details}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'flex-start', justifyContent: 'space-between', py: 1 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600 }}>{session.title}</Typography>
            {session.description ? (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {session.description}
              </Typography>
            ) : null}
          </Box>
          <Button size="small" startIcon={<EditIcon />} onClick={() => setEditingDetails(true)}>
            {messages.common.edit}
          </Button>
        </Stack>

        <Divider sx={{ my: 2 }} />
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          {messages.settings.features}
        </Typography>
        {renderToggle(moderation)}
        {renderToggle(replies)}
        <SettingRow
          controlId="setting-characterLimit"
          title={messages.settings.characterLimit.title}
          description={messages.settings.characterLimit.description}
          control={
            <CharacterLimitField
              id="setting-characterLimit"
              value={session.settings.characterLimit}
              onCommit={(characterLimit) => updateSettings({ characterLimit })}
            />
          }
        />
        {rest.map(renderToggle)}

        {admins ? (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>
              {messages.coadmins.title}
            </Typography>
            <CoAdminsPanel admins={admins} isOwner={isOwner} />
          </>
        ) : null}
      </Box>

      <SessionFormDialog
        open={editingDetails}
        mode="edit"
        initialValue={{ title: session.title, description: session.description }}
        onClose={() => setEditingDetails(false)}
        onSubmit={saveDetails}
      />
    </Drawer>
  )
}
