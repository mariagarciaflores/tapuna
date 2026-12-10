import StarIcon from '@mui/icons-material/Star'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import type { Label } from '@/domain/models'
import type { SortKey } from '@/domain/questionSorting'
import { LabelChip } from '@/features/labels/LabelChip'
import { SortSelect } from '@/features/questions/SortSelect'
import { useMessages } from '@/i18n'

const ADMIN_SORTS = ['recent', 'oldest', 'popular'] as const satisfies readonly SortKey[]
const ALL = '__all__'

interface QuestionFiltersBarProps {
  sort: SortKey
  onSortChange: (sort: SortKey) => void
  favoritesOnly: boolean
  onFavoritesOnlyChange: (value: boolean) => void
  labels: Label[]
  labelsEnabled: boolean
  labelId: string | null
  onLabelChange: (labelId: string | null) => void
}

export function QuestionFiltersBar({
  sort,
  onSortChange,
  favoritesOnly,
  onFavoritesOnlyChange,
  labels,
  labelsEnabled,
  labelId,
  onLabelChange,
}: QuestionFiltersBarProps) {
  const messages = useMessages()
  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1.5 }}
    >
      <SortSelect value={sort} options={ADMIN_SORTS} onChange={onSortChange} />
      <ToggleButton
        size="small"
        value="favorites"
        selected={favoritesOnly}
        onChange={() => onFavoritesOnlyChange(!favoritesOnly)}
        aria-label={messages.filters.favoritesOnly}
      >
        <StarIcon fontSize="small" sx={{ mr: 0.5 }} />
        {messages.filters.favoritesOnly}
      </ToggleButton>
      {labelsEnabled && labels.length > 0 ? (
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="label-filter">{messages.filters.label}</InputLabel>
          <Select
            labelId="label-filter"
            label={messages.filters.label}
            value={labelId ?? ALL}
            onChange={(event) =>
              onLabelChange(event.target.value === ALL ? null : event.target.value)
            }
          >
            <MenuItem value={ALL}>{messages.filters.allLabels}</MenuItem>
            {labels.map((label) => (
              <MenuItem key={label.id} value={label.id}>
                <LabelChip label={label} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ) : null}
    </Stack>
  )
}
