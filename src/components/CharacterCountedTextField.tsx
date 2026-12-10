import TextField, { type TextFieldProps } from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMessages } from '@/i18n'

type CharacterCountedTextFieldProps = Omit<TextFieldProps, 'value' | 'onChange' | 'error'> & {
  value: string
  onValueChange: (value: string) => void
  maxLength: number
  /** Error adicional, distinto del de longitud. */
  errorText?: string | null
}

/** TextField con contador "n/máx" que se pone en rojo al pasarse del límite. */
export function CharacterCountedTextField({
  value,
  onValueChange,
  maxLength,
  errorText,
  helperText,
  ...props
}: CharacterCountedTextFieldProps) {
  const messages = useMessages()
  const length = value.trim().length
  const tooLong = length > maxLength

  return (
    <TextField
      {...props}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      error={tooLong || Boolean(errorText)}
      helperText={errorText ?? (tooLong ? messages.composer.tooLong(maxLength) : helperText)}
      slotProps={{
        ...props.slotProps,
        input: {
          endAdornment: (
            <Typography
              variant="caption"
              aria-live="polite"
              sx={{
                alignSelf: 'flex-end',
                whiteSpace: 'nowrap',
                ml: 1,
                color: tooLong ? 'error.main' : 'text.secondary',
              }}
            >
              {messages.common.characterCount(length, maxLength)}
            </Typography>
          ),
        },
      }}
    />
  )
}
