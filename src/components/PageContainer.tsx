import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import { layout } from '@/theme/tokens'

/** Contenedor centrado con el ancho máximo definido en los tokens. */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <Box
      component="main"
      sx={{
        width: '100%',
        maxWidth: layout.contentMaxWidth,
        mx: 'auto',
        px: { xs: 2, sm: 3 },
        py: { xs: 2, sm: 4 },
      }}
    >
      {children}
    </Box>
  )
}
