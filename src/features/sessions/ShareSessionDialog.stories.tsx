import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { sampleSession } from '@/stories/fixtures'
import { ShareSessionDialog } from './ShareSessionDialog'

const meta = {
  title: 'Sesiones/ShareSessionDialog',
  component: ShareSessionDialog,
  args: { session: sampleSession, onClose: fn() },
} satisfies Meta<typeof ShareSessionDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Abierto: Story = {}
