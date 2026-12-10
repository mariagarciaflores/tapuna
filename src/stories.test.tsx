import { render } from '@testing-library/react'
import { composeStories, setProjectAnnotations, type Meta } from '@storybook/react-vite'
import type { ComponentType } from 'react'
import previewAnnotations from '../.storybook/preview'

/**
 * Renderiza TODAS las stories en Vitest (FR-108): si una story se rompe, el CI falla.
 * Usa los mismos decorators que Storybook (providers + backend en memoria).
 */
setProjectAnnotations(previewAnnotations)

type StoryModule = { default: Meta } & Record<string, unknown>
const modules = import.meta.glob<StoryModule>('./**/*.stories.tsx', { eager: true })

describe.each(Object.entries(modules))('%s', (_path, module) => {
  const stories = Object.entries(composeStories(module)) as Array<[string, ComponentType]>

  it.each(stories)('%s se renderiza', (_name, Story) => {
    const { container } = render(<Story />)
    // Algo se pintó: en el contenedor o en un portal (diálogos, drawers).
    const renderedInPortal = document.body.childElementCount > 1
    expect(container.childElementCount > 0 || renderedInPortal).toBe(true)
  })
})
