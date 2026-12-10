import ThumbDownIcon from '@mui/icons-material/ThumbDown'
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined'
import ThumbUpIcon from '@mui/icons-material/ThumbUp'
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { VoteDirection } from '@/domain/models'
import type { VoteState } from '@/domain/votes'
import { useMessages } from '@/i18n'

interface VoteButtonsProps {
  upvotes: number
  downvotes: number
  current: VoteState
  downvotesEnabled: boolean
  disabled?: boolean
  onVote: (direction: VoteDirection) => void
}

export function VoteButtons({
  upvotes,
  downvotes,
  current,
  downvotesEnabled,
  disabled = false,
  onVote,
}: VoteButtonsProps) {
  const messages = useMessages()
  const upActive = current === 'up'
  const downActive = current === 'down'

  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
      <IconButton
        size="small"
        color={upActive ? 'primary' : 'default'}
        aria-pressed={upActive}
        aria-label={upActive ? messages.votes.removeUpvote : messages.votes.upvote}
        disabled={disabled}
        onClick={() => onVote('up')}
      >
        {upActive ? <ThumbUpIcon fontSize="small" /> : <ThumbUpOutlinedIcon fontSize="small" />}
      </IconButton>
      <Typography variant="body2" sx={{ minWidth: 16, fontWeight: 600 }} data-testid="upvote-count">
        {upvotes}
      </Typography>
      {downvotesEnabled ? (
        <>
          <IconButton
            size="small"
            color={downActive ? 'error' : 'default'}
            aria-pressed={downActive}
            aria-label={downActive ? messages.votes.removeDownvote : messages.votes.downvote}
            disabled={disabled}
            onClick={() => onVote('down')}
            sx={{ ml: 1 }}
          >
            {downActive ? (
              <ThumbDownIcon fontSize="small" />
            ) : (
              <ThumbDownOutlinedIcon fontSize="small" />
            )}
          </IconButton>
          <Typography
            variant="body2"
            sx={{ minWidth: 16, fontWeight: 600 }}
            data-testid="downvote-count"
          >
            {downvotes}
          </Typography>
        </>
      ) : null}
    </Stack>
  )
}
