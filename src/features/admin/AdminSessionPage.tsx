import { useMemo, useState } from 'react'
import LabelIcon from '@mui/icons-material/LabelOutlined'
import QrCodeIcon from '@mui/icons-material/QrCode2'
import SettingsIcon from '@mui/icons-material/SettingsOutlined'
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined'
import Alert from '@mui/material/Alert'
import Badge from '@mui/material/Badge'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { Link as RouterLink, useParams } from 'react-router'
import { paths } from '@/app/routes'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { LoadingState } from '@/components/LoadingState'
import { PageContainer } from '@/components/PageContainer'
import { QUESTION_STATUSES, type Question, type QuestionStatus } from '@/domain/models'
import { buildAdminPredicate, countByStatus } from '@/domain/questionFilters'
import { sortQuestions, type SortKey } from '@/domain/questionSorting'
import { getVoteState } from '@/domain/votes'
import { useAuth } from '@/features/auth/authContext'
import { LabelManagerDialog } from '@/features/labels/LabelManagerDialog'
import { useLabelLookup } from '@/features/labels/useLabelLookup'
import { QuestionCard } from '@/features/questions/QuestionCard'
import { QuestionList } from '@/features/questions/QuestionList'
import { useQuestionActions } from '@/features/questions/useQuestionActions'
import { VoteButtons } from '@/features/questions/VoteButtons'
import { RepliesSection } from '@/features/replies/RepliesSection'
import { groupRepliesByQuestion, useReplyActions } from '@/features/replies/useReplyActions'
import { useAllQuestions, useLabels, useReplies, useSession } from '@/features/sessions/hooks'
import { SessionHeader } from '@/features/sessions/SessionHeader'
import { SessionNoAccess, SessionNotFound } from '@/features/sessions/SessionStatus'
import { ShareSessionDialog } from '@/features/sessions/ShareSessionDialog'
import { useSessionRole } from '@/features/sessions/useSessionRole'
import { SessionSettingsDrawer } from '@/features/settings/SessionSettingsDrawer'
import { useMessages } from '@/i18n'
import { AdminQuestionActions } from './AdminQuestionActions'
import { QuestionFiltersBar } from './QuestionFiltersBar'

