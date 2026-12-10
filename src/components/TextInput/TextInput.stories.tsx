import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TextInput } from './TextInput'
import type { TextInputSize, TextInputVariant } from './TextInput'

const meta: Meta<typeof TextInput> = {
  title: 'Components/Text Input',
  component: TextInput,
  tags: ['autodocs'],
  args: {
    label: 'Label',
    placeholder: 'Placeholder text',
    supportingText: 'Supporting text',
    variant: 'filled',
    size: 'xlarge',
    disabled: false,
    onChange: fn(),
  },
  // 240px wide, like the Figma components. In an app, the field fills whatever it sits in.
  decorators: [
    (Story) => (
      <div style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof TextInput>

export const Default: Story = {}

export const WithText: Story = {
  args: { defaultValue: 'Input text' },
}

export const Outlined: Story = {
  args: { variant: 'outlined' },
}

export const WithError: Story = {
  args: { defaultValue: 'Input text', error: 'Supporting text' },
}

export const Disabled: Story = {
  args: { disabled: true },
}

// Large, Medium and Small move the label above the field
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['xlarge', 'large', 'medium', 'small'] as TextInputSize[]).map((size) => (
        <TextInput key={size} {...args} size={size} label={size} />
      ))}
    </div>
  ),
}

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Search', placeholder: 'Search', size: 'medium' },
}

// Any native input type works: email, password, number, search…
export const Password: Story = {
  args: { label: 'Password', type: 'password', defaultValue: 'secret123', placeholder: undefined },
}

// Every Figma variant except Focus: Style × Size × State, empty and with text.
// Click into any field to see Focus.
export const AllVariants: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 'max-content' }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      {(['filled', 'outlined'] as TextInputVariant[]).map((variant) =>
        (['xlarge', 'large', 'medium', 'small'] as TextInputSize[]).map((size) => (
          <div key={`${variant}-${size}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 240px)', gap: '2rem' }}>
            <TextInput variant={variant} size={size} label={`${variant} ${size}`} placeholder="Placeholder text" supportingText="Supporting text" />
            <TextInput variant={variant} size={size} label="With text" defaultValue="Input text" supportingText="Supporting text" />
            <TextInput variant={variant} size={size} label="Error" placeholder="Placeholder text" error="Supporting text" />
            <TextInput variant={variant} size={size} label="Error, with text" defaultValue="Input text" error="Supporting text" />
            <TextInput variant={variant} size={size} label="Disabled" placeholder="Placeholder text" supportingText="Supporting text" disabled />
          </div>
        )),
      )}
    </div>
  ),
}
