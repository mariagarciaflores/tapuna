import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { sampleReplies } from '@/stories/fixtures'
import { RepliesSection } from './RepliesSection'

const meta = {
  title: 'Respuestas/RepliesSection',
  component: RepliesSection,
  args: {
    replies: sampleReplies,
    canReply: true,
    characterLimit: 160,
    currentUid: 'participant-b',
    canModerate: false,
    onReply: fn(async () => true),
    onDelete: fn(async () => true),
  },
} satisfies Meta<typeof RepliesSection>

export default meta
type Story = StoryObj<typeof meta>

export const Participante: Story = {}
export const Admin: Story = { args: { canModerate: true, currentUid: 'playground-owner' } }
export const SinRespuestas: Story = { args: { replies: [] } }
export const RespuestasDesactivadas: Story = { args: { canReply: false } }