/** Vista de administración de una sesión: moderar, filtrar, ordenar y configurar. */
export function AdminSessionPage() {
  const messages = useMessages()
  const { sessionId = '' } = useParams()
  const { user } = useAuth()
  const role = useSessionRole(sessionId)
  const session = useSession(sessionId)
  const enabledId = role.isAdmin ? sessionId : null
  const questions = useAllQuestions(enabledId)
  const labels = useLabels(enabledId)
  const replies = useReplies(enabledId)
  const actions = useQuestionActions(session.data, user?.uid ?? null)
  const replyActions = useReplyActions(enabledId, {
    uid: user?.uid ?? null,
    authorName: user?.displayName ?? null,
    isAdmin: true,
  })

  const [status, setStatus] = useState<QuestionStatus>('approved')
  const [sort, setSort] = useState<SortKey>('recent')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [labelId, setLabelId] = useState<string | null>(null)
  const [banning, setBanning] = useState<Question | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [labelsOpen, setLabelsOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const settings = session.data?.settings
  const labelsEnabled = settings?.labels ?? false
  const resolveLabels = useLabelLookup(labels.data, labelsEnabled)
  const repliesByQuestion = useMemo(() => groupRepliesByQuestion(replies.data), [replies.data])
  const counts = useMemo(() => countByStatus(questions.data), [questions.data])
  const visibleQuestions = useMemo(() => {
    const predicate = buildAdminPredicate({
      status,
      favoritesOnly,
      labelId: labelsEnabled ? labelId : null,
    })
    return sortQuestions(questions.data.filter(predicate), sort)
  }, [questions.data, status, favoritesOnly, labelId, labelsEnabled, sort])

  if (role.loading || session.loading) return <LoadingState fullPage />
  if (!session.data || !settings) return <SessionNotFound />
  if (!role.isAdmin) return <SessionNoAccess />

  const isFiltered = favoritesOnly || (labelsEnabled && labelId !== null)
  const confirmBan = async () => {
    if (!banning) return
    if (await actions.setStatus(banning.id, 'banned')) setBanning(null)
  }

  const renderQuestion = (question: Question) => {
    const isApproved = question.status === 'approved'
    return (
      <QuestionCard
        question={question}
        labels={resolveLabels(question.labelIds)}
        isOwn={question.authorId === user?.uid}
        showFavorite
        actions={
          <AdminQuestionActions
            question={question}
            labels={labels.data}
            labelsEnabled={labelsEnabled}
            onApprove={() => actions.setStatus(question.id, 'approved')}
            onBan={() => setBanning(question)}
            onRestore={() => actions.setStatus(question.id, 'approved')}
            onToggleFavorite={() => actions.setFavorite(question.id, !question.isFavorite)}
            onLabelsChange={(labelIds) => actions.setLabels(question.id, labelIds)}
          />
        }
        votes={
          isApproved ? (
            <VoteButtons
              upvotes={question.upvoterIds.length}
              downvotes={question.downvoterIds.length}
              current={getVoteState(question, user?.uid ?? '')}
              downvotesEnabled={settings.downvotes}
              onVote={(direction) => actions.vote(question, direction)}
            />
          ) : null
        }
        footer={
          isApproved || (repliesByQuestion.get(question.id)?.length ?? 0) > 0 ? (
            <RepliesSection
              replies={repliesByQuestion.get(question.id) ?? []}
              canReply={settings.replies && isApproved}
              characterLimit={settings.characterLimit}
              currentUid={user?.uid ?? null}
              canModerate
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
          <>
            <Button
              size="small"
              startIcon={<VisibilityIcon />}
              component={RouterLink}
              to={paths.participantSession(session.data.id)}
            >
              {messages.session.viewAsParticipant}
            </Button>
            <Button size="small" startIcon={<QrCodeIcon />} onClick={() => setShareOpen(true)}>
              {messages.dashboard.share}
            </Button>
            <Button size="small" startIcon={<LabelIcon />} onClick={() => setLabelsOpen(true)}>
              {messages.labels.manage}
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<SettingsIcon />}
              onClick={() => setSettingsOpen(true)}
            >
              {messages.settings.open}
            </Button>
          </>
        }
      />

      <Stack spacing={2}>
        <Tabs
          value={status}
          onChange={(_, value: QuestionStatus) => setStatus(value)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          {QUESTION_STATUSES.map((value) => (
            <Tab
              key={value}
              value={value}
              label={
                <Badge
                  badgeContent={counts[value]}
                  color={value === 'pending' ? 'warning' : 'default'}
                  max={999}
                  sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none', ml: 1 } }}
                >
                  {messages.moderation.tabs[value]}
                </Badge>
              }
            />
          ))}
        </Tabs>

        <QuestionFiltersBar
          sort={sort}
          onSortChange={setSort}
          favoritesOnly={favoritesOnly}
          onFavoritesOnlyChange={setFavoritesOnly}
          labels={labels.data}
          labelsEnabled={labelsEnabled}
          labelId={labelId}
          onLabelChange={setLabelId}
        />

        {questions.error ? <Alert severity="error">{messages.common.genericError}</Alert> : null}
        {questions.loading ? (
          <LoadingState />
        ) : (
          <QuestionList
            questions={visibleQuestions}
            emptyTitle={isFiltered ? messages.questions.emptyFiltered : messages.questions.empty}
            renderQuestion={renderQuestion}
          />
        )}
      </Stack>

      <ConfirmDialog
        open={banning !== null}
        title={messages.moderation.banTitle}
        description={messages.moderation.banBody}
        confirmLabel={messages.moderation.ban}
        destructive
        pending={actions.pending}
        onConfirm={confirmBan}
        onClose={() => setBanning(null)}
      />
      <SessionSettingsDrawer
        open={settingsOpen}
        session={session.data}
        admins={role.data}
        isOwner={role.isOwner}
        onClose={() => setSettingsOpen(false)}
      />
      <LabelManagerDialog
        open={labelsOpen}
        sessionId={session.data.id}
        labels={labels.data}
        enabled={labelsEnabled}
        onClose={() => setLabelsOpen(false)}
      />
      <ShareSessionDialog
        session={shareOpen ? session.data : null}
        onClose={() => setShareOpen(false)}
      />
    </PageContainer>
  )
}
