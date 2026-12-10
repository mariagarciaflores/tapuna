import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ConfirmDialog } from './ConfirmDialog'

const meta = {
  title: 'Compartidos/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: '¿Eliminar pregunta?',
    description: 'Se eliminará para todos. Esta acción no se puede deshacer.',
    onConfirm: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Destructivo: Story = { args: { destructive: true } }
export const Neutral: Story = { args: { confirmLabel: 'Aceptar', destructive: false } }
