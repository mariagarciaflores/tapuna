import { render, screen } from '@testing-library/react'
import { makeLabel, makeQuestion } from '@/test/factories'
import { QuestionCard } from './QuestionCard'

describe('QuestionCard', () => {
  it('muestra "Anónimo" si no hay nombre (FR-021)', () => {
    render(<QuestionCard question={makeQuestion({ authorName: null })} />)
    expect(screen.getByText('Anónimo')).toBeInTheDocument()
  })

  it('renderiza el texto como texto plano, nunca como HTML (seguridad)', () => {
    const malicious = '<img src=x onerror=alert(1)>'
    const { container } = render(<QuestionCard question={makeQuestion({ text: malicious })} />)
    expect(screen.getByText(malicious)).toBeInTheDocument()
    expect(container.querySelector('img[src="x"]')).toBeNull()
  })

  it('muestra insignias de estado, propia y editada', () => {
    render(<QuestionCard question={makeQuestion({ status: 'pending', isEdited: true })} isOwn />)
    expect(screen.getByText('En revisión')).toBeInTheDocument()
    expect(screen.getByText('Tu pregunta')).toBeInTheDocument()
    expect(screen.getByText(/editada/)).toBeInTheDocument()
  })

  it('muestra favorita solo si se pide', () => {
    const question = makeQuestion({ isFavorite: true })
    const { rerender } = render(<QuestionCard question={question} />)
    expect(screen.queryByText('Favorita')).not.toBeInTheDocument()
    rerender(<QuestionCard question={question} showFavorite />)
    expect(screen.getByText('Favorita')).toBeInTheDocument()
  })

  it('muestra etiquetas y slots', () => {
    render(
      <QuestionCard
        question={makeQuestion()}
        labels={[makeLabel({ name: 'Angular' })]}
        actions={<button type="button">acción</button>}
        footer={<p>pie</p>}
      />,
    )
    expect(screen.getByText('Angular')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'acción' })).toBeInTheDocument()
    expect(screen.getByText('pie')).toBeInTheDocument()
  })
})
