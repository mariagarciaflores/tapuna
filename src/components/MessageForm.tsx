import { useState, type FormEvent, type ReactNode } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import { validateMessageText } from '@/domain/validation'
import { CharacterCountedTextField } from './CharacterCountedTextField'

interface MessageFormProps {
  characterLimit: number
  placeholder: string
  submitLabel: string
  /** Devuelve `true` si se envió bien (para limpiar el campo). */
  onSubmit: (text: string) => Promise<boolean>
  /** Campos extra (p. ej. nombre del participante). */
  extraFields?: ReactNode
  size?: 'small' | 'medium'
  minRows?: number
  autoFocus?: boolean
}

/** Formulario reutilizable para preguntas y respuestas: texto + contador + enviar. */
export function MessageForm({
  characterLimit,
  placeholder,
  submitLabel,
  onSubmit,
  extraFields,
  size = 'medium',
  minRows = 2,
  autoFocus = false,
}: MessageFormProps) {
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isValid = validateMessageText(text, characterLimit) === null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    const ok = await onSubmit(text)
    setSubmitting(false)
    if (ok) setText('')
  }

  return (
    <Stack component="form" spacing={1.5} onSubmit={handleSubmit} noValidate>
      <CharacterCountedTextField
        value={text}
        onValueChange={setText}
        maxLength={characterLimit}
        placeholder={placeholder}
        slotProps={{ htmlInput: { 'aria-label': placeholder } }}
        multiline
        minRows={minRows}
        size={size}
        autoFocus={autoFocus}
      />
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { sm: 'center' } }}
      >
        {extraFields}
        <Button
          type="submit"
          variant="contained"
          disabled={!isValid || submitting}
          size={size}
          sx={{ flexShrink: 0, ml: { sm: 'auto' } }}
        >
          {submitLabel}
        </Button>
      </Stack>
    </Stack>
  )
}
