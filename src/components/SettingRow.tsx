import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface SettingRowProps {
  title: string
  description: string
  /** Id del control para asociar el título como etiqueta accesible. */
  controlId?: string
  control: ReactNode
}

/** Fila de ajuste: título + descripción a la izquierda, control a la derecha. */
export function SettingRow({ title, description, controlId, control }: SettingRowProps) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{ alignItems: 'flex-start', justifyContent: 'space-between', py: 1.5 }}
    >
      <Stack spacing={0.5}>
        <Typography
          component="label"
          htmlFor={controlId}
          variant="subtitle1"
          sx={{ fontWeight: 600 }}
        >
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Stack>
      {control}
    </Stack>
  )
}
