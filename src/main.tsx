import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'

const container = document.getElementById('root')
if (!container) throw new Error('No se encontró el elemento #root')

const render = (Root: ComponentType) =>
  createRoot(container).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  )

/**
 * `vite --mode playground` carga la app con datos en memoria (FR-106).
 * En producción `import.meta.env.MODE` es la constante 'production', así que el
 * bundler elimina esta rama y el código del playground no llega al build.
 */
if (import.meta.env.MODE === 'playground') {
  void import('./playground/PlaygroundApp').then((module) => render(module.PlaygroundApp))
} else {
  render(App)
}
