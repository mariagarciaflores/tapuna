import Chip, { type ChipProps } from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'
import type { Label } from '@/domain/models'

type LabelChipProps = Omit<ChipProps, 'label' | 'color'> & { label: Pick<Label, 'name' | 'color'> }

/** Chip con el color de la etiqueta y texto con contraste automático. */
export function LabelChip({ label, sx, ...props }: LabelChipProps) {
  const theme = useTheme()
  return (
    <Chip
      size="small"
      {...props}
      label={label.name}
      sx={[
        { bgcolor: label.color, color: theme.palette.getContrastText(label.color) },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
