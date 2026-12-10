import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { VoteButtons } from './VoteButtons'

const meta = {
  title: 'Preguntas/VoteButtons',
  component: VoteButtons,
  args: { upvotes: 12, downvotes: 2, current: null, downvotesEnabled: false, onVote: fn() },
} satisfies Meta<typeof VoteButtons>

export default meta
type Story = StoryObj<typeof meta>

export const SoloUpvotes: Story = {}
export const ConDownvotes: Story = { args: { downvotesEnabled: true } }
export const UpvoteActivo: Story = { args: { current: 'up' } }
export const DownvoteActivo: Story = { args: { current: 'down', downvotesEnabled: true } }
export const Deshabilitado: Story = { args: { disabled: true } }
