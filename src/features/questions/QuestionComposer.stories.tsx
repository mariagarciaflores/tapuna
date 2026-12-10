import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { QuestionComposer } from './QuestionComposer'

const meta = {
  title: 'Preguntas/QuestionComposer',
  component: QuestionComposer,
  args: { characterLimit: 160, name: '', onNameChange: fn(), onSubmit: fn(async () => true) },
} satisfies Meta<typeof QuestionComposer>

export default meta
type Story = StoryObj<typeof meta>

export const Vacio: Story = {}
export const ConNombre: Story = { args: { name: 'Mauri' } }
