import type { Meta, StoryObj } from '@storybook/react-vite'
import Stack from '@mui/material/Stack'
import { labelColors } from '@/theme/tokens'
import { LabelChip } from './LabelChip'

const meta = {
  title: 'Etiquetas/LabelChip',
  component: LabelChip,
  args: { label: { name: 'Frontend', color: labelColors[0] } },
} satisfies Meta<typeof LabelChip>

export default meta
type Story = StoryObj<typeof meta>

export const Basica: Story = {}
export const Paleta: Story = {
  render: () => (
    <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
      {labelColors.map((color, index) => (
        <LabelChip key={color} label={{ name: `Etiqueta ${index + 1}`, color }} />
      ))}
    </Stack>
  ),
}
