import type { Preview } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { AppProviders } from '@/app/AppProviders'
import { storybookBackend, storybookGateway } from '@/stories/fixtures'
import type { ThemeMode } from '@/theme/tokens'

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Oscuro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => (
      <AppProviders
        gateway={storybookGateway}
        repositories={storybookBackend.repositories}
        forcedThemeMode={context.globals.theme === 'dark' ? 'dark' : ('light' satisfies ThemeMode)}
      >
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </AppProviders>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: 'todo' },
  },
}

export default preview
