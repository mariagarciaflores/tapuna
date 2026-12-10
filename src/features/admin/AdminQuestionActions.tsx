import BlockIcon from '@mui/icons-material/Block'
import CheckIcon from '@mui/icons-material/Check'
import RestoreIcon from '@mui/icons-material/Restore'
import StarIcon from '@mui/icons-material/Star'
import StarOutlineIcon from '@mui/icons-material/StarBorder'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import type { ReactNode } from 'react'
import type { Label, Question } from '@/domain/models'
import { LabelSelectMenu } from '@/features/labels/LabelSelectMenu'
import { useMessages } from '@/i18n'

interface AdminQuestionActionsProps {
  question: Question
  labels: Label[]
  labelsEnabled: boolean
  onApprove: () => void
  onBan: () => void
  onRestore: () => void
  onToggleFavorite: () => void
  onLabelsChange: (labelIds: string[]) => void
}

function ActionButton({
  title,
  onClick,
  children,
  color,
}: {
  title: string
  onClick: () => void
  children: ReactNode
  color?: 'success' | 'error' | 'secondary'
}) {
  return (
    <Tooltip title={title}>
      <IconButton size="small" aria-label={title} onClick={onClick} color={color}>
        {children}
      </IconButton>
    </Tooltip>
  )
}

/** Acciones de moderación según el estado de la pregunta. */
export function AdminQuestionActions({
  question,
  labels,
  labelsEnabled,
  onApprove,
  onBan,
  onRestore,
  onToggleFavorite,
  onLabelsChange,
}: AdminQuestionActionsProps) {
  const messages = useMessages()

  if (question.status === 'banned') {
    return (
      <ActionButton title={messages.moderation.restore} onClick={onRestore}>
        <RestoreIcon fontSize="small" />
      </ActionButton>
    )
  }

  return (
    <>
      {question.status === 'pending' ? (
        <ActionButton title={messages.moderation.approve} onClick={onApprove} color="success">
          <CheckIcon fontSize="small" />
        </ActionButton>
      ) : null}
      <ActionButton
        title={question.isFavorite ? messages.moderation.unfavorite : messages.moderation.favorite}
        onClick={onToggleFavorite}
        color={question.isFavorite ? 'secondary' : undefined}
      >
        {question.isFavorite ? <StarIcon fontSize="small" /> : <StarOutlineIcon fontSize="small" />}
      </ActionButton>
      {labelsEnabled ? (
        <LabelSelectMenu
          labels={labels}
          selectedIds={question.labelIds}
          onChange={onLabelsChange}
        />
      ) : null}
      <ActionButton title={messages.moderation.ban} onClick={onBan} color="error">
        <BlockIcon fontSize="small" />
      </ActionButton>
    </>
  )
}
