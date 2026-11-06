import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tag } from 'lucide-react'
import { fn } from 'storybook/test'
import { Chip } from './Chip'
import type { ChipColor, ChipVariant } from './Chip'

const colors: ChipColor[] = [
  'neutral',
  'brand',
  'success',
  'warning',
  'danger',
  'orange',
  'lime',
  'sky',
  'purple',
  'pink',
]
const variants: ChipVariant[] = ['filled', 'tint', 'outline']

const meta = {
  title: 'Components/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: {
    children: 'Chip',
    variant: 'filled',
    size: 'large',
    color: 'neutral',
    font: 'sans',
    shape: 'circular',
  },
  argTypes: {
    icon: { control: false },
  },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcon: Story = {
  args: { icon: <Tag /> },
}

export const Dismissible: Story = {
  args: { onDismiss: fn() },
}

// Every style in every color: one row per style
export const AllColors: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {colors.map((color) => (
            <Chip key={color} {...args} variant={variant} color={color} icon={<Tag />} onDismiss={fn()}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <Chip {...args} size="large" icon={<Tag />} onDismiss={fn()}>Large</Chip>
      <Chip {...args} size="medium" icon={<Tag />} onDismiss={fn()}>Medium</Chip>
      <Chip {...args} size="small" icon={<Tag />} onDismiss={fn()}>Small</Chip>
    </div>
  ),
}

export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <Chip {...args} shape="square" onDismiss={fn()}>Square</Chip>
      <Chip {...args} shape="round" onDismiss={fn()}>Round</Chip>
      <Chip {...args} shape="circular" onDismiss={fn()}>Circular</Chip>
    </div>
  ),
}

export const Mono: Story = {
  args: { font: 'mono', children: 'v2.1.0', variant: 'tint' },
}