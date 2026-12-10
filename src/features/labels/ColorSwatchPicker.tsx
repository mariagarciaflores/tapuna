import CheckIcon from '@mui/icons-material/Check'
import ButtonBase from '@mui/material/ButtonBase'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import { useMessages } from '@/i18n'
import { labelColors } from '@/theme/tokens'

interface ColorSwatchPickerProps {
  value: string
  onChange: (color: string) => void
}

/** Selector de color limitado a la paleta de etiquetas del tema. */
export function ColorSwatchPicker({ value, onChange }: ColorSwatchPickerProps) {
  const theme = useTheme()
  const messages = useMessages()
  return (
    <Stack
      direction="row"
      spacing={1}
      role="radiogroup"
      aria-label={messages.labels.colorLabel}
      sx={{ flexWrap: 'wrap', rowGap: 1 }}
    >
      {labelColors.map((color) => {
        const selected = color.toLowerCase() === value.toLowerCase()
        return (
          <ButtonBase
            key={color}
            role="radio"
            aria-checked={selected}
            aria-label={messages.labels.selectColor(color)}
            onClick={() => onChange(color)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              bgcolor: color,
              color: theme.palette.getContrastText(color),
              outline: selected ? `2px solid ${theme.palette.text.primary}` : 'none',
              outlineOffset: 2,
            }}
          >
            {selected ? <CheckIcon fontSize="small" /> : null}
          </ButtonBase>
        )
      })}
    </Stack>
  )
}
