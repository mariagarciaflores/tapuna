import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MessageForm } from './MessageForm'

function setup(onSubmit = vi.fn().mockResolvedValue(true)) {
  render(
    <MessageForm
      characterLimit={10}
      placeholder="Escribe tu pregunta"
      submitLabel="Enviar"
      onSubmit={onSubmit}
    />,
  )
  return {
    onSubmit,
    input: screen.getByRole('textbox', { name: 'Escribe tu pregunta' }),
    submit: screen.getByRole('button', { name: 'Enviar' }),
  }
}

describe('MessageForm (FR-020)', () => {
  it('deshabilita el envío con texto vacío', () => {
    const { submit } = setup()
    expect(submit).toBeDisabled()
  })

  it('bloquea textos sobre el límite y muestra el contador', async () => {
    const { input, submit } = setup()
    await userEvent.type(input, '12345678901')
    expect(submit).toBeDisabled()
    expect(screen.getByText('11/10')).toBeInTheDocument()
    expect(screen.getByText('Máximo 10 caracteres.')).toBeInTheDocument()
  })

  it('envía y limpia el campo si fue bien', async () => {
    const { input, submit, onSubmit } = setup()
    await userEvent.type(input, 'Hola')
    await userEvent.click(submit)
    expect(onSubmit).toHaveBeenCalledWith('Hola')
    expect(input).toHaveValue('')
  })

  it('conserva el texto si falló', async () => {
    const { input, submit } = setup(vi.fn().mockResolvedValue(false))
    await userEvent.type(input, 'Hola')
    await userEvent.click(submit)
    expect(input).toHaveValue('Hola')
  })
})
