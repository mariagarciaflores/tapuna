import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { sampleAdmins, sampleSession } from '@/stories/fixtures'
import { SessionSettingsDrawer } from './SessionSettingsDrawer'

/** Los cambios se guardan en el backend en memoria de Storybook. */
const meta = {
  title: 'Ajustes/SessionSettingsDrawer',
  component: SessionSettingsDrawer,
  args: { open: true, session: sampleSession, admins: sampleAdmins, isOwner: true, onClose: fn() },
} satisfies Meta<typeof SessionSettingsDrawer>

export default meta
type Story = StoryObj<typeof meta>

export const Dueno: Story = {}
export const Coadmin: Story = { args: { isOwner: false } }
