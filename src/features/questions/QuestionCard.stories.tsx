import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ActionsMenu } from '@/components/ActionsMenu'
import { AdminQuestionActions } from '@/features/admin/AdminQuestionActions'
import { RepliesSection } from '@/features/replies/RepliesSection'
import { sampleLabels, sampleQuestion, sampleReplies } from '@/stories/fixtures'
import { QuestionCard } from './QuestionCard'
import { VoteButtons } from './VoteButtons'

const question = sampleQuestion()
const votes = (
  <VoteButtons upvotes={3} downvotes={0} current={null} downvotesEnabled={false} onVote={fn()} />
)

const meta = {
  title: 'Preguntas/QuestionCard',
  component: QuestionCard,
  args: { question, votes },
} satisfies Meta<typeof QuestionCard>

export default meta
type Story = StoryObj<typeof meta>

export const Publicada: Story = {}

export const Anonima: Story = { args: { question: sampleQuestion({ authorName: null }) } }

export const PropiaEnRevision: Story = {
  args: {
    question: sampleQuestion({ status: 'pending', isEdited: true }),
    isOwn: true,
    votes: null,
    actions: (
      <ActionsMenu
        label="Opciones de la pregunta"
        actions={[
          { key: 'edit', label: 'Editar', onClick: fn() },
          { key: 'delete', label: 'Eliminar', destructive: true, onClick: fn() },
        ]}
      />
    ),
  },
}

export const ConEtiquetasYRespuestas: Story = {
  args: {
    labels: sampleLabels,
    footer: (
      <RepliesSection
        replies={sampleReplies}
        canReply
        characterLimit={160}
        currentUid="participant-b"
        canModerate={false}
        onReply={fn(async () => true)}
        onDelete={fn(async () => true)}
      />
    ),
  },
}

export const VistaAdmin: Story = {
  args: {
    question: sampleQuestion({ isFavorite: true, labelIds: ['label-frontend'] }),
    labels: [sampleLabels[0]!],
    showFavorite: true,
    actions: (
      <AdminQuestionActions
        question={sampleQuestion({ isFavorite: true })}
        labels={sampleLabels}
        labelsEnabled
        onApprove={fn()}
        onBan={fn()}
        onRestore={fn()}
        onToggleFavorite={fn()}
        onLabelsChange={fn()}
      />
    ),
  },
}

export const AdminEnRevision: Story = {
  args: {
    question: sampleQuestion({ status: 'pending' }),
    votes: null,
    actions: (
      <AdminQuestionActions
        question={sampleQuestion({ status: 'pending' })}
        labels={sampleLabels}
        labelsEnabled={false}
        onApprove={fn()}
        onBan={fn()}
        onRestore={fn()}
        onToggleFavorite={fn()}
        onLabelsChange={fn()}
      />
    ),
  },
}

export const Baneada: Story = {
  args: { question: sampleQuestion({ status: 'banned' }), votes: null },
}

export const TextoLargo: Story = {
  args: {
    question: sampleQuestion({
      text:
        'Una pregunta muy larga sin espacios para comprobar el ajuste de línea: '.repeat(4) +
        'supercalifragilisticoespialidoso'.repeat(3),
    }),
  },
}
