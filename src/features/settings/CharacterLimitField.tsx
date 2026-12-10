import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { LIMITS } from '@/domain/constants'
import { isValidCharacterLimit } from '@/domain/settings'
import { useMessages } from '@/i18n'

interface CharacterLimitFieldProps {
  id: string
  value: number
  onCommit: (value: number) => void
}

/** Campo numérico que guarda al perder el foco o pulsar Enter (no en cada tecla). */
export function CharacterLimitField({ id, value, onCommit }: CharacterLimitFieldProps) {
  const messages = useMessages()
  const [draft, setDraft] = useState(String(value))
  const [lastValue, setLastValue] = useState(value)

  // Sincroniza si el valor cambia desde otro cliente.
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(String(value))
  }

  const parsed = Number(draft)
  const valid = isValidCharacterLimit(parsed)

  const commit = () => {
    if (valid && parsed !== value) onCommit(parsed)
    if (!valid) setDraft(String(value))
  }

  return (
    <TextField
      id={id}
      type="number"
      size="small"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
      }}
      error={!valid}
      helperText={
        !valid
          ? messages.settings.characterLimit.error(
              LIMITS.characterLimit.min,
              LIMITS.characterLimit.max,
            )
          : undefined
      }
      slotProps={{
        htmlInput: { min: LIMITS.characterLimit.min, max: LIMITS.characterLimit.max, step: 1 },
      }}
      sx={{ width: 110, flexShrink: 0 }}
    />
  )
}
