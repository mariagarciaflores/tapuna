import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VoteButtons } from './VoteButtons'

describe('VoteButtons (FR-030, FR-031)', () => {
  it('oculta el downvote cuando está desactivado', () => {
    render(
      <VoteButtons
        upvotes={3}
        downvotes={1}
        current={null}
        downvotesEnabled={false}
        onVote={() => {}}
      />,
    )
    expect(screen.getByRole('button', { name: 'Me gusta' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'No me gusta' })).not.toBeInTheDocument()
    expect(screen.getByTestId('upvote-count')).toHaveTextContent('3')
  })

  it('muestra el downvote y notifica la dirección', async () => {
    const onVote = vi.fn()
    render(
      <VoteButtons upvotes={0} downvotes={0} current={null} downvotesEnabled onVote={onVote} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'No me gusta' }))
    expect(onVote).toHaveBeenCalledWith('down')
  })

  it('marca el voto actual como presionado', () => {
    render(
      <VoteButtons
        upvotes={1}
        downvotes={0}
        current="up"
        downvotesEnabled={false}
        onVote={() => {}}
      />,
    )
    expect(screen.getByRole('button', { name: 'Quitar me gusta' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
