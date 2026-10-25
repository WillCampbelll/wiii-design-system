import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { Button } from './Button'
import type { ButtonVariant } from './Button'

const variants: ButtonVariant[] = [
  'primary',
  'outline',
  'ghost',
  'neutral',
  'neutral-ghost',
  'danger-primary',
  'danger-outline',
  'danger-ghost',
]

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'large',
    disabled: false,
  },
  argTypes: {
    iconLeft: { control: false },
    iconRight: { control: false },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

// One story per useful state. Each shows up in Storybook's sidebar.
export const Default: Story = {}

export const WithIcons: Story = {
  args: { iconLeft: <Plus />, iconRight: <ArrowRight /> },
}

export const IconOnly: Story = {
  args: { children: undefined, iconLeft: <Plus />, 'aria-label': 'Add item' },
}

export const Disabled: Story = {
  args: { disabled: true },
}

// All 8 styles side by side: default on the first row, disabled on the second
export const AllStyles: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, max-content)', gap: '1rem', justifyItems: 'start' }}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} iconRight={<ArrowRight />}>
          {variant}
        </Button>
      ))}
      {variants.map((variant) => (
        <Button key={`${variant}-disabled`} {...args} variant={variant} iconRight={<ArrowRight />} disabled>
          {variant}
        </Button>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <Button variant={args.variant} size="large" iconLeft={<Trash2 />}>Large</Button>
      <Button variant={args.variant} size="medium" iconLeft={<Trash2 />}>Medium</Button>
      <Button variant={args.variant} size="small" iconLeft={<Trash2 />}>Small</Button>
      <Button variant={args.variant} size="large" iconLeft={<Trash2 />} aria-label="Delete" />
      <Button variant={args.variant} size="medium" iconLeft={<Trash2 />} aria-label="Delete" />
      <Button variant={args.variant} size="small" iconLeft={<Trash2 />} aria-label="Delete" />
    </div>
  ),
}