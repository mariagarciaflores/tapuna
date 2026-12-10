import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import type { SortKey } from '@/domain/questionSorting'
import { useMessages } from '@/i18n'

interface SortSelectProps {
  value: SortKey
  options: readonly SortKey[]
  onChange: (value: SortKey) => void
}

export function SortSelect({ value, options, onChange }: SortSelectProps) {
  const messages = useMessages()
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={value}
      aria-label={messages.sort.label}
      onChange={(_, next: SortKey | null) => {
        if (next) onChange(next)
      }}
    >
      {options.map((option) => (
        <ToggleButton key={option} value={option}>
          {messages.sort[option]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
