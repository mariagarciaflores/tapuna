import type { StorybookConfig } from '@storybook/react-vite'

/** Storybook reutiliza vite.config.ts (alias `@/`, plugin de React). */
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  core: { disableTelemetry: true },
  // El bundle de Storybook incluye su propio manager; no aplica el límite de la app.
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    build: { ...viteConfig.build, chunkSizeWarningLimit: 2000 },
  }),
}

export default config
