import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import { MessageForm } from '@/components/MessageForm'
import { LIMITS } from '@/domain/constants'
import { useMessages } from '@/i18n'

interface QuestionComposerProps {
  characterLimit: number
  name: string
  onNameChange: (name: string) => void
  onSubmit: (text: string) => Promise<boolean>
}

/** Caja para preguntar con nombre opcional (como en Slido). */
export function QuestionComposer({
  characterLimit,
  name,
  onNameChange,
  onSubmit,
}: QuestionComposerProps) {
  const messages = useMessages()
  return (
    <Card>
      <CardContent>
        <MessageForm
          characterLimit={characterLimit}
          placeholder={messages.composer.placeholder}
          submitLabel={messages.composer.submit}
          onSubmit={onSubmit}
          extraFields={
            <TextField
              size="small"
              label={messages.composer.nameLabel}
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              autoComplete="nickname"
              slotProps={{ htmlInput: { maxLength: LIMITS.authorName.max } }}
              sx={{ maxWidth: { sm: 280 } }}
            />
          }
        />
      </CardContent>
    </Card>
  )
}
