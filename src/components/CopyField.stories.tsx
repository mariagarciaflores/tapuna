import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyField } from './CopyField'

const meta = {
  title: 'Compartidos/CopyField',
  component: CopyField,
  args: { label: 'Enlace', value: 'https://tapuna.app/s/demo-session' },
} satisfies Meta<typeof CopyField>

export default meta
type Story = StoryObj<typeof meta>

export const Enlace: Story = {}
export const Codigo: Story = { args: { label: 'Código', value: 'DEMO23' } }
