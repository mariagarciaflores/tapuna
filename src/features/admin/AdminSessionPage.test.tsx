import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ROUTES } from '@/app/routes'
import type { Question } from '@/domain/models'
import { createDefaultSettings } from '@/domain/settings'
import type { AppUser } from '@/services/auth/authGateway'
import { createFakeAuthGateway, createFakeBackend } from '@/services/fake/inMemoryBackend'
import { renderWithProviders } from '@/test/renderWithProviders'
import { AdminSessionPage } from './AdminSessionPage'

const ADMIN: AppUser = {
  uid: 'owner',
  email: 'owner@gmail.com',
  displayName: 'Owner',
  photoURL: null,
  isGoogleUser: true,
}

function question(overrides: Partial<Question> & { id: string; text: string }) {
  return {
    sessionId: 's1',
    authorId: 'anon',
    authorName: null,
    status: 'approved' as const,
    isFavorite: false,
    labelIds: [],
    upvoterIds: [],
    downvoterIds: [],
    isEdited: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function setup(user: AppUser = ADMIN) {
  const backend = createFakeBackend()
  backend.sessions.set({
    id: 's1',
    title: 'Angular Meetup',
    description: '',
    code: 'ABC234',
    ownerId: 'owner',
    settings: { ...createDefaultSettings(), labels: true },
    createdAt: new Date(),
  })
  backend.admins.set({
    id: 's1',
    sessionId: 's1',
    ownerId: 'owner',
    ownerEmail: 'owner@gmail.com',
    adminEmails: ['owner@gmail.com'],
  })
  backend.questions.set(
    question({ id: 'q1', text: 'Primera', createdAt: new Date('2026-01-01T10:00:00Z') }),
  )
  backend.questions.set(
    question({ id: 'q2', text: 'Segunda', createdAt: new Date('2026-01-01T11:00:00Z') }),
  )
  backend.questions.set(question({ id: 'q3', text: 'Por revisar', status: 'pending' }))
  renderWithProviders(<AdminSessionPage />, {
    path: ROUTES.adminSession,
    route: '/admin/sessions/s1',
    repositories: backend.repositories,
    gateway: createFakeAuthGateway(user),
  })
  return backend
}

const articleNames = () =>
  screen.getAllByRole('article').map((article) => article.getAttribute('aria-label'))

describe('AdminSessionPage (Historias 6 y 7)', () => {
  it('ordena por fecha de creación', async () => {
    setup()
    await screen.findByRole('article', { name: 'Primera' })
    expect(articleNames()).toEqual(['Segunda', 'Primera'])
    await userEvent.click(screen.getByRole('button', { name: 'Más antiguas' }))
    expect(articleNames()).toEqual(['Primera', 'Segunda'])
  })

  it('banea y restaura', async () => {
    setup()
    const card = await screen.findByRole('article', { name: 'Primera' })
    await userEvent.click(within(card).getByRole('button', { name: 'Banear' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Banear' }))
    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Primera' })).not.toBeInTheDocument(),
    )

    await userEvent.click(await screen.findByRole('tab', { name: /Baneadas/ }))
    const banned = await screen.findByRole('article', { name: 'Primera' })
    await userEvent.click(within(banned).getByRole('button', { name: 'Restaurar' }))
    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Primera' })).not.toBeInTheDocument(),
    )
  })

  it('aprueba preguntas en revisión', async () => {
    const backend = setup()
    await userEvent.click(await screen.findByRole('tab', { name: /En revisión/ }))
    const card = await screen.findByRole('article', { name: 'Por revisar' })
    await userEvent.click(within(card).getByRole('button', { name: 'Aprobar' }))
    await waitFor(() => expect(backend.questions.get('q3')?.status).toBe('approved'))
  })

  it('marca favoritas y filtra por ellas', async () => {
    setup()
    const card = await screen.findByRole('article', { name: 'Primera' })
    await userEvent.click(within(card).getByRole('button', { name: 'Marcar como favorita' }))
    await userEvent.click(screen.getByRole('button', { name: 'Solo favoritas' }))
    await waitFor(() => expect(articleNames()).toEqual(['Primera']))
  })

  it('crea una etiqueta y la asigna', async () => {
    const backend = setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Gestionar etiquetas' }))
    await userEvent.type(screen.getByLabelText('Nombre'), 'Frontend')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar etiqueta' }))
    await waitFor(() => expect(backend.labels.all()).toHaveLength(1))
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    const card = await screen.findByRole('article', { name: 'Primera' })
    await userEvent.click(within(card).getByRole('button', { name: 'Etiquetas' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: /Frontend/ }))
    await waitFor(() => expect(backend.questions.get('q1')?.labelIds).toHaveLength(1))
  })

  it('cambia ajustes desde el panel', async () => {
    const backend = setup()
    await userEvent.click(await screen.findByRole('button', { name: 'Ajustes' }))
    await userEvent.click(await screen.findByLabelText('Moderación'))
    await waitFor(() => expect(backend.sessions.get('s1')?.settings.moderation).toBe(true))
    await userEvent.click(screen.getByLabelText('Downvotes'))
    await waitFor(() => expect(backend.sessions.get('s1')?.settings.downvotes).toBe(true))
  })

  it('niega el acceso a quien no es admin', async () => {
    setup({ ...ADMIN, uid: 'other', email: 'other@gmail.com' })
    expect(await screen.findByText('No tienes acceso a esta sesión')).toBeInTheDocument()
  })
})
