import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createDefaultSettings } from '@/domain/settings'
import { ROUTES } from '@/app/routes'
import { createFakeAuthGateway, createFakeBackend } from '@/services/fake/inMemoryBackend'
import { renderWithProviders } from '@/test/renderWithProviders'
import { ParticipantSessionPage } from './ParticipantSessionPage'

function setup(settings = createDefaultSettings()) {
  const backend = createFakeBackend()
  backend.sessions.set({
    id: 's1',
    title: 'Angular Meetup',
    description: 'Diciembre',
    code: 'ABC234',
    ownerId: 'owner',
    settings,
    createdAt: new Date(),
  })
  const gateway = createFakeAuthGateway()
  renderWithProviders(<ParticipantSessionPage />, {
    path: ROUTES.participantSession,
    route: '/s/s1',
    repositories: backend.repositories,
    gateway,
  })
  return { backend, gateway }
}

const ask = async (text: string) => {
  await userEvent.type(await screen.findByRole('textbox', { name: 'Escribe tu pregunta' }), text)
  await userEvent.click(screen.getByRole('button', { name: 'Enviar pregunta' }))
}

describe('ParticipantSessionPage (Historias 2–5)', () => {
  it('entra sin login visible y publica una pregunta como Anónimo', async () => {
    setup()
    expect(await screen.findByRole('heading', { name: 'Angular Meetup' })).toBeInTheDocument()
    await ask('¿Qué trae Angular 21?')
    const card = await screen.findByRole('article', { name: '¿Qué trae Angular 21?' })
    expect(within(card).getByText('Anónimo')).toBeInTheDocument()
    expect(within(card).getByText('Tu pregunta')).toBeInTheDocument()
  })

  it('usa el nombre opcional', async () => {
    setup()
    await userEvent.type(await screen.findByLabelText('Tu nombre (opcional)'), 'Mauri')
    await ask('Hola')
    const card = await screen.findByRole('article', { name: 'Hola' })
    expect(within(card).getByText('Mauri')).toBeInTheDocument()
  })

  it('con moderación la pregunta queda en revisión', async () => {
    setup({ ...createDefaultSettings(), moderation: true })
    await ask('Pregunta moderada')
    const card = await screen.findByRole('article', { name: 'Pregunta moderada' })
    expect(within(card).getByText('En revisión')).toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: 'Me gusta' })).not.toBeInTheDocument()
  })

  it('edita y elimina su pregunta', async () => {
    setup()
    await ask('Original')
    const card = await screen.findByRole('article', { name: 'Original' })
    await userEvent.click(within(card).getByRole('button', { name: 'Opciones de la pregunta' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar' }))
    const editor = await screen.findByRole('textbox', { name: 'Editar pregunta' })
    await userEvent.clear(editor)
    await userEvent.type(editor, 'Editada')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    const edited = await screen.findByRole('article', { name: 'Editada' })
    expect(within(edited).getByText(/editada/)).toBeInTheDocument()

    await userEvent.click(within(edited).getByRole('button', { name: 'Opciones de la pregunta' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Eliminar' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))
    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Editada' })).not.toBeInTheDocument(),
    )
  })

  it('no muestra opciones en preguntas ajenas y permite votarlas', async () => {
    const { backend } = setup()
    backend.questions.set({
      id: 'foreign',
      sessionId: 's1',
      text: 'Ajena',
      authorId: 'someone-else',
      authorName: 'Ana',
      status: 'approved',
      isFavorite: false,
      labelIds: [],
      upvoterIds: [],
      downvoterIds: [],
      isEdited: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const card = await screen.findByRole('article', { name: 'Ajena' })
    expect(
      within(card).queryByRole('button', { name: 'Opciones de la pregunta' }),
    ).not.toBeInTheDocument()
    await userEvent.click(within(card).getByRole('button', { name: 'Me gusta' }))
    await waitFor(() => expect(within(card).getByTestId('upvote-count')).toHaveTextContent('1'))
  })

  it('responde desde la sección colapsable cuando las respuestas están activas', async () => {
    setup({ ...createDefaultSettings(), replies: true })
    await ask('Con respuestas')
    const card = await screen.findByRole('article', { name: 'Con respuestas' })
    await userEvent.click(within(card).getByRole('button', { name: 'Responder' }))
    await userEvent.type(
      within(card).getByRole('textbox', { name: 'Escribe una respuesta' }),
      'Mi respuesta',
    )
    await userEvent.click(within(card).getByRole('button', { name: 'Responder' }))
    expect(await within(card).findByText('Mi respuesta')).toBeInTheDocument()
  })

  it('muestra "Sesión no encontrada" para ids inválidos', async () => {
    const backend = createFakeBackend()
    renderWithProviders(<ParticipantSessionPage />, {
      path: ROUTES.participantSession,
      route: '/s/missing',
      repositories: backend.repositories,
      gateway: createFakeAuthGateway(),
    })
    expect(await screen.findByText('Sesión no encontrada')).toBeInTheDocument()
  })
})
