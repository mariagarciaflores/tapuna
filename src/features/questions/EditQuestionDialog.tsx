import { useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import { CharacterCountedTextField } from '@/components/CharacterCountedTextField'
import type { Question } from '@/domain/models'
import { validateMessageText } from '@/domain/validation'
import { useMessages } from '@/i18n'

interface EditQuestionDialogProps {
  question: Question | null
  characterLimit: number
  moderation: boolean
  onClose: () => void
  onSave: (question: Question, text: string) => Promise<boolean>
}

export function EditQuestionDialog({
  question,
  characterLimit,
  moderation,
  onClose,
  onSave,
}: EditQuestionDialogProps) {
  const messages = useMessages()
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const isValid = validateMessageText(text, characterLimit) === null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!question || !isValid) return
    setPending(true)
    const ok = await onSave(question, text)
    setPending(false)
    if (ok) onClose()
  }

  return (
    <Dialog
      open={question !== null}
      onClose={onClose}
      slotProps={{ transition: { onEnter: () => setText(question?.text ?? '') } }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{messages.questions.editTitle}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {moderation && question?.status === 'approved' ? (
              <Alert severity="info">{messages.questions.editModerationNotice}</Alert>
            ) : null}
            <CharacterCountedTextField
              value={text}
              onValueChange={setText}
              maxLength={characterLimit}
              multiline
              minRows={3}
              autoFocus
              slotProps={{ htmlInput: { 'aria-label': messages.questions.editTitle } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{messages.common.cancel}</Button>
          <Button type="submit" variant="contained" disabled={!isValid || pending}>
            {messages.common.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
