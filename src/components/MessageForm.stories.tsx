import TextField from '@mui/material/TextField'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { MessageForm } from './MessageForm'

const meta = {
  title: 'Compartidos/MessageForm',
  component: MessageForm,
  args: {
    characterLimit: 160,
    placeholder: 'Escribe tu pregunta',
    submitLabel: 'Enviar pregunta',
    onSubmit: fn(async () => true),
  },
} satisfies Meta<typeof MessageForm>

export default meta
type Story = StoryObj<typeof meta>

export const Pregunta: Story = {}
export const ConCampoExtra: Story = {
  args: { extraFields: <TextField size="small" label="Tu nombre (opcional)" /> },
}
export const Respuesta: Story = {
  args: {
    placeholder: 'Escribe una respuesta',
    submitLabel: 'Responder',
    size: 'small',
    minRows: 1,
  },
}
export const LimiteCorto: Story = { args: { characterLimit: 20 } }
