import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { defaultLabelColor } from '@/theme/tokens'
import { ColorSwatchPicker } from './ColorSwatchPicker'

const meta = {
  title: 'Etiquetas/ColorSwatchPicker',
  component: ColorSwatchPicker,
  args: { value: defaultLabelColor, onChange: fn() },
} satisfies Meta<typeof ColorSwatchPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Interactivo: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <ColorSwatchPicker
        value={value}
        onChange={(color) => {
          setValue(color)
          args.onChange(color)
        }}
      />
    )
  },
}
