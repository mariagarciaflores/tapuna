import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { SettingRow } from './SettingRow'

const meta = {
  title: 'Compartidos/SettingRow',
  component: SettingRow,
  args: {
    title: 'Moderación',
    description: 'Revisar las preguntas entrantes',
    controlId: 'story-setting',
    control: <Switch id="story-setting" defaultChecked />,
  },
} satisfies Meta<typeof SettingRow>

export default meta
type Story = StoryObj<typeof meta>

export const ConSwitch: Story = {}
export const ConNumero: Story = {
  args: {
    title: 'Límite de caracteres',
    description: 'Máximo de caracteres por pregunta',
    control: (
      <TextField
        id="story-setting"
        size="small"
        type="number"
        defaultValue={160}
        sx={{ width: 110 }}
      />
    ),
  },
}
