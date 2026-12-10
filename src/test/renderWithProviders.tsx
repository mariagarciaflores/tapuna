import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AppProviders } from '@/app/AppProviders'
import type { AuthGateway } from '@/services/auth/authGateway'
import type { Repositories } from '@/services/repositories/types'

interface Options {
  path: string
  route: string
  repositories: Repositories
  gateway: AuthGateway
}

/** Renderiza una página con todos los providers y dependencias falsas inyectadas. */
export function renderWithProviders(
  element: ReactElement,
  { path, route, repositories, gateway }: Options,
) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: '*', element: <p>otra ruta</p> },
    ],
    {
      initialEntries: [route],
    },
  )
  return render(
    <AppProviders gateway={gateway} repositories={repositories}>
      <RouterProvider router={router} />
    </AppProviders>,
  )
}
