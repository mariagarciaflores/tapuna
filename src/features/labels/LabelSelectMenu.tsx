import { useState } from 'react'
import LabelIcon from '@mui/icons-material/LabelOutlined'
import Checkbox from '@mui/material/Checkbox'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import { LIMITS } from '@/domain/constants'
import type { Label } from '@/domain/models'
import { useMessages } from '@/i18n'
import { LabelChip } from './LabelChip'

interface LabelSelectMenuProps {
  labels: Label[]
  selectedIds: string[]
  onChange: (labelIds: string[]) => void
}

/** Asigna/quita etiquetas a una pregunta (máx. LIMITS.labelsPerQuestion). */
export function LabelSelectMenu({ labels, selectedIds, onChange }: LabelSelectMenuProps) {
  const messages = useMessages()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const atLimit = selectedIds.length >= LIMITS.labelsPerQuestion

  const toggle = (labelId: string) => {
    const next = selectedIds.includes(labelId)
      ? selectedIds.filter((id) => id !== labelId)
      : [...selectedIds, labelId]
    onChange(next)
  }

  return (
    <>
      <Tooltip title={messages.moderation.assignLabels}>
        <IconButton
          size="small"
          aria-label={messages.moderation.assignLabels}
          onClick={(event) => setAnchor(event.currentTarget)}
          disabled={labels.length === 0}
        >
          <LabelIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {labels.map((label) => {
          const checked = selectedIds.includes(label.id)
          return (
            <MenuItem
              key={label.id}
              onClick={() => toggle(label.id)}
              disabled={!checked && atLimit}
            >
              <ListItemIcon>
                <Checkbox edge="start" checked={checked} tabIndex={-1} disableRipple size="small" />
              </ListItemIcon>
              <ListItemText>
                <LabelChip label={label} />
              </ListItemText>
            </MenuItem>
          )
        })}
        {atLimit ? (
          <MenuItem disabled>{messages.labels.maxReached(LIMITS.labelsPerQuestion)}</MenuItem>
        ) : null}
      </Menu>
    </>
  )
}
