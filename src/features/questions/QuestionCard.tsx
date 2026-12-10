import type { ReactNode } from 'react'
import StarIcon from '@mui/icons-material/Star'
import Avatar from '@mui/material/Avatar'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Label, Question } from '@/domain/models'
import { formatRelativeTime } from '@/domain/time'
import { LabelChip } from '@/features/labels/LabelChip'
import { useNow } from '@/hooks/useNow'
import { useLocale, useMessages } from '@/i18n'

interface QuestionCardProps {
  question: Question
  /** Etiquetas ya resueltas; vacío si las etiquetas están desactivadas. */
  labels?: Label[]
  isOwn?: boolean
  /** Muestra la insignia de favorita (solo tiene sentido para admins). */
  showFavorite?: boolean
  /** Slot: votos. */
  votes?: ReactNode
  /** Slot: acciones a la derecha del encabezado (menú, botones de moderación). */
  actions?: ReactNode
  /** Slot: contenido bajo la pregunta (respuestas). */
  footer?: ReactNode
}

/** Tarjeta de pregunta reutilizada por la vista del participante y la del admin. */
export function QuestionCard({
  question,
  labels = [],
  isOwn = false,
  showFavorite = false,
  votes,
  actions,
  footer,
}: QuestionCardProps) {
  const messages = useMessages()
  const { intlLocale } = useLocale()
  const now = useNow()
  const author = question.authorName ?? messages.common.anonymous

  return (
    <Card component="article" aria-label={question.text}>
      <CardContent sx={{ pb: footer ? 1 : undefined }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: 'primary.main' }} aria-hidden>
            {author.charAt(0).toUpperCase()}
          </Avatar>
          <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}
            >
              <Typography variant="subtitle2" component="span">
                {author}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {formatRelativeTime(question.createdAt, now, intlLocale)}
                {question.isEdited ? ` · ${messages.common.edited}` : ''}
              </Typography>
              {isOwn ? (
                <Chip size="small" variant="outlined" label={messages.questions.yourQuestion} />
              ) : null}
              {question.status === 'pending' ? (
                <Chip size="small" color="warning" label={messages.questions.pendingBadge} />
              ) : null}
              {question.status === 'banned' ? (
                <Chip size="small" color="error" label={messages.questions.bannedBadge} />
              ) : null}
              {showFavorite && question.isFavorite ? (
                <Chip
                  size="small"
                  color="secondary"
                  icon={<StarIcon />}
                  label={messages.questions.favoriteBadge}
                />
              ) : null}
              {actions ? (
                <Stack direction="row" sx={{ ml: 'auto', alignItems: 'center' }}>
                  {actions}
                </Stack>
              ) : null}
            </Stack>

            {/* Texto plano: React escapa el contenido, nunca se interpreta como HTML. */}
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {question.text}
            </Typography>

            {labels.length > 0 ? (
              <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
                {labels.map((label) => (
                  <LabelChip key={label.id} label={label} />
                ))}
              </Stack>
            ) : null}

            {votes}
          </Stack>
        </Stack>
        {footer}
      </CardContent>
    </Card>
  )
}
