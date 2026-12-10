import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { useMessages } from '@/i18n'

export function LoadingState({ fullPage = false }: { fullPage?: boolean }) {
  const messages = useMessages()
  return (
    <Box
      role="status"
      aria-label={messages.common.loading}
      sx={{
        display: 'grid',
        placeItems: 'center',
        py: 6,
        minHeight: fullPage ? '60vh' : undefined,
      }}
    >
      <CircularProgress />
    </Box>
  )
}
