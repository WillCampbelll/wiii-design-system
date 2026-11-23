import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Toggle } from './Toggle'
import type { ToggleSize, ToggleVariant } from './Toggle'

const meta: Meta<typeof Toggle> = {
  title: 'Components/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  args: {
    label: 'Label',
    variant: 'filled',
    size: 'default',
    branded: false,
    labelPosition: 'right',
    thumbIcon: true,
    disabled: false,
    onChange: fn(),
  },
}

export default meta
type Story = StoryObj<typeof Toggle>

export const Default: Story = {}

export const On: Story = {
  args: { defaultChecked: true },
}

export const Branded: Story = {
  args: { defaultChecked: true, branded: true },
}

export const Outlined: Story = {
  args: { defaultChecked: true, variant: 'outlined' },
}

export const Small: Story = {
  args: { defaultChecked: true, size: 'small' },
}

export const Disabled: Story = {
  args: { defaultChecked: true, disabled: true },
}

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Notifications' },
}

export const LabelPositions: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
      <Toggle {...args} label="Right" labelPosition="right" />
      <Toggle {...args} label="Left" labelPosition="left" />
      <Toggle {...args} label="Top" labelPosition="top" />
    </div>
  ),
}

// Every color recipe from Figma: Style × Branded × Off/On, at both sizes, plus disabled
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['default', 'small'] as ToggleSize[]).map((size) =>
        (['filled', 'outlined'] as ToggleVariant[]).map((variant) => (
          <div key={`${size}-${variant}`} style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <Toggle size={size} variant={variant} label={`${variant} ${size}, off`} />
            <Toggle size={size} variant={variant} label="on" defaultChecked />
            <Toggle size={size} variant={variant} label="branded, on" branded defaultChecked />
            <Toggle size={size} variant={variant} label="disabled, off" disabled />
            <Toggle size={size} variant={variant} label="disabled, on" disabled defaultChecked />
          </div>
        )),
      )}
    </div>
  ),
}
