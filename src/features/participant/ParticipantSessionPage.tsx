import { useEffect, useMemo, useState } from 'react'
import AdminIcon from '@mui/icons-material/AdminPanelSettingsOutlined'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, useParams } from 'react-router'
import { paths } from '@/app/routes'
import { ActionsMenu } from '@/components/ActionsMenu'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { LoadingState } from '@/components/LoadingState'
import { PageContainer } from '@/components/PageContainer'
import type { Question } from '@/domain/models'
import { isVisibleToParticipant, mergeQuestions } from '@/domain/questionFilters'
import { sortQuestions, type SortKey } from '@/domain/questionSorting'
import { getVoteState } from '@/domain/votes'
import { useAuth } from '@/features/auth/authContext'
import { useLabelLookup } from '@/features/labels/useLabelLookup'
import { EditQuestionDialog } from '@/features/questions/EditQuestionDialog'
import { QuestionCard } from '@/features/questions/QuestionCard'
import { QuestionComposer } from '@/features/questions/QuestionComposer'
import { QuestionList } from '@/features/questions/QuestionList'
import { SortSelect } from '@/features/questions/SortSelect'
import { useParticipantName } from '@/features/questions/useParticipantName'
import { useQuestionActions } from '@/features/questions/useQuestionActions'
import { VoteButtons } from '@/features/questions/VoteButtons'
import { RepliesSection } from '@/features/replies/RepliesSection'
import { groupRepliesByQuestion, useReplyActions } from '@/features/replies/useReplyActions'
import {
  useApprovedQuestions,
  useLabels,
  useOwnQuestions,
  useReplies,
  useSession,
} from '@/features/sessions/hooks'
import { SessionHeader } from '@/features/sessions/SessionHeader'
import { SessionNotFound } from '@/features/sessions/SessionStatus'
import { useSessionRole } from '@/features/sessions/useSessionRole'
import { useMessages } from '@/i18n'

const PARTICIPANT_SORTS = ['popular', 'recent'] as const satisfies readonly SortKey[]

/** Vista del participante: entra por enlace/QR sin login visible (Anonymous Auth). */
export function ParticipantSessionPage() {
  const messages = useMessages()
  const { sessionId = '' } = useParams()
  const { user, initializing, ensureParticipant } = useAuth()
  const [authError, setAuthError] = useState(false)

  // FR-002: identidad anónima automática e invisible.
  useEffect(() => {
    if (!initializing && !user) ensureParticipant().catch(() => setAuthError(true))
  }, [initializing, user, ensureParticipant])

  const uid = user?.uid ?? null
  const activeId = uid ? sessionId : null
  const session = useSession(activeId)
  const approved = useApprovedQuestions(activeId)
  const own = useOwnQuestions(activeId, uid)
  const labels = useLabels(activeId)
  const replies = useReplies(activeId)
  const role = useSessionRole(activeId)
  const { name, setName, authorName } = useParticipantName()
  const actions = useQuestionActions(session.data, uid)
  const replyActions = useReplyActions(activeId, {
    uid,
    authorName: role.isAdmin ? (user?.displayName ?? authorName) : authorName,
    isAdmin: role.isAdmin,
  })

  const [sort, setSort] = useState<SortKey>('popular')
  const [editing, setEditing] = useState<Question | null>(null)
  const [deleting, setDeleting] = useState<Question | null>(null)

  const settings = session.data?.settings
  const resolveLabels = useLabelLookup(labels.data, settings?.labels ?? false)
  const repliesByQuestion = useMemo(() => groupRepliesByQuestion(replies.data), [replies.data])
  const visibleQuestions = useMemo(() => {
    if (!uid) return []
    const merged = mergeQuestions(approved.data, own.data).filter((question) =>
      isVisibleToParticipant(question, uid),
    )
    return sortQuestions(merged, sort)
  }, [approved.data, own.data, uid, sort])

  if (authError) {
    return (
      <PageContainer>
        <Alert severity="error">{messages.auth.participantSignInError}</Alert>
      </PageContainer>
    )
  }
  if (!uid || session.loading) return <LoadingState fullPage />
  if (!session.data || !settings) return <SessionNotFound />

  const confirmDelete = async () => {
    if (!deleting) return
    if (await actions.remove(deleting.id)) setDeleting(null)
  }

  const renderQuestion = (question: Question) => {
    const isOwn = question.authorId === uid
    const isApproved = question.status === 'approved'
    return (
      <QuestionCard
        question={question}
        labels={resolveLabels(question.labelIds)}
        isOwn={isOwn}
        votes={
          isApproved ? (
            <VoteButtons
              upvotes={question.upvoterIds.length}
              downvotes={question.downvoterIds.length}
              current={getVoteState(question, uid)}
              downvotesEnabled={settings.downvotes}
              onVote={(direction) => actions.vote(question, direction)}
            />
          ) : null
        }
        actions={
          isOwn ? (
            <ActionsMenu
              label={messages.questions.options}
              actions={[
                {
                  key: 'edit',
                  label: messages.common.edit,
                  icon: <EditIcon fontSize="small" />,
                  onClick: () => setEditing(question),
                },
                {
                  key: 'delete',
                  label: messages.common.delete,
                  icon: <DeleteIcon fontSize="small" />,
                  destructive: true,
                  onClick: () => setDeleting(question),
                },
              ]}
            />
          ) : null
        }
        footer={
          isApproved ? (
            <RepliesSection
              replies={repliesByQuestion.get(question.id) ?? []}
              canReply={settings.replies}
              characterLimit={settings.characterLimit}
              currentUid={uid}
              canModerate={role.isAdmin}
              onReply={(text) => replyActions.reply(question.id, text)}
              onDelete={replyActions.remove}
            />
          ) : null
        }
      />
    )
  }

  return (
    <PageContainer>
      <SessionHeader
        session={session.data}
        actions={
          role.isAdmin ? (
            <Button
              size="small"
              startIcon={<AdminIcon />}
              component={RouterLink}
              to={paths.adminSession(session.data.id)}
            >
              {messages.session.goToAdmin}
            </Button>
          ) : null
        }
      />

      <Stack spacing={3}>
        <QuestionComposer
          characterLimit={settings.characterLimit}
          name={name}
          onNameChange={setName}
          onSubmit={(text) => actions.create({ text, authorName })}
        />

        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
        >
          <Typography variant="h6" component="h2">
            {messages.questions.count(visibleQuestions.length)}
          </Typography>
          <SortSelect value={sort} options={PARTICIPANT_SORTS} onChange={setSort} />
        </Stack>

        {approved.error ? <Alert severity="error">{messages.common.genericError}</Alert> : null}

        <QuestionList
          questions={visibleQuestions}
          emptyTitle={messages.questions.empty}
          emptyDescription={messages.questions.emptyParticipantHint}
          renderQuestion={renderQuestion}
        />
      </Stack>

      <EditQuestionDialog
        question={editing}
        characterLimit={settings.characterLimit}
        moderation={settings.moderation}
        onClose={() => setEditing(null)}
        onSave={(question, text) =>
          actions.edit(question, { text, authorName: question.authorName })
        }
      />
      <ConfirmDialog
        open={deleting !== null}
        title={messages.questions.deleteTitle}
        description={messages.questions.deleteBody}
        destructive
        pending={actions.pending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </PageContainer>
  )
}
