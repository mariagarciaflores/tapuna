import { useState } from 'react'
import ChatIcon from '@mui/icons-material/ChatBubbleOutlineOutlined'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { MessageForm } from '@/components/MessageForm'
import type { Reply } from '@/domain/models'
import { formatRelativeTime } from '@/domain/time'
import { useNow } from '@/hooks/useNow'
import { useLocale, useMessages } from '@/i18n'

interface RepliesSectionProps {
  replies: Reply[]
  /** Se puede responder (ajuste activo y pregunta publicada). */
  canReply: boolean
  characterLimit: number
  currentUid: string | null
  canModerate: boolean
  onReply: (text: string) => Promise<boolean>
  onDelete: (replyId: string) => Promise<boolean>
}

/** Respuestas colapsables de una pregunta (cerradas por defecto). */
export function RepliesSection({
  replies,
  canReply,
  characterLimit,
  currentUid,
  canModerate,
  onReply,
  onDelete,
}: RepliesSectionProps) {
  const messages = useMessages()
  const { intlLocale } = useLocale()
  const now = useNow()
  const [open, setOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Reply | null>(null)

  if (!canReply && replies.length === 0) return null

  const confirmDelete = async () => {
    if (!toDelete) return
    const ok = await onDelete(toDelete.id)
    if (ok) setToDelete(null)
  }

  return (
    <Box sx={{ mt: 1 }}>
      <Button
        size="small"
        startIcon={open ? <ExpandLessIcon /> : <ChatIcon />}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        {open ? messages.replies.hide : messages.replies.show(replies.length)}
      </Button>

      <Collapse in={open} unmountOnExit>
        <Stack spacing={1.5} sx={{ mt: 1, pl: { xs: 1, sm: 5.5 } }}>
          {replies.length > 0 ? (
            <Stack divider={<Divider flexItem />} spacing={1}>
              {replies.map((reply) => {
                const canDelete = canModerate || reply.authorId === currentUid
                return (
                  <Stack
                    key={reply.id}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'flex-start' }}
                  >
                    <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Typography variant="subtitle2" component="span">
                          {reply.authorName ?? messages.common.anonymous}
                        </Typography>
                        {reply.isAdmin ? (
                          <Chip size="small" color="primary" label={messages.common.admin} />
                        ) : null}
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {formatRelativeTime(reply.createdAt, now, intlLocale)}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                      >
                        {reply.text}
                      </Typography>
                    </Stack>
                    {canDelete ? (
                      <IconButton
                        size="small"
                        aria-label={messages.replies.deleteTitle}
                        onClick={() => setToDelete(reply)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    ) : null}
                  </Stack>
                )
              })}
            </Stack>
          ) : null}

          {canReply ? (
            <MessageForm
              characterLimit={characterLimit}
              placeholder={messages.replies.placeholder}
              submitLabel={messages.replies.submit}
              onSubmit={onReply}
              size="small"
              minRows={1}
            />
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {messages.replies.disabled}
            </Typography>
          )}
        </Stack>
      </Collapse>

      <ConfirmDialog
        open={toDelete !== null}
        title={messages.replies.deleteTitle}
        description={messages.replies.deleteBody}
        destructive
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </Box>
  )
}
