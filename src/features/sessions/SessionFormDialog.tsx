import { useState, type FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import { CharacterCountedTextField } from '@/components/CharacterCountedTextField'
import { LIMITS } from '@/domain/constants'
import type { SessionDraft } from '@/domain/models'
import { isValidSessionTitle } from '@/domain/validation'
import { useMessages } from '@/i18n'

interface SessionFormDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValue?: SessionDraft
  onClose: () => void
  /** Devuelve `true` si se guardó. */
  onSubmit: (draft: SessionDraft) => Promise<boolean>
}

const EMPTY: SessionDraft = { title: '', description: '' }

/** Formulario reutilizado para crear y editar los detalles de una sesión. */
export function SessionFormDialog({
  open,
  mode,
  initialValue = EMPTY,
  onClose,
  onSubmit,
}: SessionFormDialogProps) {
  const messages = useMessages()
  const [draft, setDraft] = useState<SessionDraft>(initialValue)
  const [touched, setTouched] = useState(false)
  const [pending, setPending] = useState(false)
  const titleValid = isValidSessionTitle(draft.title)
  const descriptionValid = draft.description.trim().length <= LIMITS.sessionDescription.max

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!titleValid || !descriptionValid) return
    setPending(true)
    const ok = await onSubmit(draft)
    setPending(false)
    if (ok) {
      setDraft(EMPTY)
      setTouched(false)
      onClose()
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{ transition: { onEnter: () => setDraft(initialValue) } }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>
          {mode === 'create' ? messages.sessionForm.createTitle : messages.sessionForm.editTitle}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <CharacterCountedTextField
              label={messages.sessionForm.titleLabel}
              placeholder={messages.sessionForm.titlePlaceholder}
              value={draft.title}
              onValueChange={(title) => setDraft((current) => ({ ...current, title }))}
              maxLength={LIMITS.sessionTitle.max}
              errorText={
                touched && !titleValid
                  ? messages.sessionForm.titleError(LIMITS.sessionTitle.max)
                  : null
              }
              required
              autoFocus
            />
            <CharacterCountedTextField
              label={messages.sessionForm.descriptionLabel}
              value={draft.description}
              onValueChange={(description) => setDraft((current) => ({ ...current, description }))}
              maxLength={LIMITS.sessionDescription.max}
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{messages.common.cancel}</Button>
          <Button type="submit" variant="contained" disabled={pending}>
            {mode === 'create' ? messages.common.create : messages.common.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
