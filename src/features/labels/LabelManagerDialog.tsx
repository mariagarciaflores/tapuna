import { useState, type FormEvent } from 'react'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { LIMITS } from '@/domain/constants'
import type { Label, LabelDraft } from '@/domain/models'
import { isValidLabelName } from '@/domain/validation'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useMessages } from '@/i18n'
import { useRepositories } from '@/services/repositoriesContext'
import { defaultLabelColor } from '@/theme/tokens'
import { ColorSwatchPicker } from './ColorSwatchPicker'
import { LabelChip } from './LabelChip'

interface LabelManagerDialogProps {
  open: boolean
  sessionId: string
  labels: Label[]
  enabled: boolean
  onClose: () => void
}

const EMPTY_DRAFT: LabelDraft = { name: '', color: defaultLabelColor }

/** Crear, editar y eliminar las etiquetas de una sesión (solo admins). */
export function LabelManagerDialog({
  open,
  sessionId,
  labels,
  enabled,
  onClose,
}: LabelManagerDialogProps) {
  const messages = useMessages()
  const { labels: repository } = useRepositories()
  const { run, pending } = useAsyncAction()
  const [draft, setDraft] = useState<LabelDraft>(EMPTY_DRAFT)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Label | null>(null)
  const [touched, setTouched] = useState(false)
  const nameValid = isValidLabelName(draft.name)

  const reset = () => {
    setDraft(EMPTY_DRAFT)
    setEditingId(null)
    setTouched(false)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!nameValid) return
    const ok = await run(() =>
      editingId
        ? repository.update(sessionId, editingId, draft)
        : repository.create(sessionId, draft),
    )
    if (ok) reset()
  }

  const startEditing = (label: Label) => {
    setEditingId(label.id)
    setDraft({ name: label.name, color: label.color })
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    const ok = await run(() => repository.remove(sessionId, toDelete.id))
    if (ok) {
      if (editingId === toDelete.id) reset()
      setToDelete(null)
    }
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{messages.labels.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {!enabled ? <Alert severity="info">{messages.labels.disabledHint}</Alert> : null}

          {labels.length === 0 ? (
            <Typography sx={{ color: 'text.secondary' }}>{messages.labels.empty}</Typography>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {labels.map((label) => (
                <Stack
                  key={label.id}
                  direction="row"
                  sx={{ alignItems: 'center', justifyContent: 'space-between', py: 1 }}
                >
                  <LabelChip label={label} />
                  <Stack direction="row">
                    <IconButton
                      aria-label={`${messages.common.edit} ${label.name}`}
                      onClick={() => startEditing(label)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label={`${messages.common.delete} ${label.name}`}
                      onClick={() => setToDelete(label)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          )}

          <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
            <Typography variant="subtitle2">
              {editingId ? messages.common.edit : messages.labels.add}
            </Typography>
            <TextField
              size="small"
              label={messages.labels.nameLabel}
              value={draft.name}
              onChange={(event) =>
                setDraft((current) => ({ ...current, name: event.target.value }))
              }
              error={touched && !nameValid}
              helperText={
                touched && !nameValid ? messages.labels.nameError(LIMITS.labelName.max) : undefined
              }
              slotProps={{ htmlInput: { maxLength: LIMITS.labelName.max } }}
            />
            <ColorSwatchPicker
              value={draft.color}
              onChange={(color) => setDraft((current) => ({ ...current, color }))}
            />
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              {draft.name.trim() ? <LabelChip label={draft} /> : null}
              <Stack direction="row" spacing={1} sx={{ ml: 'auto' }}>
                {editingId ? <Button onClick={reset}>{messages.common.cancel}</Button> : null}
                <Button type="submit" variant="contained" disabled={pending}>
                  {editingId ? messages.common.save : messages.labels.add}
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{messages.common.close}</Button>
      </DialogActions>

      <ConfirmDialog
        open={toDelete !== null}
        title={messages.labels.deleteTitle}
        description={toDelete ? messages.labels.deleteBody(toDelete.name) : undefined}
        destructive
        pending={pending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </Dialog>
  )
}
