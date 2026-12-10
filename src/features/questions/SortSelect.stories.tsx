import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SortSelect } from './SortSelect'

const meta = {
  title: 'Preguntas/SortSelect',
  component: SortSelect,
  args: { value: 'popular', options: ['popular', 'recent'], onChange: fn() },
} satisfies Meta<typeof SortSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Participante: Story = {}
export const Admin: Story = { args: { value: 'recent', options: ['recent', 'oldest', 'popular'] } }
