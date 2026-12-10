import { useId } from 'react'
import DownloadIcon from '@mui/icons-material/Download'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { QRCodeCanvas } from 'qrcode.react'
import { participantUrl } from '@/app/routes'
import { CopyField } from '@/components/CopyField'
import type { Session } from '@/domain/models'
import { useMessages } from '@/i18n'

const QR_SIZE = 220

interface ShareSessionDialogProps {
  session: Session | null
  onClose: () => void
}

/** Enlace, código y QR para que la audiencia entre a la sesión. */
export function ShareSessionDialog({ session, onClose }: ShareSessionDialogProps) {
  const messages = useMessages()
  const canvasId = useId()
  const url = session ? participantUrl(session.id) : ''

  const downloadQr = () => {
    const canvas = document.getElementById(canvasId)
    if (!(canvas instanceof HTMLCanvasElement) || !session) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `qr-${session.code}.png`
    link.click()
  }

  return (
    <Dialog open={session !== null} onClose={onClose}>
      <DialogTitle>{messages.share.title}</DialogTitle>
      <DialogContent>
        {session ? (
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Typography sx={{ color: 'text.secondary' }}>{messages.share.instructions}</Typography>
            <Box sx={{ display: 'grid', placeItems: 'center' }}>
              {/* Fondo blanco fijo: un QR necesita alto contraste para escanearse en cualquier tema. */}
              <Box sx={{ p: 2, bgcolor: 'common.white', borderRadius: 1 }}>
                <QRCodeCanvas
                  id={canvasId}
                  value={url}
                  size={QR_SIZE}
                  marginSize={1}
                  level="M"
                  title={messages.share.qrAlt}
                  aria-label={messages.share.qrAlt}
                  role="img"
                />
              </Box>
            </Box>
            <CopyField label={messages.share.link} value={url} />
            <CopyField label={messages.share.code} value={session.code} />
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button startIcon={<DownloadIcon />} onClick={downloadQr}>
          {messages.share.downloadQr}
        </Button>
        <Button onClick={onClose} variant="contained">
          {messages.common.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
