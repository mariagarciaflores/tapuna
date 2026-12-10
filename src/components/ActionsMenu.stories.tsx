import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ActionsMenu } from './ActionsMenu'

const meta = {
  title: 'Compartidos/ActionsMenu',
  component: ActionsMenu,
  args: {
    label: 'Opciones de la pregunta',
    actions: [
      { key: 'edit', label: 'Editar', icon: <EditIcon fontSize="small" />, onClick: fn() },
      {
        key: 'delete',
        label: 'Eliminar',
        icon: <DeleteIcon fontSize="small" />,
        destructive: true,
        onClick: fn(),
      },
    ],
  },
} satisfies Meta<typeof ActionsMenu>

export default meta
type Story = StoryObj<typeof meta>

export const EditarYEliminar: Story = {}
