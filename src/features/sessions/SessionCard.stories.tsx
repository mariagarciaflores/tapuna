import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { sampleSession } from '@/stories/fixtures'
import { SessionCard } from './SessionCard'

const meta = {
  title: 'Sesiones/SessionCard',
  component: SessionCard,
  args: { session: sampleSession, isOwner: true, onShare: fn() },
} satisfies Meta<typeof SessionCard>

export default meta
type Story = StoryObj<typeof meta>

export const Dueno: Story = {}
export const Coadmin: Story = { args: { isOwner: false } }
