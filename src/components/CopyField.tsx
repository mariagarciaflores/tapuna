import { useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import { useMessages } from '@/i18n'

/** Campo de solo lectura con botón para copiar al portapapeles. */
export function CopyField({ label, value }: { label: string; value: string }) {
  const messages = useMessages()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Sin permiso de portapapeles: el usuario puede seleccionar y copiar manualmente.
    }
  }

  return (
    <TextField
      label={label}
      value={value}
      size="small"
      slotProps={{
        input: {
          readOnly: true,
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title={copied ? messages.common.copied : messages.common.copy}>
                <IconButton
                  onClick={copy}
                  edge="end"
                  aria-label={`${messages.common.copy} ${label}`}
                >
                  {copied ? <CheckIcon color="success" /> : <ContentCopyIcon />}
                </IconButton>
              </Tooltip>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}
