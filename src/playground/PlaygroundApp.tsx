import { useState } from 'react'
import Alert from '@mui/material/Alert'
import { RouterProvider } from 'react-router'
import { AppProviders } from '@/app/AppProviders'
import { createAppRouter } from '@/app/router'
import { useMessages } from '@/i18n'
import { createFakeAuthGateway, createFakeBackend } from '@/services/fake/inMemoryBackend'
import { PlaygroundPanel } from './PlaygroundPanel'
import { PLAYGROUND_USERS, seedPlayground, type PlaygroundIdentity } from './seed'

function PlaygroundBanner() {
  const messages = useMessages()
  return (
    <Alert severity="info" square sx={{ justifyContent: 'center', py: 0 }}>
      {messages.playground.banner}
    </Alert>
  )
}

/**
 * La app real con backend y auth en memoria (FR-106).
 * Se carga solo con `npm run dev:playground`; el build de producción no la incluye.
 */
export function PlaygroundApp() {
  const [{ backend, gateway, router }] = useState(() => {
    const fakeBackend = createFakeBackend()
    seedPlayground(fakeBackend)
    return {
      backend: fakeBackend,
      // "Iniciar sesión con Google" en el playground entra como el dueño de la sesión de ejemplo.
      gateway: createFakeAuthGateway(PLAYGROUND_USERS.owner, PLAYGROUND_USERS.owner),
      router: createAppRouter(),
    }
  })
  const [identity, setIdentity] = useState<PlaygroundIdentity>('owner')

  const changeIdentity = (next: PlaygroundIdentity) => {
    setIdentity(next)
    gateway.setUser(next === 'signedOut' ? null : PLAYGROUND_USERS[next])
  }

  return (
    <AppProviders gateway={gateway} repositories={backend.repositories}>
      <PlaygroundBanner />
      <RouterProvider router={router} />
      <PlaygroundPanel
        identity={identity}
        onIdentityChange={changeIdentity}
        onNavigate={(path) => void router.navigate(path)}
        onReset={() => seedPlayground(backend)}
      />
    </AppProviders>
  )
}
