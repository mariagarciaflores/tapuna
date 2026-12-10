import ForumIcon from '@mui/icons-material/ForumOutlined'
import Button from '@mui/material/Button'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'Compartidos/EmptyState',
  component: EmptyState,
  args: { title: 'Aún no hay preguntas.', description: '¡Sé la primera persona en preguntar!' },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Basico: Story = {}
export const ConIconoYAccion: Story = {
  args: {
    icon: <ForumIcon fontSize="large" />,
    action: <Button variant="contained">Nueva sesión</Button>,
  },
}
