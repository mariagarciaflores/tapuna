import type { ReactNode } from 'react'
import ForumIcon from '@mui/icons-material/ForumOutlined'
import Stack from '@mui/material/Stack'
import { EmptyState } from '@/components/EmptyState'
import type { Question } from '@/domain/models'

interface QuestionListProps {
  questions: Question[]
  emptyTitle: string
  emptyDescription?: string
  renderQuestion: (question: Question) => ReactNode
}

/** Lista genérica: el render de cada pregunta lo decide quien la usa (render prop). */
export function QuestionList({
  questions,
  emptyTitle,
  emptyDescription,
  renderQuestion,
}: QuestionListProps) {
  if (questions.length === 0) {
    return (
      <EmptyState
        icon={<ForumIcon fontSize="large" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  }
  return (
    <Stack component="section" spacing={1.5}>
      {questions.map((question) => (
        <div key={question.id}>{renderQuestion(question)}</div>
      ))}
    </Stack>
  )
}
